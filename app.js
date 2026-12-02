/* Disney Day Planner: schedule engine, optional shared state, UI. Vanilla JS, no build. */
(function () {
  const D = window.DD; // built from the setup answers by main.js (planner.js)
  const DAY = D.DAY;
  const CFG = window.DD_CONFIG || {};
  const W = window.DDWait || { get: () => null, standby: () => null, unavailable: () => "", init() { }, refresh() { } }; // live waits (waits.js); the planner works without them
  /* Optional group sharing. Off unless a Supabase URL and publishable key are set (config.js or the Settings tab). */
  const SB = (() => {
    let own = {}; try { own = JSON.parse(localStorage.getItem("dd-sync") || "{}"); } catch (e) { }
    const c = CFG.sharing || {};
    return { url: (own.url || c.url || "").replace(/\/+$/, ""), key: own.key || c.key || "", slug: own.slug || "" };
  })();
  const SYNC_ON = !!(SB.url && SB.key && SB.slug);
  const APP_VERSION = "2026.12.02";
  const FBC = (window.DD_CONFIG && window.DD_CONFIG.feedback) || {};
  const FB = { url: String(FBC.url || "").trim().replace(/\/+$/, ""), key: String(FBC.key || "").trim() };
  const FB_ON = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(FB.url) && FB.key.length > 20; // empty url hides the button
  const FB_KEY = "dd-fb-sent", FB_MAX = 3, FB_WINDOW = 10 * 60 * 1000;
  // Every sharing request carries the group code in a header. The database only answers for that group (see schema.sql).
  const hdr = () => ({ apikey: SB.key, Authorization: `Bearer ${SB.key}`, "x-group": SB.slug });
  const SLUGQ = encodeURIComponent(SB.slug);

  /* ---------- state ---------- */
  const blank = () => ({
    statuses: {}, doneAt: {}, who: {}, pinned: {}, saved: {}, itemFav: {}, charPick: {}, mealPick: {}, order: D.PLAN.map(p => p.id), prefs: { ...D.DEFAULT_PREFS, heights: {} },
    holdUntil: null, llReturn: {}, llBookedAt: {}, profile: D.PROFILE, updatedAt: null,
  });
  let state = blank();
  let local = { nowOverride: null, tab: "now", remoteAt: null, syncStatus: SYNC_ON ? "…" : "this phone", base: CFG.disneyMapTiles === false ? "street" : "park", eatPark: "auto", eatKind: "all", calvinSafe: false };
  try {
    const cached = localStorage.getItem("dd-state"); if (cached) state = { ...blank(), ...JSON.parse(cached) };
    const l = localStorage.getItem("dd-local"); if (l) local = { ...local, ...JSON.parse(l) };
  } catch (e) { /* storage unavailable */ }
  local.nowOverride = null; // "Pretend it is" is a one-session test, never kept between visits

  const ITEMS = Object.create(null); D.PLAN.concat(D.BONUS).forEach(i => ITEMS[i.id] = i); // no prototype, so an id like "constructor" in shared state is not a stop
  const HOPPING = !!D.SECOND;
  const parkOfId = id => (ITEMS[id] && D.parkOf ? D.parkOf(ITEMS[id].land) : D.FIRST);
  const placeName = item => (HOPPING && item.ll === "book" ? "On your phone" : D.LANDS[item.land].name); // a booking happens wherever you stand
  const parkShort = id => (D.PARK_INFO && D.PARK_INFO[parkOfId(id)] ? D.PARK_INFO[parkOfId(id)].short : "");
  const otherParkName = id => { const o = parkOfId(id) === D.FIRST ? D.SECOND : D.FIRST; return D.PARK_INFO && D.PARK_INFO[o] ? D.PARK_INFO[o].short : ""; };

  /* Make saved or shared state safe to run: fill in missing settings, force numbers, and drop stops this version does not have. */
  function sane(s) {
    const o = s && typeof s === "object" ? s : {};
    const out = { ...blank(), ...o };
    const pf = o.prefs && typeof o.prefs === "object" ? o.prefs : {};
    out.prefs = { ...D.DEFAULT_PREFS, ...pf, heights: pf.heights && typeof pf.heights === "object" ? pf.heights : {} };
    const dep = Number(out.prefs.departure); out.prefs.departure = isFinite(dep) && dep > 0 ? dep : D.DEFAULT_PREFS.departure;
    ["statuses", "doneAt", "who", "pinned", "llReturn", "llBookedAt", "saved", "itemFav", "charPick"].forEach(k => { if (!out[k] || typeof out[k] !== "object" || Array.isArray(out[k])) out[k] = {}; });
    Object.keys(out.llBookedAt).forEach(id => { if (!/^[A-Za-z0-9_-]+$/.test(id) || typeof out.llBookedAt[id] !== "string") delete out.llBookedAt[id]; });
    const kept = {}; Object.keys(out.saved).forEach(id => { if (out.saved[id] === true && /^[A-Za-z0-9_-]+$/.test(id)) kept[id] = true; }); out.saved = kept;
    const keepFlag = key => { const next = {}; Object.keys(out[key]).forEach(id => { if (out[key][id] === true && /^[A-Za-z0-9_-]+$/.test(id)) next[id] = true; }); out[key] = next; };
    keepFlag("itemFav"); keepFlag("charPick");
    const mp = o.mealPick && typeof o.mealPick === "object" && !Array.isArray(o.mealPick) ? o.mealPick : {};
    out.mealPick = {};
    ["lunch", "dinner"].forEach(k => { if (typeof mp[k] === "string" && /^[A-Za-z0-9_-]+$/.test(mp[k])) out.mealPick[k] = mp[k]; });
    out.order = (Array.isArray(out.order) ? out.order : D.PLAN.map(p => p.id)).filter(id => typeof id === "string" && ITEMS[id]);
    return out;
  }
  state = sane(state);
  if (local.me && !D.PEOPLE[local.me]) local.me = null; // that person is no longer in the group

  /* ---------- time ---------- */
  const pad = n => String(n).padStart(2, "0");
  const fmt = m => { if (m == null || !isFinite(m)) return "n/a"; let h = Math.floor(m / 60) % 24, mm = Math.round(m % 60); const ap = h >= 12 ? "pm" : "am"; h = h % 12 || 12; return `${h}:${pad(mm)} ${ap}`; };
  const isTheDay = () => D.parkNow().date === DAY; // park time (Anaheim, both parks), not the phone's timezone
  const dateLabel = () => { const [y, m, d] = DAY.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }); };
  const realNow = () => D.parkNow().minutes;
  const now = () => local.nowOverride != null ? local.nowOverride : (isTheDay() ? realNow() : D.START - 15);

  /* ---------- people / heights ---------- */
  const inches = p => (state.prefs.heights && state.prefs.heights[p]) || D.PEOPLE[p].inches;
  let photoNote = "";
  let wakeLock = null;
  let ticketRows = [];
  let ticketNote = "";
  function profileLists() {
    const lists = [];
    const push = prof => { if (prof && Array.isArray(prof.people) && lists.indexOf(prof.people) < 0) lists.push(prof.people); };
    push(state.profile); push(D.PROFILE);
    if (!lists.length && D.PROFILE) { state.profile = D.PROFILE; push(D.PROFILE); }
    return lists;
  }
  function editPerson(id, fn) {
    profileLists().forEach(list => { const p = list.find(x => x.id === id); if (p) fn(p); });
    try { localStorage.setItem("dd-profile", JSON.stringify(state.profile || D.PROFILE)); } catch (e) { }
    commit();
  }
  function photoInput() {
    let input = document.getElementById("photoFile");
    if (input) return input;
    input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.id = "photoFile";
    input.hidden = true;
    input.addEventListener("change", () => {
      const id = input.getAttribute("data-for");
      const file = input.files && input.files[0];
      input.value = "";
      if (!file || !id) return;
      window.DDK.fitPhoto(file).then(url => {
        photoNote = "";
        if (D.PEOPLE[id]) D.PEOPLE[id].photo = url;
        editPerson(id, p => { p.photo = url; });
      }, ex => { photoNote = ex.message || "That photo could not be used."; render(); });
    });
    document.body.appendChild(input);
    return input;
  }
  // A height guessed from age, within 2 inches of a limit, must be measured before anyone relies on it.
  const guessNear = (p, item) => !!item.minInches && !!D.PEOPLE[p].estimated && !(state.prefs.heights && state.prefs.heights[p]) && Math.abs(inches(p) - item.minInches) <= 2;
  const canRide = (p, item) => !item.minInches || inches(p) >= item.minInches;
  const whoFor = item => (state.who[item.id] || item.who).filter(p => canRide(p, item));
  const needsSwitch = item => !!item.minInches && item.who.some(p => !canRide(p, item)) && whoFor(item).some(p => D.PEOPLE[p].role === "adult");

  /* ---------- live waits ---------- */
  const liveOn = () => local.liveWaits !== false; // the Settings switch is per phone and on by default
  const LIVE_AHEAD = 120, LIVE_RIDE_MIN = 10;
  /*
    The catalog gives each ride one length that already includes a typical line (carrousel 15, Peter Pan 35); it has no separate wait field.
    For a standby ride that starts within 2 hours of a real visit day, swap that typical line for today's posted wait.
    The ride itself and loading are taken as about 10 minutes (half the length for short rides). Anything without a live wait keeps its catalog length.
  */
  function liveDur(item, start, nowM, dur) {
    if (item.kind !== "ride" || item.ll === true || local.nowOverride != null || !isTheDay() || start > nowM + LIVE_AHEAD) return dur;
    const w = W.standby(item.id); if (w == null) return dur;
    return Math.max(5, Math.min(LIVE_RIDE_MIN, Math.round(dur / 2)) + w);
  }

  /* ---------- engine ---------- */
  function effPriority(item) {
    let p = item.priority || 3; const lean = state.prefs.lean;
    if (lean === "characters") { if (item.kind === "meet") p += 1; if (item.kind === "ride") p -= 0.5; }
    if (lean === "rides") { if (item.kind === "ride") p += 1; if (item.kind === "meet") p -= 0.5; }
    if (lean === "rest") { if (item.kind === "break" || item.kind === "show" || item.kind === "treat") p += 1; if (item.kind === "ride") p -= 0.5; }
    return p;
  }

  let crossing = new Set();
  const MEAL0 = {}; const GEO0 = {};
  ["lunch", "dinner"].forEach(k => { if (ITEMS[k]) MEAL0[k] = { title: ITEMS[k].title, land: ITEMS[k].land, note: ITEMS[k].note, link: ITEMS[k].link, icon: ITEMS[k].icon }; if (D.GEO[k]) GEO0[k] = D.GEO[k]; });
  function applyMealPicks() {
    ["lunch", "dinner"].forEach(k => {
      const item = ITEMS[k]; if (!item || !MEAL0[k]) return;
      const id = state.mealPick && state.mealPick[k];
      const food = id && window.DDK && DDK.FOOD_BY_ID && DDK.FOOD_BY_ID[id];
      const park = item.park || D.parkOf(MEAL0[k].land);
      if (food && food.park === park) {
        item.title = food.place; item.land = food.land; item.icon = "🍽️"; item.link = food.link || MEAL0[k].link;
        item.note = (food.note ? food.note + " " : "") + ((window.DDK && DDK.FOOD_CONFIRM) || "");
        if (DDK.GEO && DDK.GEO[food.id]) D.GEO[k] = DDK.GEO[food.id];
      } else {
        Object.assign(item, MEAL0[k]);
        if (GEO0[k]) D.GEO[k] = GEO0[k];
      }
    });
  }
  function compute() {
    applyMealPicks();
    const nowM = now();
    const order = state.order.filter(id => ITEMS[id]);
    const active = order.filter(id => state.statuses[id] !== "skipped" && !(id === "nap" && !state.prefs.napOn));
    const done = active.filter(id => state.statuses[id] === "done");
    let dropped = new Set();
    let kept = active.slice();
    let catalog;
    for (let guard = 0; guard < 40; guard++) {
      kept = place(active.filter(id => !dropped.has(id)), nowM);
      catalog = run(kept, nowM, false);
      const exit = catalog.rows.find(r => r.id === "exit");
      const over = exit && exit.start > state.prefs.departure + 10;
      if (!over) break;
      const cands = catalog.rows.filter(r => !r.done && !ITEMS[r.id].lock && !state.pinned[r.id] && ITEMS[r.id].kind !== "task")
        .sort((a, b) => effPriority(ITEMS[a.id]) - effPriority(ITEMS[b.id]) || b.dur - a.dur);
      if (!cands.length) break;
      dropped.add(cands[0].id);
    }
    const result = run(kept, nowM, true);
    const byCat = {};
    (catalog ? catalog.rows : []).forEach(r => { byCat[r.id] = r; });
    result.rows.forEach(r => {
      const c = byCat[r.id];
      if (c && !r.done && r.end > c.end + 10) r.slipped = Math.round(r.end - c.end);
    });
    const liveExit = result.rows.find(r => r.id === "exit");
    result.lateExit = !!(liveExit && liveExit.end > state.prefs.departure + 10);
    result.dropped = [...dropped];
    // On a hopping day, a stop in the other park's part of the day (a Lightning Lane return window can put one there) is flagged, since getting to it means walking across and back.
    crossing = new Set();
    if (HOPPING) { let pk = D.FIRST; result.rows.forEach(r => { if (r.id === "hop") { pk = D.SECOND; return; } if (ITEMS[r.id].ll !== "book" && ITEMS[r.id].kind !== "travel" && parkOfId(r.id) !== pk) crossing.add(r.id); }); }
    result.done = done;
    return result;
  }

  // "2:15-3:15", "2:15 pm - 3:15 pm", "12:40-1:40" -> minutes from midnight. Bare hours 1 to 7 are afternoon.
  function parseWin(s) {
    const h = (hh, mm, ap) => { let x = +hh % 12; if (ap ? ap.toLowerCase() === "p" : (+hh === 12 || +hh < 8)) x += 12; return x * 60 + (+mm || 0); }; // no am/pm: 12 is noon, 1 to 7 are afternoon, 8 to 11 are morning
    const m = /(\d{1,2})(?::(\d{2}))?\s*([ap])?\.?m?\.?\s*(?:-|–|to)\s*(\d{1,2})(?::(\d{2}))?\s*([ap])?\.?m?\.?/i.exec(s || "");
    if (m) { let a = h(m[1], m[2], m[3] || m[6]); const b = h(m[4], m[5], m[6] || m[3]); if (!(b > a) && !m[3]) a = h(m[1], m[2]); /* "11:30-12:30 pm" starts in the morning */ return b > a ? [a, b] : null; }
    const one = /(\d{1,2})(?::(\d{2}))?\s*([ap])?\.?m?\.?/i.exec(s || ""); // a single time: Disney windows are one hour
    if (one) { const a = h(one[1], one[2], one[3]); return [a, a + 60]; }
    return null;
  }
  // Put Lightning Lane rides with a typed window, and the booking to-dos after the first, where the day actually reaches them.
  function place(ids, nowM) {
    const pending = id => state.statuses[id] !== "done";
    const winOf = id => ITEMS[id].ll === true && pending(id) ? parseWin(state.llReturn[id]) : null;
    const rides = ids.filter(winOf).sort((a, b) => winOf(a)[0] - winOf(b)[0]);
    const books = ids.filter(id => ITEMS[id].ll === "book");
    const auto = books.filter((id, i) => i > 0 && pending(id));
    let base = ids.filter(id => !rides.includes(id) && !auto.includes(id));
    const insertAt = (id, at, overMeals) => {
      const r = run(base, nowM, false);
      // Before the first stop that starts at or after the window. Rides may also go just before a meal (that never splits it); before 2026-11-06 they skipped meals, so a window between the last ride and dinner landed after dinner and was missed.
      const row = r.rows.find(x => !x.done && x.id !== "exit" && (overMeals ? ITEMS[x.id].kind !== "travel" : ITEMS[x.id].kind !== "travel" && ITEMS[x.id].kind !== "task") && x.start >= at);
      const i = row ? base.indexOf(row.id) : base.indexOf("exit");
      base.splice(i < 0 ? base.length : i, 0, id);
    };
    rides.forEach(id => insertAt(id, winOf(id)[0] - 5));
    auto.forEach(id => {
      const n = books.indexOf(id); const prev = books[n - 1]; const r = run(base, nowM, false);
      const prevRow = r.rows.find(x => x.id === prev);
      const prevAt = prevRow ? prevRow.start : (state.doneAt[prev] || nowM);
      const ride = rides[n - 1]; const rideRow = ride && r.rows.find(x => x.id === ride); // the ride that booking opened; scanning in frees the next booking
      const open = Math.min(prevAt + 120, rideRow ? rideRow.start + 1 : Infinity); // +1: after scanning in, not before
      insertAt(id, open, true); // a phone to-do can sit before lunch; a ride never splits a meal
    });
    return base;
  }
  function run(ids, nowM, useLive) {
    const rows = []; const missed = [];
    let t = 0, curLand = D.START_LAND || "car"; // the first park's gate
    // done items keep their recorded times
    let lastDoneEnd = null;
    ids.forEach(id => {
      const item = ITEMS[id];
      if (state.statuses[id] === "done") {
        const at = state.doneAt[id] != null ? state.doneAt[id] : nowM;
        rows.push({ id, start: at - item.dur, end: at, dur: item.dur, done: true, walk: 0 });
        lastDoneEnd = at; curLand = item.endLand || item.land;
      }
    });
    const pending = ids.filter(id => state.statuses[id] !== "done");
    t = Math.max(lastDoneEnd != null ? lastDoneEnd : 0, nowM, state.holdUntil || 0);
    if (!isTheDay() && local.nowOverride == null) t = D.START;
    const deferred = [];
    const queue = pending.slice();
    while (queue.length) {
      const id = queue.shift(); const item = ITEMS[id];
      // A booking to-do happens on the phone wherever you stand: no walk, and it does not move you.
      const onPhone = item.ll === "book";
      const walk = onPhone ? 0 : D.WALK[curLand] && isFinite(D.WALK[curLand][item.land]) ? D.WALK[curLand][item.land] : 5;
      const earliest = t + walk;
      let start, dur = item.dur, slot = null;
      const win = (item.ll === true && parseWin(state.llReturn[id])) || item.window;
      if (item.fixedAt != null) start = Math.max(earliest, item.fixedAt);
      else if (item.times) {
        slot = item.times.find(s => s - (item.arriveEarly || 0) >= earliest);
        if (slot == null) { missed.push(id); continue; }
        start = slot - (item.arriveEarly || 0); dur = item.dur + (item.arriveEarly || 0);
      } else if (win) {
        start = Math.max(earliest, win[0]);
        if (start > win[1]) { missed.push(id); continue; }
      } else start = earliest;
      if (useLive !== false) dur = liveDur(item, start, nowM, dur); // real line instead of the catalog estimate, for stops starting in the next 2 hours
      // Look-ahead: would this flexible item make us miss a show we could catch right now?
      if (!item.lock && !item.times && item.fixedAt == null) {
        const nxt = queue.slice(0, 3).find(q => ITEMS[q].times);
        if (nxt && !deferred.includes(id)) {
          const show = ITEMS[nxt];
          const w1 = D.WALK[curLand][show.land] || 5, w2 = D.WALK[item.land][show.land] || 5;
          const early = show.arriveEarly || 0;
          const catchNow = show.times.find(s => s - early >= t + w1);
          const catchAfter = show.times.find(s => s - early >= start + dur + w2);
          const idle = catchNow != null ? (catchNow - early) - (t + w1) : Infinity;
          if (catchNow != null && catchAfter !== catchNow && idle <= 30 && effPriority(show) >= effPriority(item)) {
            deferred.push(id); queue.splice(queue.indexOf(nxt) + 1, 0, id); continue;
          }
        }
      }
      // Shrinkable breaks: cut a break short to catch the next show.
      if (item.minDur && !item.times) {
        const nxt = queue.slice(0, 3).find(q => ITEMS[q].times);
        if (nxt) {
          const show = ITEMS[nxt]; const early = show.arriveEarly || 0; const w2 = D.WALK[item.endLand || item.land][show.land] || 5;
          const full = show.times.find(s => s - early >= start + dur + w2);
          const short = show.times.find(s => s - early >= start + item.minDur + w2);
          if (short != null && short !== full) dur = Math.max(item.minDur, (short - early) - w2 - start);
        }
      }
      rows.push({ id, start, end: start + dur, dur, walk, slot, done: false });
      t = start + dur; if (!onPhone) curLand = item.endLand || item.land;
    }
    return { rows, missed };
  }

  /* ---------- sync ---------- */
  const validProfile = p => { try { window.DDK.checkProfile(p); return !!p && p.v === 1; } catch (e) { return false; } };
  let saveTimer = null;
  function persistLocal() { try { localStorage.setItem("dd-state", JSON.stringify(state)); localStorage.setItem("dd-local", JSON.stringify({ ...local, nowOverride: null })); } catch (e) { } }
  function commit() { state.updatedAt = stamp(); persistLocal(); render(); clearTimeout(saveTimer); if (SYNC_ON) saveTimer = setTimeout(push, 400); }
  /* The plan as the server last confirmed it, so edits from two phones can be merged. Kept on the phone, so edits made offline still merge after a reload. */
  const ACK_KEY = "dd-acked";
  let acked = (() => { try { const a = JSON.parse(localStorage.getItem(ACK_KEY) || "null"); return a && a.slug === SB.slug && a.state && typeof a.state === "object" ? a.state : null; } catch (e) { return null; } })();
  const setAcked = v => { acked = v; try { if (v) localStorage.setItem(ACK_KEY, JSON.stringify({ slug: SB.slug, state: v })); else localStorage.removeItem(ACK_KEY); } catch (e) { } };
  /* Phone clocks can differ. Never stamp an edit older than the newest save we have seen from the group, or it would lose to that save. */
  let lastRemoteMs = 0;
  const stamp = () => new Date(Math.max(Date.now(), lastRemoteMs + 1)).toISOString();
  const seen = v => { lastRemoteMs = Math.max(lastRemoteMs, Date.parse(v || 0) || 0); };
  const stable = o => JSON.stringify(o, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, x) => (a[x] = v[x], a), {}) : v));
  // The database may return keys in a different order, so compare profiles with their keys sorted.
  const sameProfile = (a, b) => stable({ ...window.DDK.defaultProfile(), ...a }) === stable({ ...window.DDK.defaultProfile(), ...b });
  const clone = o => JSON.parse(JSON.stringify(o));
  const ts = v => Date.parse(v || 0) || 0;
  function mergeStates(remote, base, mine) {
    // Start from the other phone's plan, then re-apply only what changed on this phone since the last confirmed save.
    const out = clone(remote);
    Object.keys(mine).forEach(k => {
      if (k === "updatedAt") return;
      const m = mine[k], b = base ? base[k] : undefined;
      if (m && typeof m === "object" && !Array.isArray(m)) {
        out[k] = out[k] && typeof out[k] === "object" ? out[k] : {};
        const keys = new Set(Object.keys(m).concat(b && typeof b === "object" ? Object.keys(b) : []));
        keys.forEach(sk => { const mv = JSON.stringify(m[sk]), bv = JSON.stringify(b ? b[sk] : undefined); if (mv !== bv) { if (m[sk] === undefined) delete out[k][sk]; else out[k][sk] = m[sk]; } });
      } else if (JSON.stringify(m) !== JSON.stringify(b)) out[k] = m;
    });
    return out;
  }
  let force = false; try { force = localStorage.getItem("dd-force-push") === "1"; } catch (e) { }
  async function push() {
    if (!SYNC_ON) return;
    try {
      // Re-read the server first. If another phone saved since our last confirmed copy, merge before writing so nobody's edit is erased.
      const r0 = force ? { ok: false } : await fetch(`${SB.url}/rest/v1/disney_plan?slug=eq.${SLUGQ}&select=state,updated_at`, { headers: hdr() });
      if (r0.ok) { const rows0 = await r0.json();
        if (rows0.length) seen(rows0[0].updated_at);
        if (rows0.length && rows0[0].state && validProfile(rows0[0].state.profile) && ts(rows0[0].updated_at) > ts(acked ? acked.updatedAt : 0)) {
          const base = acked || blank();
          state = sane({ ...mergeStates(rows0[0].state, base, state), updatedAt: stamp() });
          setAcked({ ...clone(rows0[0].state), updatedAt: rows0[0].updated_at }); persistLocal(); render();
        } }
    } catch (e) { }
    const sent = clone(state);
    try {
      const r = await fetch(`${SB.url}/rest/v1/disney_plan`, {
        method: "POST", headers: { ...hdr(), "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify([{ slug: SB.slug, state: sent, updated_at: sent.updatedAt }]),
      });
      if (r.ok) { setAcked(sent); local.remoteAt = sent.updatedAt; local.syncStatus = "synced"; if (force) { force = false; try { localStorage.removeItem("dd-force-push"); } catch (e) { } } }
      else local.syncStatus = "save failed";
    } catch (e) { local.syncStatus = "offline"; }
    renderSync(); if (modal) renderModal();
  }
  async function pull() {
    if (!SYNC_ON) return;
    try {
      const r = await fetch(`${SB.url}/rest/v1/disney_plan?slug=eq.${SLUGQ}&select=state,updated_at`, { headers: hdr() });
      if (!r.ok) throw new Error(r.status);
      const rows = await r.json();
      if (rows.length) {
        const remote = rows[0]; seen(remote.updated_at);
        if (!remote.state || !validProfile(remote.state.profile)) { local.syncStatus = "offline"; renderSync(); return; } // never run a plan the app cannot read safely
        const pending = acked && JSON.stringify({ ...state, updatedAt: 0 }) !== JSON.stringify({ ...acked, updatedAt: 0 });
        if (!force && remote.state.profile && !sameProfile(remote.state.profile, D.PROFILE) && ts(remote.updated_at) > ts(state.updatedAt)) {
          // Someone in the group redid the setup. Adopt their trip details and rebuild this phone's plan.
          try { localStorage.setItem("dd-profile", JSON.stringify(remote.state.profile)); localStorage.setItem("dd-state", JSON.stringify({ ...remote.state, updatedAt: remote.updated_at })); localStorage.removeItem(ACK_KEY); } catch (e) { }
          location.reload(); return;
        }
        if (!state.updatedAt || ts(remote.updated_at) > ts(state.updatedAt)) {
          if (pending) {
            // Another phone saved while this one had unsaved edits: keep both.
            state = sane({ ...mergeStates(remote.state, acked, state), updatedAt: stamp() });
            setAcked(clone(remote.state)); persistLocal(); render(); push(); return;
          }
          state = sane({ ...remote.state, updatedAt: remote.updated_at }); setAcked(clone(state)); persistLocal(); render();
          local.syncStatus = "synced";
        } else if (ts(remote.updated_at) < ts(state.updatedAt)) { push(); return; }
        else { if (!acked) setAcked(clone(state)); local.syncStatus = "synced"; }
      } else { if (!state.updatedAt) state.updatedAt = stamp(); persistLocal(); push(); return; }
    } catch (e) { local.syncStatus = "offline"; }
    renderSync();
  }

  const crossPark = (id, nid) => HOPPING && !!ITEMS[id] && !!ITEMS[nid] && parkOfId(id) !== parkOfId(nid);
  function applySwap(st, id, nid) {
    if (!nid || nid === id) return false;
    const i = st.order.indexOf(id); if (i < 0) return false;
    st.order = st.order.filter(x => x !== nid); delete st.statuses[nid];
    const planned = !!D.PLAN.find(p => p.id === id), j = st.order.indexOf(id);
    if (planned) st.statuses[id] = "skipped"; else { st.order.splice(j, 1); delete st.statuses[id]; }
    if (crossPark(id, nid)) {
      // A stop from the other park goes at the end of that park's part of the day, so the planner never walks across for it.
      const k = parkOfId(nid) === D.FIRST ? st.order.indexOf("hop") : st.order.indexOf("lastlook");
      st.order.splice(k >= 0 ? k : st.order.length, 0, nid);
    } else st.order.splice(planned ? j + 1 : j, 0, nid);
    return true;
  }
  function previewSwap(id, nid) {
    // Run the planner on a copy of the plan with the swap applied, so the dropdown can say what the swap does to the day.
    const saved = state; state = JSON.parse(JSON.stringify(saved));
    try { applySwap(state, id, nid); return compute(); } finally { state = saved; }
  }
  /* ---------- actions ---------- */
  const A = {
    done(id) { state.statuses[id] = "done"; state.doneAt[id] = now(); state.holdUntil = null; commit(); },
    undo(id) { delete state.statuses[id]; delete state.doneAt[id]; commit(); },
    skip(id) { if (ITEMS[id] && ITEMS[id].id === "hop") return; state.statuses[id] = "skipped"; commit(); }, // the hop holds the day together; to stay in one park, redo setup
    late(mins) { state.holdUntil = now() + mins; commit(); },
    clearHold() { state.holdUntil = null; commit(); },
    toggleWho(id, p) { const item = ITEMS[id]; let w = (state.who[id] || item.who).slice(); w = w.includes(p) ? w.filter(x => x !== p) : w.concat([p]); state.who[id] = w; commit(); },
    add(id, afterId) {
      if (!state.order.includes(id)) {
        let i = afterId ? state.order.indexOf(afterId) + 1 : state.order.indexOf("dinner");
        // On a hopping day, a new stop goes into the part of the day spent in its own park.
        const h = state.order.indexOf("hop");
        if (!afterId && h >= 0 && ITEMS.dinner && parkOfId(id) !== parkOfId("dinner")) i = parkOfId(id) === D.FIRST ? h : state.order.indexOf("lastlook");
        state.order.splice(i, 0, id);
      }
      delete state.statuses[id]; commit();
    },
    remove(id) { state.order = state.order.filter(x => x !== id); delete state.statuses[id]; commit(); },
    pin(id) { state.pinned[id] = !state.pinned[id]; commit(); },
    swap(id, nid) {
      if (!applySwap(state, id, nid)) return;
      commit();
    },
    move(id, dir) {
      // Hop over locked stops (lunch, dinner) instead of stopping at them; never past the gate or the exit.
      const o = state.order, i = o.indexOf(id); if (i < 0) return;
      let j = i + dir, k = 0;
      while (j >= 0 && j < o.length && ITEMS[o[j]] && ITEMS[o[j]].lock && ITEMS[o[j]].kind !== "travel") { j += dir; k++; }
      if (j < 0 || j >= o.length || !ITEMS[o[j]] || ITEMS[o[j]].lock) return;
      o.splice(i, 1); o.splice(i + dir * Math.max(1, k), 0, id); commit(); // lands just past the locked run, or swaps with the neighbour
    },
    pref(k, v) { state.prefs[k] = k === "departure" ? +v : v; commit(); },
    llReturn(id, v) { state.llReturn[id] = v; commit(); },
    llSave(id) {
      const win = document.getElementById("llwin-" + id);
      const bk = document.getElementById("llbook-" + id);
      if (win) state.llReturn[id] = win.value.trim();
      if (bk) { const t = bk.value.trim(); if (t) state.llBookedAt[id] = t; else delete state.llBookedAt[id]; }
      commit();
    },
    dismissNudge(key) { local[key] = Date.now(); persistLocal(); render(); },
    askNotify() {
      if (!("Notification" in window) || !Notification.requestPermission) { local.noteMsg = "This phone does not show web notifications. Banners still appear while the planner is open."; persistLocal(); render(); return; }
      Notification.requestPermission().then(p => {
        local.noteMsg = p === "granted" ? "Notifications are on while this app is open. A closed Home Screen app will not wake up." : "Notifications stay off. Banners still appear while the planner is open.";
        persistLocal(); render();
      }).catch(() => { });
    },
    services() { local.services = local.services === false; persistLocal(); render(); },
    mapFilters(open) { mapSheet = open === "toggle" ? !mapSheet : !!open; render(); },
    mapCat(key) {
      const keys = ["rides", "dining", "snacks", "shows", "restrooms", "care", "calvin", "favorites"];
      if (!keys.includes(key)) return;
      local.mapOn = { ...(local.mapOn || {}) };
      local.mapOn[key] = !mapOn(key);
      persistLocal(); render();
    },
    nearGo(id) {
      mapSheet = false;
      const item = ITEMS[id];
      const inDay = state.order.includes(id) && state.statuses[id] !== "skipped";
      if (item && !item.lock && !inDay) A.add(id);
      A.findOnMap(id);
    },
    ticketClose() { const el = document.getElementById("qrfull"); if (el) el.remove(); if (wakeLock) { wakeLock.release().catch(() => { }); wakeLock = null; } },
    ticketFile(id, input) {
      const file = input.files && input.files[0];
      input.value = "";
      if (!file || !window.DDTickets) { ticketNote = "This phone cannot store the picture."; render(); return; }
      DDTickets.put(id, D.PEOPLE[id] ? D.PEOPLE[id].name : id, file).then(() => {
        if (ticketUrls[id]) { URL.revokeObjectURL(ticketUrls[id]); delete ticketUrls[id]; }
        ticketLoaded = true;
        return loadTickets();
      }).catch(ex => { ticketNote = (ex && ex.message) || "That picture could not be saved on this phone."; render(); });
    },
    ticketShow(id) {
      const shot = ticketRows.find(r => r.id === id);
      if (!shot) return;
      const url = ticketUrl(shot);
      let el = document.getElementById("qrfull");
      if (!el) { el = document.createElement("div"); el.id = "qrfull"; document.body.appendChild(el); }
      el.innerHTML = `<button class="x" type="button" onclick="A.ticketClose()" aria-label="Close">×</button><img alt="Ticket QR for ${esc(D.PEOPLE[id] ? D.PEOPLE[id].name : "this person")}" src="${url}"><p>Turn the screen brightness all the way up. On an iPhone, swipe down from the top right corner and drag the brightness slider. The planner cannot change brightness itself.</p>`;
      if (navigator.wakeLock && navigator.wakeLock.request) navigator.wakeLock.request("screen").then(l => { wakeLock = l; }).catch(() => { });
    },
    ticketDrop(id) {
      if (!window.DDTickets) return;
      DDTickets.remove(id).then(() => {
        if (ticketUrls[id]) { URL.revokeObjectURL(ticketUrls[id]); delete ticketUrls[id]; }
        ticketRows = ticketRows.filter(r => r.id !== id);
        render();
      }).catch(() => { });
    },
    height(id, v) { state.prefs.heights = { ...(state.prefs.heights || {}), [id]: +v }; commit(); },
    pickPhoto(id) {
      if (!D.PEOPLE[id]) return;
      const input = photoInput();
      input.setAttribute("data-for", id);
      input.click();
    },
    clearPhoto(id) { photoNote = ""; if (D.PEOPLE[id]) D.PEOPLE[id].photo = ""; editPerson(id, p => { delete p.photo; }); },
    birthday(id, v) {
      const birthday = window.DDK.cleanBirthday(v);
      if (D.PEOPLE[id]) D.PEOPLE[id].birthday = birthday;
      editPerson(id, p => { if (birthday) p.birthday = birthday; else delete p.birthday; });
    },
    allergy(id, which, on) {
      if (which !== "egg" && which !== "dairy") return;
      const people = state.profile && Array.isArray(state.profile.people) ? state.profile.people : null;
      const p = people && people.find(x => x.id === id);
      if (!p) return;
      const cur = new Set(Array.isArray(p.allergies) ? p.allergies : []);
      if (on) cur.add(which); else cur.delete(which);
      p.allergies = ["egg", "dairy"].filter(a => cur.has(a));
      if (D.PEOPLE[id]) D.PEOPLE[id].allergies = p.allergies.slice();
      if (D.PROFILE && Array.isArray(D.PROFILE.people)) {
        const q = D.PROFILE.people.find(x => x.id === id);
        if (q) q.allergies = p.allergies.slice();
      }
      try { localStorage.setItem("dd-profile", JSON.stringify(state.profile)); } catch (e) { }
      commit();
    },
    reset() { if (!confirm(SYNC_ON ? "Reset the whole day for everyone in the group?" : "Reset the day? All Done and Skip marks are cleared.")) return; state = blank(); commit(); },
    redoSetup() { if (!confirm("Redo setup? You will answer the questions again and the plan is rebuilt from your new answers.")) return; location.href = "?setup"; },
    shareOn() {
      const url = ($("#sbUrl") || {}).value, key = ($("#sbKey") || {}).value;
      const own = { url: (url || CFG.sharing && CFG.sharing.url || "").trim(), key: (key || CFG.sharing && CFG.sharing.key || "").trim(), slug: "g" + Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, "0")).join("") };
      if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(own.url) || own.key.length < 20) { local.shareMsg = "Paste the project URL (it ends in .supabase.co) and the publishable key from your Supabase project."; persistLocal(); render(); return; }
      try { localStorage.setItem("dd-sync", JSON.stringify(own)); localStorage.setItem("dd-force-push", "1"); } catch (e) { }
      location.reload();
    },
    shareOff() { if (!confirm("Turn sharing off on this phone? The plan stays here, and other phones keep what they have.")) return; try { localStorage.removeItem("dd-sync"); localStorage.removeItem(ACK_KEY); } catch (e) { } location.reload(); },
    joinPlan() {
      const el = $("#joinPaste");
      const res = window.DDJoin ? window.DDJoin.go(el ? el.value : "") : { error: "Refresh the page, then try the invite again." };
      if (res && res.error) { local.shareMsg = res.error; persistLocal(); render(); }
    },
    dismissHome() { try { sessionStorage.setItem("dd-a2hs-hide", "1"); } catch (e) { } render(); },
    inviteLink() {
      const o = {}; let own = {}; try { own = JSON.parse(localStorage.getItem("dd-sync") || "{}"); } catch (e) { }
      const c = CFG.sharing || {}; o.s = SB.slug; if (own.url && own.url !== c.url) o.u = own.url; if (own.key && own.key !== c.key) o.k = own.key;
      return location.origin + location.pathname + "?join=" + encodeURIComponent(btoa(JSON.stringify(o)));
    },
    copyInvite() { const l = A.inviteLink(); const done = () => { local.shareMsg = "Link copied. Text it to the group."; persistLocal(); render(); }; (navigator.clipboard ? navigator.clipboard.writeText(l).then(done, () => prompt("Copy this link", l)) : prompt("Copy this link", l)); },
    liveWaits(on) { local.liveWaits = !!on; persistLocal(); W.refresh(); render(); },
    setNow(v) { local.nowOverride = v; persistLocal(); render(); },
    tab(t) { if (t !== "settings" && t !== local.tab) local.prevTab = t; if (t === "settings" && local.tab !== "settings") local.prevTab = local.tab; local.tab = t; persistLocal(); render(); window.scrollTo(0, 0); const w = document.querySelector(".wrap"); if (w) w.scrollTop = 0; },
    settings() { A.tab(local.tab === "settings" ? (local.prevTab && local.prevTab !== "settings" ? local.prevTab : "now") : "settings"); },
    addSheet(open) { modal = open ? { add: true } : null; renderModal(); },
    famEdit(id) { local.famOpen = local.famOpen === id ? null : id; persistLocal(); render(); },
    save(id) {
      if (!/^[A-Za-z0-9_-]+$/.test(id)) return;
      state.saved = state.saved || {};
      if (state.saved[id]) delete state.saved[id]; else state.saved[id] = true;
      commit();
    },
    itemFav(id) {
      if (!/^[A-Za-z0-9_-]+$/.test(id)) return;
      state.itemFav = state.itemFav || {};
      if (state.itemFav[id]) delete state.itemFav[id]; else state.itemFav[id] = true;
      commit();
    },
    charPick(id) {
      if (!/^[A-Za-z0-9_-]+$/.test(id)) return;
      state.charPick = state.charPick || {};
      if (state.charPick[id]) delete state.charPick[id]; else state.charPick[id] = true;
      commit();
    },
    eatOpen(id) { local.eatOpen = local.eatOpen === id ? null : id; persistLocal(); render(); },
    useFor(meal, id) {
      if (meal !== "lunch" && meal !== "dinner") return;
      if (!/^[A-Za-z0-9_-]+$/.test(id)) return;
      state.mealPick = state.mealPick || {};
      if (state.mealPick[meal] === id) delete state.mealPick[meal]; else state.mealPick[meal] = id;
      commit();
    },
    eatSet(k, v) {
      if (k === "park" && ["auto", "all", "dca", "disneyland"].includes(v)) local.eatPark = v;
      if (k === "kind" && ["all", "kids", "coffee", "snack", "safe", "near", "rain", "favorites"].includes(v)) local.eatKind = v;
      if (k === "calvin") local.calvinSafe = v === "on" ? true : v === "off" ? false : !local.calvinSafe;
      persistLocal(); render();
    },
    eatFilters(open) { eatSheet = !!open; render(); },
    toggleDone() { local.showDone = !local.showDone; persistLocal(); render(); },
    openRow(id) { local.openRow = local.openRow === id ? null : id; persistLocal(); render(); },
    swapModal(id) { modal = { id, f: "best", all: false, other: false }; renderModal(); },
    swapOther(o) { if (modal) { modal.other = !!o; renderModal(); } },
    swapFilter(f) { if (modal) { modal.f = f; renderModal(); } },
    swapAll() { if (modal) { modal.all = !modal.all; renderModal(); } },
    closeModal() { modal = null; renderModal(); },
    fbOpen() {
      if (!FB_ON) return;
      modal = { feedback: true };
      const host = $("#modal") || (() => { const h = document.createElement("div"); h.id = "modal"; document.body.appendChild(h); return h; })();
      host.hidden = false; document.body.classList.add("modal-open");
      host.innerHTML = `<div class="mbg" onclick="A.fbClose()"></div>
        <div class="msheet" role="dialog" aria-modal="true" aria-label="Send feedback">
          <div class="mhead"><div><h2>Send feedback</h2></div><button class="x" onclick="A.fbClose()" aria-label="Close">×</button></div>
          <div class="fbbody" id="fbBody">
            <div class="field">
              <label>What happened, or what would make the planner better?<textarea id="fbMsg" maxlength="2000" rows="5" required></textarea></label>
              <label>Your email, only if you'd like a reply<input id="fbEmail" type="email" maxlength="200" autocomplete="email" autocapitalize="off" autocorrect="off" spellcheck="false"></label>
            </div>
            <p class="hint fberr" id="fbErr" role="alert"></p>
            <div class="actions"><button class="btn primary" id="fbSend" onclick="A.fbSend()">Send</button><button class="btn" onclick="A.fbClose()">Cancel</button></div>
            <p class="hint">This goes to the person who made the planner. Please don't include anything private.</p>
          </div>
        </div>`;
      setTimeout(() => { const t = $("#fbMsg"); if (t) t.focus(); }, 50);
    },
    fbClose() { if (modal && modal.feedback) { modal = null; renderModal(); } },
    async fbSend() {
      const msgEl = $("#fbMsg"), emEl = $("#fbEmail"), err = $("#fbErr"), btn = $("#fbSend");
      if (!msgEl || !btn || btn.disabled) return;
      const say = t => { err.textContent = t; };
      const message = msgEl.value.trim().slice(0, 2000), email = emEl.value.trim().slice(0, 200);
      if (!message) { say("Please write a note first."); msgEl.focus(); return; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say("That email address does not look right. Fix it or leave it empty."); emEl.focus(); return; }
      let sent = []; try { sent = (JSON.parse(localStorage.getItem(FB_KEY) || "[]") || []).filter(t => Date.now() - t < FB_WINDOW); } catch (e) { sent = []; }
      if (sent.length >= FB_MAX) { say("You have sent a few notes already. Please try again in about 10 minutes."); return; }
      say(""); btn.disabled = true; btn.textContent = "Sending";
      const ctl = typeof AbortController === "function" ? new AbortController() : null, timer = setTimeout(() => ctl && ctl.abort(), 15000);
      try {
        const r = await fetch(`${FB.url}/rest/v1/planner_feedback`, {
          method: "POST", signal: ctl ? ctl.signal : undefined,
          headers: { apikey: FB.key, Authorization: `Bearer ${FB.key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
          // Only the note, the screen name, the app version and the browser type. Never names, answers or location.
          body: JSON.stringify({ message, email: email || null, screen: String(local.tab || "").slice(0, 40), app_version: APP_VERSION, user_agent: String(navigator.userAgent || "").slice(0, 300) }),
        });
        if (!r.ok) throw new Error(r.status);
        sent.push(Date.now()); try { localStorage.setItem(FB_KEY, JSON.stringify(sent)); } catch (e) { }
        const body = $("#fbBody"); if (body) body.innerHTML = `<p class="fbthanks">Thanks. Your note was sent.</p><div class="actions"><button class="btn primary" onclick="A.fbClose()">Close</button></div>`;
      } catch (e) {
        const b2 = $("#fbSend"), er2 = $("#fbErr");
        if (b2) { b2.disabled = false; b2.textContent = "Send"; }
        if (er2) er2.textContent = "It didn't send. Check your connection and try again.";
      } finally { clearTimeout(timer); }
    },
    swapTo(id, nid) { modal = null; A.swap(id, nid); renderModal(); },
    findOnMap(id) { if (!D.GEO[id]) return; const had = !!map; focusId = id; local.mapSel = id; local.tab = "map"; persistLocal(); render(); window.scrollTo(0, 0); const w = document.querySelector(".wrap"); if (w) w.scrollTop = 0; if (had) setTimeout(() => focusPin(id), 80); },
    mapSel(id) { local.mapSel = id; persistLocal(); render(); if (id && map && D.GEO[id]) { const z = Math.max(map.getZoom(), 17); const pt = map.project(D.GEO[id], z).add([0, 120]); map.flyTo(map.unproject(pt, z), z, { duration: .6 }); } },
    mapFit() { if (map) map.flyToBounds(L.latLngBounds(Object.values(D.GEO)).pad(.06), { duration: .8 }); },
    base(m) { if (map) setBase(m, true); },
    locate() { startCompass(); startLocate(true); },
    compass() { startCompass(); },
    me(p) { local.me = p || null; persistLocal(); if (local.me) { mapMsg = ""; lastPosPush = 0; startLocate(false); pushPos(); } render(); },
  };
  window.A = A;

  /* ---------- rendering ---------- */
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Ids that go inside onclick="..." or value="..." keep only letters, digits, dash and underscore, so nothing can close the attribute or the string.
  const aid = s => esc(String(s).replace(/[^A-Za-z0-9_-]/g, ""));
  const KIND_FILE = { travel: "travel", meet: "meet", ride: "ride", show: "show", meal: "meal", break: "break", task: "task", treat: "treat", food: "food", coffee: "coffee" };
  let eatSheet = false, mapSheet = false;
  function kindFile(item) {
    const icon = item && item.icon ? String(item.icon) : "";
    if (item && item.kind === "food" && icon.indexOf("☕") !== -1) return "coffee";
    return KIND_FILE[item && item.kind] || "task";
  }
  const svgImg = (src, px, cls) => `<img class="${cls}" src="${src}" alt="" width="${px}" height="${px}">`;
  const kindImg = (item, px) => svgImg((px >= 26 ? "assets/kinds/64/" : "assets/kinds/") + kindFile(item) + ".svg", px, "kico");
  const badgeImg = (name, px) => svgImg("assets/badges/" + name + ".svg", px || 14, "bico");
  function emptyState(name, text) {
    return `<div class="empty"><img src="assets/empty/${name}.png" srcset="assets/empty/${name}@2x.png 2x, assets/empty/${name}.png 3x" alt="" width="320"><p>${esc(text)}</p></div>`;
  }

  function avatar(p, size = 36) {
    const P = D.PEOPLE[p];
    const photo = window.DDK.cleanPhoto(P.photo);
    return `<span class="av${photo ? " hasphoto" : ""}" style="--s:${size}px;background:${P.color}" title="${esc(P.name)}">${photo ? `<img alt="" src="${esc(photo)}" onerror="this.remove()">` : ""}<b>${esc(P.short)}</b></span>`;
  }
  const artTile = (item, cls, px) => `<span class="${cls} art" style="--c:${D.LANDS[item.land].color}">${kindImg(item, px || 22)}</span>`;
  function whoChips(item, editable) {
    const cur = state.who[item.id] || item.who;
    return `<div class="who">${D.ALL.map(p => {
      const ok = canRide(p, item); const on = cur.includes(p) && ok;
      return `<button class="whochip ${on ? "on" : ""} ${ok ? "" : "no"}" ${editable && ok ? `onclick="A.toggleWho('${aid(item.id)}','${aid(p)}')"` : "disabled"} title="${ok ? "" : "too short for this ride"}" aria-pressed="${on ? "true" : "false"}">${avatar(p, 32)}<span>${esc(D.PEOPLE[p].name)}</span></button>`;
    }).join("")}</div>`;
  }
  const KIND = { ride: "Ride", show: "Show", meet: "Character meet", meal: "Meal", treat: "Treat", break: "Break", travel: "Travel", task: "To do", food: "Food" };
  const kindText = item => KIND[item.kind] ? KIND[item.kind] + " · " : "";
  /* Live wait chip, note and credit. Nothing at all when there is no fresh data, the switch is off, or it is not the visit day. */
  function waitInfo(item) {
    const e = W.get(item.id); if (!e) return null;
    if (e.status === "DOWN") return { cls: "down", text: "Down right now", note: "This ride is down right now." };
    if (e.status === "CLOSED") return { cls: "down", text: "Closed today", note: "This ride is closed today." };
    if (e.status === "REFURBISHMENT") return { cls: "down", text: "Closed for refurbishment", note: "This ride is closed for refurbishment." };
    if (e.status !== "OPERATING") return null;
    if (item.ll === true && e.ret) return { cls: "ll", text: `Lightning Lane return ${fmt(D.parkNow(new Date(e.ret[0])).minutes)}` };
    if (e.wait == null) return null;
    return { cls: "", text: e.wait === 0 ? "No wait" : `${e.wait} min wait` };
  }
  const waitChip = (row, item) => { const w = row && row.done ? null : waitInfo(item); return w ? `<span class="tag wait ${w.cls}">${badgeImg(w.cls === "down" ? "down" : "wait", 14)}${esc(w.text)}</span>` : ""; };
  const waitNote = (row, item) => { const w = row && row.done ? null : waitInfo(item); return w && w.cls === "down" ? `<p class="waitnote">${esc(w.note)} Tap Later to try it afterwards, or Skip to drop it.</p>` : ""; };
  const waitCredit = show => show ? `<p class="hint credit">Live waits: <a href="https://themeparks.wiki" target="_blank" rel="noopener">Powered by ThemeParks.wiki</a></p>` : "";
  function tags(row, item) {
    const t = [];
    t.push(waitChip(row, item));
    if (item.ll === true) t.push(`<span class="tag ll">${badgeImg("ll", 14)}Lightning Lane${state.llReturn[row.id] ? " " + esc(state.llReturn[row.id]) : ""}</span>`);
    else if (item.ll === "book") t.push(`<span class="tag ll">${badgeImg("ll", 14)}Book Lightning Lane</span>`);
    if (row && crossing.has(row.id)) t.push(`<span class="tag">In ${esc(parkShort(row.id))}, walk across</span>`);
    if (needsSwitch(item)) t.push(`<span class="tag">${badgeImg("switch", 14)}Rider Switch</span>`);
    if (row && row.slipped) t.push(`<span class="tag risk">About ${row.slipped} min longer</span>`);
    if (item.minInches) t.push(`<span class="tag">${item.minInches}"+</span>`);
    if (item.occasion) t.push(`<span class="tag bd">${esc(item.occasion)}</span>`);
    return t.join("");
  }
  const noOneTall = item => !!item.minInches && !D.ALL.some(p => canRide(p, item));
  function swapCandidates(id) {
    const R = compute();
    const rows = R.rows.filter(r => r.id !== "exit"), idx = rows.findIndex(r => r.id === id);
    const prev = idx > 0 ? rows[idx - 1] : null, prevLand = prev ? (ITEMS[prev.id].endLand || ITEMS[prev.id].land) : ITEMS[id].land;
    const exit0 = R.rows.find(r => r.id === "exit"), end0 = exit0 ? exit0.end : 0;
    const cands = D.BONUS.concat(D.PLAN).filter(b => b.kind !== "food" && !b.season && b.id !== id && !b.lock && (!state.order.includes(b.id) || state.statuses[b.id] === "skipped") )
      .map(b => {
        const cross = crossPark(id, b.id);
        const walk = cross ? 0 : (D.WALK[prevLand] && D.WALK[prevLand][b.land]) ?? 10;
        const gated = noOneTall(b);
        let effect = "", cls = "none", delta2 = 0;
        if (gated) { effect = "No one is tall enough"; }
        else {
          const R2 = previewSwap(id, b.id); const exit = R2.rows.find(r => r.id === "exit");
          const newlyDropped = R2.dropped.filter(x => !R.dropped.includes(x)).map(x => ITEMS[x].title);
          const inPlan = R2.rows.some(r => r.id === b.id);
          const delta = exit && exit0 ? Math.round(exit.end - end0) : 0;
          if (!inPlan) { effect = R2.dropped.includes(b.id) ? "Day too full for it" : b.times ? "No showtime left" : "Closed by then"; cls = "none"; }
          else if (newlyDropped.length) { effect = `Bumps ${newlyDropped[0]}${newlyDropped.length > 1 ? ` +${newlyDropped.length - 1}` : ""}`; cls = "drop"; }
          else if (delta > 2) { effect = `Ends ${delta} min later`; cls = "late"; delta2 = delta; }
          else if (delta < -2) { effect = `Ends ${-delta} min earlier`; cls = "fit"; }
          else { effect = "Fits"; cls = "fit"; }
        }
        return { b, walk, gated, effect, cls, later: delta2, cross };
      })
      .sort((x, y) => x.cross - y.cross || x.walk - y.walk || effPriority(y.b) - effPriority(x.b));
    return { cands, prev: prev ? ITEMS[prev.id] : null };
  }
  const swapOptions = id => swapCandidates(id).cands.filter(c => !c.cross).map(({ b, walk, gated, effect }) => `<option value="${aid(b.id)}" ${gated ? "disabled" : ""}>${esc(b.title)} · ${walk} min walk · ${b.dur} min · ${effect}</option>`).join("");
  let modal = null;
  function renderModal() {
    let host = $("#modal"); if (!host) { host = document.createElement("div"); host.id = "modal"; document.body.appendChild(host); }
    if (modal && modal.feedback) return; // the feedback sheet is not redrawn, so typed text is never lost
    if (!modal) { host.innerHTML = ""; host.hidden = true; document.body.classList.remove("modal-open"); return; }
    if (modal.add) {
      const pool = D.BONUS.filter(b => b.kind !== "food" && !state.order.includes(b.id));
      const keep = host.dataset.key === "add" && host.querySelector(".addlist") ? host.querySelector(".addlist").scrollTop : 0;
      host.hidden = false; document.body.classList.add("modal-open"); host.dataset.key = "add";
      host.innerHTML = `<div class="mbg" onclick="A.addSheet(false)"></div>
        <div class="msheet" role="dialog" aria-modal="true" aria-label="Add a stop">
          <div class="mhead"><div><h2>Add a stop</h2><p class="sub">It goes in where it fits best. Tap Earlier or Later on the stop to move it.</p></div><button class="x" onclick="A.addSheet(false)" aria-label="Close">×</button></div>
          <div class="addlist">${pool.length ? `<div class="group">${pool.map(b => `<div class="pool"><span>${esc(b.title)}<small>${HOPPING ? esc(parkShort(b.id)) + " · " : ""}${KIND[b.kind] ? KIND[b.kind] + " · " : ""}${b.minInches ? b.minInches + " in minimum · " : ""}${b.dur} min</small></span><button class="btn sm" onclick="A.add('${aid(b.id)}')" ${noOneTall(b) ? "disabled title='nobody is tall enough'" : ""}>Add</button></div>`).join("")}</div>` : emptyState("stops-empty", "Everything is in the plan.")}</div>
        </div>`;
      if (keep) host.querySelector(".addlist").scrollTop = keep;
      return;
    }
    const item = ITEMS[modal.id]; const { cands, prev } = swapCandidates(modal.id);
    const f = modal.f || "best";
    const passes = c => {
      if (c.cross !== !!modal.other) return false;
      if (modal.all && !D.ALL.every(p => canRide(p, c.b))) return false;
      if (f === "all") return true;
      if (f === "best") return !c.gated && (c.cls === "fit" || (c.cls === "late" && c.later <= 15));
      if (f === "food") return c.b.kind === "meal" || c.b.kind === "treat";
      return c.b.kind === f;
    };
    const shown = cands.filter(passes);
    const key = modal.id + "|" + f + "|" + modal.all;
    const oldList = host.querySelector(".mlist"); const top = oldList && host.dataset.key === key ? oldList.scrollTop : 0;
    host.hidden = false; document.body.classList.add("modal-open"); host.dataset.key = key;
    host.innerHTML = `<div class="mbg" onclick="A.closeModal()"></div>
      <div class="msheet" role="dialog" aria-label="Swap ${esc(item.title)}">
        <div class="mhead"><div><p class="eyebrow">Swap this stop</p><h2>${esc(item.title)}</h2><p class="sub">${modal.other ? `Moves to your time in ${esc(otherParkName(modal.id))}` : `Closest first${prev ? `, walking from ${esc(shortTitle(prev.title))}` : ""}`}. The chip says what happens to the rest of the day.</p></div><button class="x" onclick="A.closeModal()" aria-label="Close">×</button></div>
        ${HOPPING ? `<div class="mfilters mparks">${[false, true].map(o => `<button class="fchip ${!!modal.other === o ? "on" : ""}" onclick="A.swapOther(${o})">In ${esc(o ? otherParkName(modal.id) : parkShort(modal.id))}</button>`).join("")}</div>` : ""}
        <div class="mfilters">${SWAP_FILTERS.map(([k, l]) => `<button class="fchip ${f === k ? "on" : ""}" onclick="A.swapFilter('${aid(k)}')">${l}</button>`).join("")}<button class="fchip ${modal.all ? "on" : ""}" onclick="A.swapAll()">Everyone can ride</button></div>
        <div class="mlist">${shown.length ? shown.map(c0 => { const { b, walk, gated, effect, cls } = c0; return `<button class="cand ${cls}" ${gated ? "disabled" : ""} onclick="A.swapTo('${aid(modal.id)}','${aid(b.id)}')">
            ${artTile(b, "thumb")}
            <span class="ctext"><span class="ctitle">${esc(b.title)}</span><span class="cmeta">${KIND[b.kind] || ""} · ${b.dur} min · ${c0.cross ? esc(parkShort(b.id)) : walk ? `${walk} min walk` : "same land"}${b.minInches ? ` · ${b.minInches}"+` : ""}</span></span>
            <span class="chip ${cls}">${esc(effect)}</span></button>`; }).join("") : emptyState("swap-empty", f === "best" ? "Nothing fits cleanly right now. Tap All to see every option." : "Nothing in this group. Tap All.")}</div>
      </div>`;
    const newList = host.querySelector(".mlist"); if (newList && top) newList.scrollTop = top;
  }
  const SWAP_FILTERS = [["best", "Best"], ["all", "All"], ["ride", "Rides"], ["show", "Shows"], ["meet", "Characters"], ["break", "Rest"]];


  const ICON = {
    pin: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s6-5.2 6-10a6 6 0 0 0-12 0c0 4.8 6 10 6 10z"/><circle cx="12" cy="11" r="2"/></svg>`,
    swap: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h13M14 4.5 17.5 8 14 11.5M20 16H7M10 12.5 6.5 16l3.5 3.5"/></svg>`,
    chev: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19.5s-7.5-4.5-7.5-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7.5 2c0 5-7.5 9.5-7.5 9.5z"/></svg>`,
    heartOn: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 19.5s-7.5-4.5-7.5-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7.5 2c0 5-7.5 9.5-7.5 9.5z"/></svg>`,
    filter: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7.5h3M12 7.5h8M4 16.5h8M17 16.5h3"/><circle cx="9.5" cy="7.5" r="2.5"/><circle cx="14.5" cy="16.5" r="2.5"/></svg>`,
  };
  function leaveBy(row, item) {
    if (!item.times || row.slot == null || row.done) return "";
    return `<p class="leaveby">Leave by ${fmt(Math.max(0, row.start - (row.walk || 0)))} to be there for ${fmt(row.slot)}.</p>`;
  }
  function partyPeople() {
    return D.ALL.map(id => Object.assign({ id }, D.PEOPLE[id], { inches: inches(id), estimated: !!(D.PEOPLE[id].estimated && !(state.prefs.heights && state.prefs.heights[id])) }));
  }
  function partyNote(item) {
    if (!window.DDParty || !item || item.kind !== "ride") return "";
    const plan = DDParty.ridePlan(item, partyPeople());
    const bits = [plan.conflict].concat(plan.lines).filter(Boolean);
    if (!bits.length) return "";
    if (!plan.conflict && !plan.tooShort.length && !plan.withInches) return `<p class="hint">${esc(bits[0])}</p>`;
    return `<div class="notice"><b>Rider Switch.</b> ${esc(bits.join(" "))}</div>`;
  }
  function llForm(row, item) {
    if (!item || item.ll !== true || row.done) return "";
    const id = aid(row.id);
    return `<div class="llbox"><label>Return window<input id="llwin-${id}" value="${esc(state.llReturn[row.id] || "")}" placeholder="2:15-3:15"></label><label>Time you booked it<input id="llbook-${id}" value="${esc((state.llBookedAt && state.llBookedAt[row.id]) || "")}" placeholder="9:10 am"></label><button class="btn sm" type="button" onclick="A.llSave('${id}')">Save window</button></div>`;
  }
  function nextBookOpen() {
    let best = null;
    Object.keys(state.llReturn || {}).forEach(id => {
      if (!ITEMS[id] || state.statuses[id] === "done" || state.statuses[id] === "skipped") return;
      const win = parseWin(state.llReturn[id]);
      const booked = parseWin(state.llBookedAt && state.llBookedAt[id]);
      if (!win || !booked) return;
      const byHour = booked[0] + 120;
      const at = Math.min(win[0], byHour);
      const via = at === byHour ? "hours" : "window";
      if (!best || at < best.at) best = { at, via };
    });
    return best;
  }
  function llBanner() {
    if (!D.MULTI) return "";
    const open = nextBookOpen();
    const nowM = now();
    const ready = open && nowM >= open.at;
    const when = !open
      ? "Type the return window and the time you booked it on the ride. The next booking opens when you tap in, or 120 minutes after you booked, whichever comes first."
      : open.via === "hours"
        ? (ready ? "You can book the next Lightning Lane now." : "Next Lightning Lane booking opens at " + fmt(open.at) + ".")
        : "You can book the next one when you tap in, as early as " + fmt(open.at) + ". Two hours after booking is later than that.";
    return `<div class="notice ll" id="llbanner"><b>Open the Disneyland app to book next.</b> ${esc(when)} <a href="https://disneyland.disney.go.com/faq/lightning-lane-passes/booking-window/" target="_blank" rel="noopener">Disney's booking FAQ</a> says you can book the next one once you redeem a selection, or after 2 hours have passed since you made it.
      <span class="actions"><a class="btn sm" href="https://disneyland.disney.go.com/guest-services/lightning-lane-passes/" target="_blank" rel="noopener">Lightning Lane page</a><a class="btn sm" href="disneyland://">Try the Disneyland app</a></span>
      <span class="hint">Disney has not published a disneyland:// address. If that button does nothing, open the app from your home screen.</span></div>`;
  }
  function waitMiss() {
    const t = W.unavailable ? W.unavailable() : "";
    return t ? `<div class="notice" id="waitmiss">${esc(t)}. The plan is still using the usual ride lengths. <a href="https://themeparks.wiki" target="_blank" rel="noopener">ThemeParks.wiki</a></div>` : "";
  }
  function actions(row, item) {
    const movable = !item.lock && !row.done;
    const extra = [
      movable ? `<span class="mv" role="group" aria-label="Move this stop"><button class="btn sm" onclick="A.move('${aid(row.id)}',-1)">Earlier</button><button class="btn sm" onclick="A.move('${aid(row.id)}',1)">Later</button></span>` : "",
      movable && state.pinned[row.id] ? `<button class="btn sm" onclick="A.pin('${aid(row.id)}')" title="Tap to let the planner drop this again">Kept ${badgeImg("check", 14)}</button>` : "",
      !D.PLAN.find(p => p.id === row.id) ? `<button class="btn sm" onclick="A.remove('${aid(row.id)}')">Remove</button>` : "",
      item.link ? `<a class="btn quiet sm" href="${esc(item.link)}" target="_blank" rel="noopener">Disney page</a>` : "",
    ].join("");
    return `<div class="actions">
      ${row.done ? `<button class="btn" onclick="A.undo('${aid(row.id)}')">Undo</button>` :
        `<button class="btn primary" onclick="A.done('${aid(row.id)}')">Done</button>${row.id === "hop" ? "" : `<button class="btn" onclick="A.skip('${aid(row.id)}')">Skip</button>`}`}
      ${movable ? `<button class="btn" onclick="A.swapModal('${aid(row.id)}')">${ICON.swap}Swap</button>` : ""}
      ${llForm(row, item)}
      ${D.GEO[row.id] ? `<button class="btn icon" onclick="A.findOnMap('${aid(row.id)}')" aria-label="Show on the map" title="Map">${ICON.pin}</button>` : ""}
    </div>${extra ? `<div class="actions">${extra}</div>` : ""}`;
  }
  function hero(row) {
    const item = ITEMS[row.id];
    return `<article class="hero">
      <div class="hhead">${artTile(item, "thumb", 26)}<div><p class="when">Now · ${fmt(row.start)} to ${fmt(row.end)}</p><h2>${esc(item.title)}</h2></div></div>
      <p class="sub"><span>${kindText(item)}${esc(placeName(item))} · ${row.dur} min${row.walk ? ` · ${row.walk} min walk` : ""}</span>${tags(row, item)}</p>
      ${waitNote(row, item)}
      <p class="note">${esc(item.note || "")}</p>
      ${leaveBy(row, item)}
      ${whoChips(item, true)}
      ${partyNote(item)}
      ${actions(row, item)}
    </article>`;
  }
  function rowHtml(row, opts = {}) {
    const item = ITEMS[row.id];
    return `<div class="row ${row.done ? "done" : ""} ${opts.current ? "current" : ""}">
      <span class="t">${fmt(row.start)}${row.walk ? `<small>${row.walk} min walk</small>` : ""}</span>
      ${artTile(item, "thumb")}
      <div><h3>${esc(item.title)}</h3><p class="sub"><span>${kindText(item)}${esc(placeName(item))} · ${row.dur} min</span>${tags(row, item)}</p>${leaveBy(row, item)}${item.kind === "ride" ? whoChips(item, false) : ""}${waitNote(row, item)}</div>
    </div>`;
  }
  function detail(row) {
    const item = ITEMS[row.id];
    return `<div class="detail"><p class="note">${esc(item.note || "")}</p>${leaveBy(row, item)}${partyNote(item)}${actions(row, item)}</div>`;
  }
  const poolRow = (id, sub, btn) => `<div class="pool"><span>${esc(ITEMS[id].title)}${sub ? `<small>${sub}</small>` : ""}</span>${btn || ""}</div>`;

  const foodList = () => D.FOOD || (window.DDK && DDK.FOOD) || [];
  function focusLand(R) {
    const pending = R && R.rows ? R.rows.filter(r => !r.done) : [];
    const cur = pending[0];
    return cur && ITEMS[cur.id] ? ITEMS[cur.id].land : D.START_LAND;
  }
  const walkMin = (from, land) => (D.WALK[from] && isFinite(D.WALK[from][land]) ? D.WALK[from][land] : null);
  function groupAllergens() {
    const s = [];
    D.ALL.forEach(id => ((D.PEOPLE[id] && D.PEOPLE[id].allergies) || []).forEach(a => { if (!s.includes(a)) s.push(a); }));
    return s;
  }
  function coffeeName() {
    const hit = D.ADULTS.map(id => D.PEOPLE[id]).find(p => /^(momma|mom|paula)$/i.test((p.name || "").trim()));
    return hit ? hit.name : "";
  }
  function allergenRisk(it) {
    const need = groupAllergens();
    const keys = need.length ? need : ["egg", "dairy"];
    return keys.reduce((n, k) => n + (it[k] === "contains" ? 2 : it[k] === "likely" ? 1 : 0), 0);
  }
  function foodWindow(nowM) {
    const lunchAt = (D.PROFILE && D.PROFILE.lunch) || D.T(11, 30);
    const lunch = nowM >= lunchAt - 75 && nowM <= lunchAt + 60;
    const coffee = !lunch && ((nowM >= D.T(9, 0) && nowM < D.T(11, 30)) || (nowM >= D.T(14, 0) && nowM < D.T(16, 30)));
    return lunch ? "meal" : coffee ? "coffee" : "";
  }
  function bestFood(places, land, mode) {
    const rows = [];
    places.forEach(f => (f.items || []).forEach(it => {
      if (local.calvinSafe && !(window.DDK && DDK.safeForCalvin && DDK.safeForCalvin(it))) return;
      if (mode === "meal" && !it.kid) return;
      if (mode === "coffee" && !it.coffee) return;
      const w = walkMin(land, f.land);
      rows.push({ f, it, w: w == null ? 99 : w });
    }));
    rows.sort((a, b) => (mode === "meal" ? allergenRisk(a.it) - allergenRisk(b.it) : 0) || a.w - b.w);
    return rows[0] || null;
  }
  function suggestCard(R) {
    const mode = foodWindow(now());
    if (!mode) return "";
    const land = focusLand(R);
    const park = D.parkOf(land);
    const hit = bestFood(foodList().filter(f => f.park === park), land, mode);
    if (!hit) return "";
    const who = coffeeName();
    const title = mode === "coffee" ? (who ? "Coffee for " + who : "A coffee stop") : "A kid meal around lunch";
    const where = D.LANDS[hit.f.land] ? D.LANDS[hit.f.land].name : "";
    const price = hit.it.price ? hit.it.price : "Price not shown in the post";
    const walk = hit.w < 99 ? hit.w + " min walk" : "";
    return `<article class="suggest">
      <p class="eyebrow">Suggested</p>
      <h2>${esc(title)}</h2>
      <p><b>${esc(hit.it.name)}</b> at ${esc(hit.f.place)}${where ? ", " + esc(where) : ""}${walk ? " · " + esc(walk) : ""} · ${esc(price)}</p>
      <p>${esc((window.DDK && DDK.allergenLine) ? DDK.allergenLine(hit.it) : "")} ${esc((window.DDK && DDK.FOOD_CONFIRM) || "Confirm this with the cast member at the counter before you order.")}</p>
      <div class="actions"><button class="btn sm" onclick="A.tab('eat')">See the food list</button>${D.GEO[hit.f.id] ? `<button class="btn sm icon" onclick="A.findOnMap('${aid(hit.f.id)}')" aria-label="Show on the map" title="Map">${ICON.pin}</button>` : ""}</div>
    </article>`;
  }

  function holidayBlock() {
    const all = (D.SHOWS && D.SHOWS.length) ? D.SHOWS : ((window.DDK && DDK.showsOn) ? DDK.showsOn(D.DAY) : []);
    if (!all.length) return "";
    const mine = all.filter(s => (D.PARKS || []).includes(s.park) && ITEMS[s.id]);
    const viva = all.find(s => s.id === "h-viva" && !(D.PARKS || []).includes(s.park));
    if (!mine.length && !viva) return "";
    const row = s => {
      const times = (s.times || []).map(fmt).join(", ");
      const first = (s.times || [])[0];
      const leave = first != null ? ` Leave by ${fmt(first - (s.arriveEarly || 0))} for the first showing.` : "";
      const from = s.source ? " Source: " + s.source + "." : "";
      const on = state.order.includes(s.id);
      const btn = on ? `<button class="btn sm" onclick="A.remove('${aid(s.id)}')">Remove</button>` : `<button class="btn sm" onclick="A.add('${aid(s.id)}')">Add</button>`;
      return `<div class="pool"><span>${esc(s.title)}<small>${esc((times || "Time not listed") + leave + from)}</small></span>${btn}</div>`;
    };
    return `<h2 class="sec">Holiday shows</h2>
      ${mine.length ? `<div class="group">${mine.map(row).join("")}</div>` : ""}
      <p class="hint">Each line names where the time came from. Nothing here is added unless you tap Add. Check the Disneyland app that morning.</p>
      ${viva ? `<p class="hint">Disney ¡Viva Navidad! Street Party is at California Adventure on Saturday and Sunday. It is listed here and not added to this plan.</p>` : ""}`;
  }

  function meters(a, b) {
    const R = 6371000, rad = Math.PI / 180;
    const dLat = (b[0] - a[0]) * rad, dLon = (b[1] - a[1]) * rad;
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
  }
  function nearestRest() {
    if (!myPos || !D.PLACES) return null;
    let best = null, bestM = Infinity;
    D.PLACES.filter(p => p.kind === "restroom" && D.GEO[p.id]).forEach(p => {
      const m = meters([myPos.lat, myPos.lon], D.GEO[p.id]);
      if (m < bestM) { bestM = m; best = { p, m }; }
    });
    return best;
  }
  function nearestRestText() {
    const hit = nearestRest();
    if (!hit) return "Turn on location on the Map tab to see the nearest restroom. Pins are OpenStreetMap restrooms inside the parks.";
    const dist = hit.m < 40 ? "You are next to it." : "About " + Math.round(hit.m) + " meters away.";
    return "Closest restroom: " + hit.p.title + ". " + dist;
  }
  function snackLine(R) {
    const land = focusLand(R);
    const calvin = D.ALL.some(id => {
      const a = new Set((D.PEOPLE[id] && D.PEOPLE[id].allergies) || []);
      return a.has("egg") && a.has("dairy");
    });
    const need = groupAllergens();
    const keys = need.length ? need : ["egg", "dairy"];
    let best = null;
    foodList().filter(f => (D.PARKS || []).includes(f.park)).forEach(f => (f.items || []).forEach(it => {
      if (calvin) { if (!(window.DDK && DDK.safeForCalvin && DDK.safeForCalvin(it))) return; }
      else if (!keys.every(k => it[k] === "unknown" || it[k] === "free")) return;
      const w = walkMin(land, f.land);
      const score = w == null ? 99 : w;
      if (!best || score < best.score) best = { f, it, score };
    }));
    if (!best) return calvin
      ? "No nearby item is on both of Disney's egg and milk lists. Ask a cast member."
      : "No item in the notes is free of the egg and dairy warnings. Ask at a counter.";
    const why = calvin ? "Disney lists it as free of egg and of milk. Still ask the cast member." : "The notes do not say it contains egg or dairy. Still ask the cast member.";
    return best.it.name + " at " + best.f.place + (best.score < 99 ? ", about " + best.score + " min from the current stop" : "") + ". " + why;
  }
  const NUDGE_MS = 2 * 60 * 60 * 1000;
  function nudgeDue(key) {
    if (!local[key]) { local[key] = Date.now(); persistLocal(); return false; }
    return Date.now() - local[key] >= NUDGE_MS;
  }
  function pingOnce(key, title, body) {
    const mark = "ping" + key;
    if (local[mark] === local[key]) return;
    local[mark] = local[key];
    persistLocal();
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    try { new Notification(title, { body }); } catch (e) { }
  }
  function nudges(R) {
    if (!isTheDay() && local.nowOverride == null) return "";
    const bits = [];
    if (nudgeDue("nudgeRest")) {
      pingOnce("nudgeRest", "Restroom break", "It has been about 2 hours.");
      bits.push(`<div class="notice" id="nudge-rest"><b>Restroom break.</b> It has been about 2 hours. ${esc(nearestRestText())}<button type="button" onclick="A.dismissNudge('nudgeRest')">Not now</button></div>`);
    }
    if (nudgeDue("nudgeSnack")) {
      pingOnce("nudgeSnack", "Snack", "Time for a snack that looks safer for the allergy notes.");
      bits.push(`<div class="notice" id="nudge-snack"><b>Snack.</b> ${esc(snackLine(R))}<button type="button" onclick="A.dismissNudge('nudgeSnack')">Not now</button></div>`);
    }
    return bits.join("");
  }

  function renderNow(R) {
    const nowM = now();
    const pending = R.rows.filter(r => !r.done);
    const cur = pending[0]; const next = pending.slice(1, 5);
    const hold = state.holdUntil && state.holdUntil > nowM ? `<div class="notice late">Running late. Nothing starts before ${fmt(state.holdUntil)}.<button onclick="A.clearHold()">Back on track</button></div>` : "";
    const preview = !isTheDay() && local.nowOverride == null ? `<div class="notice">Preview of the plan. Live times start on ${esc(dateLabel())}.</div>` : local.nowOverride != null ? `<div class="notice">Pretend time: ${fmt(local.nowOverride)}<button onclick="A.setNow(null)">Use real time</button></div>` : "";
    const slip = R.lateExit ? `<div class="notice late" id="laterisk">Live lines push the day past ${fmt(state.prefs.departure)}. Nothing was rearranged. Skip or move a stop if you need to leave on time.</div>` : "";
    return `${preview}${hold}${slip}${waitMiss()}${nudges(R)}
      ${suggestCard(R)}
      ${cur ? hero(cur) : emptyState("stops-empty", "All done. Drive safe.")}
      <div class="late"><span>Running late?</span><button class="btn" onclick="A.late(15)">+15 min</button><button class="btn" onclick="A.late(30)">+30</button><button class="btn" onclick="A.late(60)">+60</button></div>
      ${holidayBlock()}
      ${llBanner()}
      ${next.length ? `<div class="sechead"><h2 class="sec">Next</h2><button class="btn quiet sm" onclick="A.tab('day')">All ${R.rows.length}</button></div><div class="list">${next.map(r => `<div class="rowwrap" onclick="A.findOnMap('${aid(r.id)}')">${rowHtml(r)}</div>`).join("")}</div>` : ""}
      ${R.dropped.length ? `<h2 class="sec">Dropped to fit the day</h2><div class="group">${R.dropped.map(id => poolRow(id, "", `<button class="btn sm" onclick="A.pin('${aid(id)}')">Keep it</button>`)).join("")}</div>` : ""}
      ${R.missed.length ? `<h2 class="sec">No time slot left</h2><div class="group">${R.missed.map(id => poolRow(id)).join("")}</div>` : ""}
      ${waitCredit(pending.slice(0, 5).some(r => waitInfo(ITEMS[r.id])))}`;
  }

  function renderDay(R) {
    const exit = R.rows.find(r => r.id === "exit");
    const pending = R.rows.filter(r => !r.done); const curId = pending[0] && pending[0].id;
    const skipped = Object.keys(state.statuses).filter(id => state.statuses[id] === "skipped");
    // Finished stops fold away behind a toggle so the day opens on what is left.
    const done = R.rows.filter(r => r.done).sort((a, b) => a.start - b.start);
    const dayRow = r => `<div class="rowwrap ${local.openRow === r.id ? "open" : ""}" onclick="if(event.target.closest('.dx'))return;A.openRow('${aid(r.id)}')">${rowHtml(r, { current: r.id === curId })}<div class="dx" ${local.openRow === r.id ? "" : "hidden"}>${detail(r)}</div></div>`;
    return `<div class="daysum" aria-label="The day at a glance"><div><span>Stops</span><b>${R.rows.length}</b></div><div><span>Out of the park</span><b>${exit ? fmt(exit.end - 30) : "n/a"}</b></div><div><span>Home by</span><b>${exit ? fmt(exit.end + 60) : "n/a"}</b></div></div>
      ${waitMiss()}
      ${done.length ? `<button class="donetoggle" onclick="A.toggleDone()" aria-expanded="${local.showDone ? "true" : "false"}"><span>${done.length} done</span><b>${local.showDone ? "Hide" : "Show"}</b></button>${local.showDone ? `<div class="list donelist">${done.map(dayRow).join("")}</div>` : ""}` : ""}
      <div class="list">${pending.map(dayRow).join("")}</div>
      <p class="hint">Tap a stop to open it. Add a stop with the + at the top.</p>
      ${R.dropped.length || R.missed.length ? `<h2 class="sec">Not scheduled</h2><div class="group">${R.dropped.map(id => poolRow(id, "Dropped to fit the day", `<button class="btn sm" onclick="A.pin('${aid(id)}')">Keep it</button>`)).join("")}${R.missed.map(id => poolRow(id, "No time slot left")).join("")}</div>` : ""}
      ${skipped.length ? `<h2 class="sec">Skipped</h2><div class="group">${skipped.map(id => poolRow(id, "", `<button class="btn sm" onclick="A.undo('${aid(id)}')">Put back</button>`)).join("")}</div>` : ""}
      ${waitCredit(pending.some(r => waitInfo(ITEMS[r.id])))}`;
  }

  const bdayLabel = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : ""; };
  function renderFamily() {
    const kids = D.KIDS;
    const occ = D.OCC;
    const person = p => {
      const P = D.PEOPLE[p]; const photo = window.DDK.cleanPhoto(P.photo); const open = local.famOpen === p;
      const ageTxt = P.role === "kid" ? `${P.age == null ? "" : (P.age === 0 ? "Under 1 · " : "Age " + P.age + " · ")}${inches(p)} in` : "Adult";
      const bd = bdayLabel(P.birthday);
      const today = occ && occ.kind === "birthday" && (occ.ids || []).includes(p);
      const alg = (P.allergies || []).map(a => `<span class="tag warn">${a === "egg" ? "Egg" : "Dairy"}</span>`).join("");
      return `<div class="person ${open ? "edit" : ""}">
        <div class="prow">
          <button type="button" class="avhit" onclick="A.pickPhoto('${aid(p)}')" aria-label="${photo ? "Change photo of" : "Add a photo of"} ${esc(P.name)}">${avatar(p, 40)}</button>
          <div class="meta"><h3>${esc(P.name)}</h3><small><span>${esc(ageTxt)}${bd && !today ? " · Birthday " + esc(bd) : ""}</span>${today ? `<span class="tag bd">Birthday today</span>` : ""}${alg}</small></div>
          <button type="button" class="open" onclick="A.famEdit('${aid(p)}')" aria-expanded="${open ? "true" : "false"}" aria-label="Edit ${esc(P.name)}">${ICON.chev}</button>
        </div>
        ${open ? `<div class="pedit">
          <label class="sfield">Birthday <small>Optional</small><input type="date" value="${esc(P.birthday || "")}" onchange="A.birthday('${aid(p)}', this.value)"></label>
          <div class="actions"><button type="button" class="btn sm" onclick="A.pickPhoto('${aid(p)}')">${photo ? "Change photo" : "Add a photo"}</button>${photo ? `<button type="button" class="btn sm" onclick="A.clearPhoto('${aid(p)}')">Remove photo</button>` : ""}</div>
        </div>` : ""}
      </div>`;
    };
    const cell = (k, i) => guessNear(k, i) ? `<td class="near">Measure</td>` : canRide(k, i) ? `<td class="ok"><span class="vh">Yes</span></td>` : `<td class="no"><span class="vh">No</span></td>`;
    const rides = D.PLAN.concat(D.BONUS).filter(i => i.kind === "ride");
    return `<div class="family group">${D.ALL.map(person).join("")}</div>
      <p class="hint">Tap a face to add or change a photo. Tap the arrow to set a birthday. Heights and allergies are in Settings.</p>
      ${photoNote ? `<p class="hint">${esc(photoNote)}</p>` : ""}
      ${occ ? `<div class="notice spark"><b>${esc(occ.tag)}.</b> Get a free celebration button at City Hall first thing, plan a treat in the afternoon, and tell cast members whenever you can.${occ.label && occ.kind === "other" ? " " + esc(occ.label) + "." : ""}</div>` : ""}
      <h2 class="sec">Who can ride</h2>
      ${kids.length ? `<div class="group"><table class="rides"><tr><th>Ride</th>${kids.map(k => `<th>${esc(D.PEOPLE[k].name.slice(0, 7))}</th>`).join("")}</tr>
      ${rides.map(i => `<tr><td>${esc(i.title)}<small>${i.minInches ? i.minInches + " in minimum" : "Any height"}</small></td>${kids.map(k => cell(k, i)).join("")}</tr>`).join("")}</table></div>` : `<p class="hint">Nobody in this group has a height limit.</p>`}
      <div class="notice"><b>Rider Switch.</b> The whole group walks up. One adult waits with anyone who is too short, the others ride, then the waiting adult rides straight away without queueing again. Ask at the ride entrance. Disney's page says at most two people from the waiting group ride next.</div>
      ${charBlock()}
      <h2 class="sec">Park tickets</h2>
      <p class="hint">Take a screenshot of each ticket QR in the Disneyland app, then add it here. The picture stays on this phone. It is not shared with the group.</p>
      <div class="actions"><button class="btn" type="button" onclick="A.tab('tickets')">Open tickets</button></div>`;
  }

  function charBlock() {
    const label = D.CHAR_LABEL || {};
    const roster = (D.CHARACTERS || []).filter(c => c.group && c.group !== "marvel");
    const parks = D.PARKS || [];
    const src = (D.CHAR_SOURCES || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join(" · ");
    const picked = c => {
      const on = state.order.includes(c.id) && state.statuses[c.id] !== "skipped";
      return on || !!(state.charPick && state.charPick[c.id]);
    };
    const rows = ["classics", "pixar", "princess", "frozen", "santa"].map(g => {
      const list = roster.filter(c => c.group === g);
      if (!list.length) return "";
      return `<h2 class="sec">${esc(label[g] || g)}</h2><div class="group">${list.map(c => {
        const where = window.DDK.charInParks(c, parks, D.FIRST);
        const areas = where.spots.length ? window.DDK.charAreas(where.spots) : ((c.spots || []).length ? window.DDK.charAreas(c.spots) + ". Not in today's park" : (c.source || "No usual area is stored."));
        const faces = (window.DDK && DDK.CHAR_FACE) || {};
        const face = faces[c.id];
        const img = face ? face.src : "assets/characters/" + (g === "santa" ? "classics" : g) + ".svg";
        const inDay = state.order.includes(c.id) && state.statuses[c.id] !== "skipped";
        const skipped = state.statuses[c.id] === "skipped";
        let btn = "";
        if (!where.home) {
          const want = !!(state.charPick && state.charPick[c.id]);
          btn = `<button class="btn sm ${want ? "on" : ""}" type="button" aria-pressed="${want ? "true" : "false"}" onclick="A.charPick('${aid(c.id)}')">${want ? "In the list" : "Want to see"}</button>`;
        } else if (inDay) {
          btn = `<button class="btn sm" type="button" onclick="A.skip('${aid(c.id)}')">Skip</button><button class="btn sm" type="button" onclick="A.remove('${aid(c.id)}')">Remove</button>`;
        } else if (skipped) {
          btn = `<button class="btn sm" type="button" onclick="A.undo('${aid(c.id)}')">Put back</button>`;
        } else btn = `<button class="btn sm" type="button" onclick="A.add('${aid(c.id)}')">Add</button>`;
        const times = isTheDay() && picked(c) && D.CHAR_DAY_URL
          ? `<a class="btn sm" href="${esc(D.CHAR_DAY_URL)}" target="_blank" rel="noopener">Today's times</a><a class="btn sm" href="disneyland://">Disneyland app</a>`
          : "";
        return `<div class="pool char"><img class="${face ? "face" : ""}" src="${esc(img)}" alt="" width="36" height="36"><span>${esc(c.title)}<small>${esc(areas)}</small></span><span class="charbtns">${btn}${times}</span></div>`;
      }).join("")}</div>`;
    }).join("");
    return `<h2 class="sec">Characters</h2><p class="hint">Pick who you want to see, then tap Add. On the day of the visit, Today's times opens that date on This Happy Place. The app does not copy times, because that site does not let a web page read them. Marvel characters are not listed. A character without a photo uses a simple mark.</p>${rows}<p class="hint">Sources. ${src}</p>`;
  }

  const ticketUrls = {};
  function ticketUrl(shot) {
    if (!shot || !shot.blob) return "";
    if (!ticketUrls[shot.id]) ticketUrls[shot.id] = URL.createObjectURL(shot.blob);
    return ticketUrls[shot.id];
  }
  let ticketLoaded = false, ticketGen = 0;
  function loadTickets() {
    const gen = ++ticketGen;
    return DDTickets.all().then(rows => {
      if (gen !== ticketGen) return;
      ticketRows = rows; ticketNote = "";
      if (local.tab === "tickets") render();
    }).catch(() => {
      if (gen !== ticketGen) return;
      ticketLoaded = false; ticketNote = "Tickets could not be read on this phone.";
      if (local.tab === "tickets") render();
    });
  }
  function renderTickets() {
    if (!ticketLoaded && window.DDTickets) {
      ticketLoaded = true;
      loadTickets();
    }
    const cards = D.ALL.map(id => {
      const shot = ticketRows.find(r => r.id === id);
      const url = shot ? ticketUrl(shot) : "";
      return `<div class="person"><div class="prow">${avatar(id, 40)}<div class="meta"><h3>${esc(D.PEOPLE[id].name)}</h3><small>${shot ? "QR saved on this phone" : "No screenshot yet"}</small></div></div>
        <div class="actions"><label class="btn sm">Add screenshot<input class="filein" type="file" accept="image/*" onchange="A.ticketFile('${aid(id)}', this)"></label>
        ${shot ? `<button class="btn sm" type="button" onclick="A.ticketShow('${aid(id)}')">Full screen QR</button><button class="btn sm" type="button" onclick="A.ticketDrop('${aid(id)}')">Remove</button>` : ""}</div>
        ${url ? `<button class="qthumb" type="button" onclick="A.ticketShow('${aid(id)}')" aria-label="Show the QR full screen"><img alt="" src="${url}"></button>` : ""}</div>`;
    }).join("");
    return `<p class="hint">Take a screenshot of each ticket QR in the Disneyland app, then pick the picture from Photos. This phone shrinks it and locks it with a key that never leaves the phone. It is not sent to the shared plan.</p><div class="family group">${cards}</div>${ticketNote ? `<p class="hint">${esc(ticketNote)}</p>` : ""}<div class="actions"><button class="btn" type="button" onclick="A.tab('family')">Back to Family</button></div>`;
  }

  function renderSettings() {
    const p = state.prefs;
    const sel = (k, opts) => `<select onchange="A.pref('${aid(k)}',this.value)">${opts.map(([v, l]) => `<option value="${v}" ${p[k] == v ? "selected" : ""}>${l}</option>`).join("")}</select>`;
    const tog = (k, label, hint) => `<label class="tog"><div><span>${label}</span><small>${hint}</small></div><input type="checkbox" ${p[k] ? "checked" : ""} onchange="A.pref('${aid(k)}',this.checked)"></label>`;
    const dep = []; for (let m = D.T(14, 0); m <= D.T(22, 30); m += 30) dep.push([m, fmt(m)]);
    const times = []; for (let m = D.T(7, 0); m <= D.T(21, 0); m += 30) times.push([m, fmt(m)]);
    const hasNap = D.PLAN.some(x => x.id === "nap");
    const hts = []; for (let h = 28; h <= 66; h++) hts.push(h);
    const heights = D.KIDS.map(k => `<div class="pref"><span>${esc(D.PEOPLE[k].name)}<small class="sm">${D.PEOPLE[k].estimated && !(p.heights && p.heights[k]) ? "estimated from age, measure before you go" : "inches"}</small></span><select onchange="A.height('${aid(k)}',this.value)">${hts.map(h => `<option value="${h}" ${inches(k) == h ? "selected" : ""}>${h} in</option>`).join("")}</select></div>`).join("");
    const cfgShare = CFG.sharing && CFG.sharing.url && CFG.sharing.key;
    const share = SYNC_ON
      ? `<p class="hint">Sharing is on. Everyone who opens the invite link sees the same plan, and adults can share their spot on the Map tab. Status: <b>${esc(local.syncStatus)}</b>.</p>
         <div class="actions"><button class="btn primary" onclick="A.copyInvite()">Copy invite link</button><button class="btn" onclick="A.shareOff()">Turn sharing off</button></div>`
      : `<p class="hint">Someone already sent you a link? Paste it here. This joins their plan. It does not start a new one.</p>
         <div class="field"><label>Invite link or group code<input id="joinPaste" placeholder="Paste the link or the group code" autocapitalize="off" autocorrect="off" spellcheck="false"></label></div>
         <div class="actions"><button class="btn primary" type="button" id="joinGo" onclick="A.joinPlan()">Join my family's plan</button></div>
         <p class="hint">${cfgShare ? "Or start a new group on this phone. The project in config.js is used, and you send the invite." : "Or start a new group. Paste the project URL and the publishable key from your Supabase project. The README walks through it in about five minutes."}</p>
         ${cfgShare ? "" : `<div class="field"><label>Project URL<input id="sbUrl" placeholder="https://abcdxyz.supabase.co" autocapitalize="off" autocorrect="off" spellcheck="false"></label><label>Publishable key<input id="sbKey" placeholder="sb_publishable_..." autocapitalize="off" autocorrect="off" spellcheck="false"></label></div>`}
         <div class="actions"><button class="btn" onclick="A.shareOn()">Turn on sharing</button></div>`;
    return `<h2 class="sec">The day</h2>
      <div class="group setgroup">
        <div class="pref"><span>Leave the park</span>${sel("departure", dep)}</div>
        <div class="pref"><span>Lean toward</span>${sel("lean", [["balanced", "Balanced"], ["characters", "More characters"], ["rides", "More rides"], ["rest", "More rest"]])}</div>
        ${hasNap ? tog("napOn", "Nap or quiet break", "A rest stop in the middle of the day") : ""}
      </div>
      ${D.KIDS.length ? `<h2 class="sec">Heights</h2><div class="group setgroup">${heights}</div><p class="hint">Rides with a height limit use these numbers. Update them after you measure.</p>` : ""}
      <h2 class="sec">Allergies</h2>
      <div class="group setgroup">${D.ALL.map(id => {
        const have = new Set((D.PEOPLE[id].allergies) || []);
        return `<div class="pref"><span>${esc(D.PEOPLE[id].name)}</span><span class="algrow">
          <label class="alg"><input type="checkbox" ${have.has("egg") ? "checked" : ""} onchange="A.allergy('${aid(id)}','egg',this.checked)"> Egg</label>
          <label class="alg"><input type="checkbox" ${have.has("dairy") ? "checked" : ""} onchange="A.allergy('${aid(id)}','dairy',this.checked)"> Dairy</label>
        </span></div>`;
      }).join("")}</div>
      <p class="hint">Saved on this phone and shared with the group. Confirm every order with the cast member at the counter. This is not an official allergen list.</p>
      <h2 class="sec">Live wait times</h2>
      <div class="group setgroup"><label class="tog"><div><span>Show live wait times</span><small>On the day of your visit, shows how long each line is right now.</small></div><input type="checkbox" id="liveWaits" ${liveOn() ? "checked" : ""} onchange="A.liveWaits(this.checked)"></label></div>
      <p class="hint credit"><a href="https://themeparks.wiki" target="_blank" rel="noopener">Powered by ThemeParks.wiki</a></p>
      <h2 class="sec">Reminders</h2>
      <div class="group setgroup"><p class="hint">A restroom reminder and a snack reminder are due about every 2 hours, on each phone separately. If the app was closed past that time, the reminder is on screen as soon as you open it. A push to a locked iPhone needs a notification server, and this planner does not have one. Allow notifications only rings while the app is open.</p><div class="actions"><button class="btn" type="button" onclick="A.askNotify()">Allow notifications</button></div></div>
      ${local.noteMsg ? `<p class="hint">${esc(local.noteMsg)}</p>` : ""}
      <h2 class="sec">Share with your group</h2>
      <div class="group setgroup">${share}</div>
      ${local.shareMsg ? `<p class="hint">${esc(local.shareMsg)}</p>` : ""}
      ${FB_ON ? `<h2 class="sec">Feedback</h2>
      <div class="group setgroup"><p class="hint">Something wrong, or an idea? It goes to the person who made the planner.</p><div class="actions"><button class="btn" onclick="A.fbOpen()">Send feedback</button></div></div>` : ""}
      <h2 class="sec">Setup</h2>
      <div class="group setgroup"><p class="hint">Redo setup asks the questions again and rebuilds the plan. Reset the day keeps the plan and clears every Done and Skip.</p><div class="actions"><button class="btn" onclick="A.redoSetup()">Redo setup</button><button class="btn danger" onclick="A.reset()">Reset the day</button></div></div>
      <h2 class="sec">Testing</h2>
      <div class="group setgroup"><div class="pref"><span>Pretend it is<small class="sm">Only changes this phone</small></span><select onchange="A.setNow(this.value===''?null:+this.value)"><option value="">real time</option>${times.map(([v, l]) => `<option value="${v}" ${local.nowOverride == v ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>
      <p class="hint">Heights, hours and Lightning Lane rules were checked on disneyland.com (${(D.PARKS || ["disneyland"]).map(k => k === "dca" ? "California Adventure in November 2026" : "Disneyland Park in October 2026").join(", ")}) and change often. Showtimes and character times are only in the Disneyland app, so check there in the morning. This is a fan-made planner and is not affiliated with Disney.</p>`;
  }

  const itemKey = (placeId, name) => {
    const slug = String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
    return placeId + "-" + (slug || "item");
  };
  const itemOn = key => !!(state.itemFav && state.itemFav[key]);
  function renderEat(R) {
    const land = focusLand(R);
    const todayParks = D.PARKS && D.PARKS.length ? D.PARKS : [D.parkOf(land)];
    const parkF = !local.eatPark || local.eatPark === "auto" ? "today" : local.eatPark;
    const kind = local.eatKind || "all";
    const placeOk = f => parkF === "all" || (parkF === "today" ? todayParks.includes(f.park) : f.park === parkF);
    const scoped = foodList().filter(placeOk);
    const mode = foodWindow(now());
    const meal = bestFood(scoped, land, "meal");
    const coffee = bestFood(scoped, land, "coffee");
    const who = coffeeName();
    const sug = [];
    if (meal) sug.push(`<div class="sug"><b>${esc(mode === "meal" ? "Around lunch" : "A kid meal")}</b><span>${esc(meal.it.name)} at ${esc(meal.f.place)}${meal.w < 99 ? " · " + meal.w + " min" : ""}</span></div>`);
    if (coffee && (!meal || coffee.it.name !== meal.it.name)) sug.push(`<div class="sug"><b>${esc(mode === "coffee" ? (who ? "Coffee for " + who : "Coffee time") : "A coffee")}</b><span>${esc(coffee.it.name)} at ${esc(coffee.f.place)}${coffee.w < 99 ? " · " + coffee.w + " min" : ""}</span></div>`);
    const ALG = { contains: ["Has", "contains"], likely: ["likely", "likely"], free: ["free, official", "free"], unknown: ["not stated", "unknown"] };
    const algTags = it => ["egg", "dairy"].map(a => { const v = ALG[it[a]] ? it[a] : "unknown"; const w = a === "egg" ? "Egg" : "Dairy"; const txt = v === "contains" ? "Has " + w.toLowerCase() : w + " " + ALG[v][0]; return `<span class="tag ${ALG[v][1]}">${txt}</span>`; }).join("");
    const cards = scoped.map(f => {
      const w = walkMin(land, f.land);
      if (kind === "near" && !(w != null && w <= 8)) return "";
      if (kind === "rain" && !f.rain) return "";
      let items = f.items || [];
      if (kind === "kids") items = items.filter(it => it.kid);
      if (kind === "coffee") items = items.filter(it => it.coffee);
      if (kind === "snack") items = items.filter(it => it.snack);
      if (kind === "safe") {
        const need = groupAllergens();
        const keys = need.length ? need : ["egg", "dairy"];
        items = items.filter(it => keys.every(a => it[a] === "unknown" || it[a] === "free"));
      }
      if (local.calvinSafe) items = items.filter(it => window.DDK.safeForCalvin(it));
      const keyed = items.map(it => ({ it, key: itemKey(f.id, it.name) }));
      const calvinN = keyed.filter(x => window.DDK.safeForCalvin(x.it)).length;
      const favN = keyed.filter(x => itemOn(x.key)).length;
      if (kind === "favorites") items = keyed.filter(x => itemOn(x.key)).map(x => x.it);
      else items = keyed.map(x => x.it);
      items = items.slice().sort((a, b) => (itemOn(itemKey(f.id, b.name)) ? 1 : 0) - (itemOn(itemKey(f.id, a.name)) ? 1 : 0));
      if (!items.length) return "";
      const landName = D.LANDS[f.land] ? D.LANDS[f.land].name : "";
      const parkName = D.PARK_INFO && D.PARK_INFO[f.park] ? D.PARK_INFO[f.park].short : "";
      const mapBtn = D.GEO[f.id] ? `<button class="btn sm icon" onclick="A.findOnMap('${aid(f.id)}')" aria-label="Show ${esc(f.place)} on the map" title="Map">${ICON.pin}</button>` : "";
      const saved = !!(state.saved && state.saved[f.id]);
      const open = local.eatOpen === f.id;
      const mealBtn = (meal) => {
        const item = ITEMS[meal]; if (!item) return "";
        const park = item.park || D.parkOf((MEAL0[meal] && MEAL0[meal].land) || item.land);
        if (f.park !== park) return "";
        const on = state.mealPick && state.mealPick[meal] === f.id;
        const label = on ? (meal === "lunch" ? "Using this for lunch" : "Using this for dinner") : (meal === "lunch" ? "Use for lunch" : "Use for dinner");
        return `<button class="btn sm ${on ? "on" : ""}" aria-pressed="${on ? "true" : "false"}" onclick="A.useFor('${meal}','${aid(f.id)}')">${label}</button>`;
      };
      const kindImgFor = { kind: (f.kinds || []).includes("coffee") && !(f.kinds || []).includes("food") ? "coffee" : "meal" };
      return `<article class="eatcard ${open ? "open" : ""}">
        <div class="ehd"><button type="button" class="ehdmain" aria-expanded="${open ? "true" : "false"}" onclick="A.eatOpen('${aid(f.id)}')"><span class="thumb art" style="--c:${D.LANDS[f.land] ? D.LANDS[f.land].color : "#4a5568"}">${svgImg("assets/kinds/" + kindImgFor.kind + ".svg", 22, "kico")}</span>
          <span class="ehdcopy"><h3>${esc(f.place)}</h3><p class="sub"><span>${esc(parkName)}${landName ? " · " + esc(landName) : ""}${w != null ? " · " + w + " min walk" : ""} · ${calvinN} safe for Calvin · ${favN} favorite${favN === 1 ? "" : "s"}${f.rain ? " · a rain spot in the notes" : ""}</span></p></span></button>
          <button class="btn sm icon ${saved ? "on" : ""}" aria-pressed="${saved ? "true" : "false"}" aria-label="${saved ? "Saved" : "Save"} ${esc(f.place)}" title="${saved ? "Saved" : "Save"}" onclick="A.save('${aid(f.id)}')">${saved ? ICON.heartOn : ICON.heart}</button></div>
        <ul>${items.map(it => {
          const ask = (it.desc || "").indexOf("usual recipe still names") >= 0;
          const badge = window.DDK.safeForCalvin(it) ? `<span class="tag free">${ask ? "Ask first" : "Safe for Calvin"}</span>` : "";
          const key = itemKey(f.id, it.name);
          const on = itemOn(key);
          return `<li><b>${esc(it.name)}</b><button type="button" class="btn sm icon ${on ? "on" : ""}" aria-pressed="${on ? "true" : "false"}" aria-label="${on ? "Favorited" : "Favorite"} ${esc(it.name)}" onclick="A.itemFav('${aid(key)}')">${on ? ICON.heartOn : ICON.heart}</button><span class="price ${it.price ? "" : "none"}" ${it.price ? "" : `title="Price not listed on Disney's menu"`}>${esc(it.price || "No price listed")}</span>${it.desc ? `<small>${esc(it.desc)}</small>` : ""}<span class="alls" aria-hidden="true">${badge}${algTags(it)}</span><span class="vh">${esc(window.DDK.allergenLine(it))}</span></li>`;
        }).join("")}</ul>
        ${f.note ? `<p class="note">${esc(f.note)}</p>` : ""}
        <p class="src">From ${esc(f.source || "the notes")}.</p>
        <div class="actions">${mealBtn("lunch")}${mealBtn("dinner")}${mapBtn}${f.link ? `<a class="btn quiet sm" href="${esc(f.link)}" target="_blank" rel="noopener">Disney page</a>` : ""}</div>
      </article>`;
    }).join("");
    const kinds = [
      ["all", "All", ""],
      ["kids", "Kids", "assets/food/kids.svg"],
      ["coffee", "Coffee", "assets/kinds/coffee.svg"],
      ["snack", "Snacks", "assets/food/snack.svg"],
      ["safe", "Allergen-safe", "assets/food/allergen.svg"],
      ["near", "Near", "assets/food/near.svg"],
      ["rain", "Rain", "assets/food/rain.svg"],
      ["favorites", "Favorites", ""],
    ];
    const kchip = ([val, label, src]) => `<button class="chip ${kind === val ? "on" : ""}" aria-pressed="${kind === val ? "true" : "false"}" aria-label="${val === "safe" ? "Ask about egg and dairy" : esc(label)}" onclick="A.eatSet('kind','${val}')"><span class="pill">${src ? svgImg(src, 15, "fico") : ""}<span>${esc(label)}</span></span></button>`;
    const parkLabel = parkF === "dca" ? "California Adventure" : parkF === "disneyland" ? "Disneyland" : parkF === "all" ? "All parks" : "";
    const fopt = (on, label, val) => `<button class="chip ${on ? "on" : ""}" aria-pressed="${on ? "true" : "false"}" onclick="A.eatSet('park','${val}')"><span class="pill">${esc(label)}</span></button>`;
    const sheet = eatSheet ? `<div class="eatsheet" role="dialog" aria-label="Food filters">
      <button class="ebg" onclick="A.eatFilters(false)" aria-label="Close filters"></button>
      <div class="esheet">
        <div class="ehead"><h2>Filters</h2><button class="x" onclick="A.eatFilters(false)" aria-label="Close">×</button></div>
        <p class="eyebrow">Park</p>
        <div class="chips">${fopt(parkF === "today", "Today's parks", "auto")}${fopt(parkF === "disneyland", "Disneyland", "disneyland")}${fopt(parkF === "dca", "California Adventure", "dca")}${fopt(parkF === "all", "All parks", "all")}</div>
        <p class="eyebrow">Day</p>
        <p class="hint">${esc(dateLabel())}. This plan is one day.</p>
      </div>
    </div>` : "";
    const shown = cards.split("<article").length - 1;
    return `<div class="eat">
      <p class="info">Ask for the allergy-friendly menu at quick-service counters. Disney lists items made without egg and without milk. Tell the cast member before you order. Menus change. ${esc(window.DDK.FOOD_CONFIRM)}</p>
      ${sug.length ? `<h2 class="sec">Suggested</h2><div class="sugs">${sug.join("")}</div>` : ""}
      <div class="sechead"><h2 class="sec">Places${shown ? " · " + shown : ""}</h2><button class="filterbtn ${parkLabel ? "on" : ""}" aria-expanded="${eatSheet ? "true" : "false"}" aria-haspopup="dialog" onclick="A.eatFilters(true)">${ICON.filter}Filters${parkLabel ? `<i>1</i><span class="vh">: ${esc(parkLabel)}</span>` : ""}</button></div>
      <div class="chips kindrow" role="group" aria-label="Kind"><button class="chip ${local.calvinSafe ? "on" : ""}" aria-pressed="${local.calvinSafe ? "true" : "false"}" onclick="A.eatSet('calvin','toggle')"><span class="pill"><span>Safe for Calvin</span></span></button>${kinds.map(kchip).join("")}</div>
      ${cards || emptyState("eat-empty", "Nothing on this list matches those filters.")}
      ${sheet}
    </div>`;
  }

  function renderSync() {
    const el = $("#sync"); if (el) el.textContent = local.syncStatus;
    const pill = $("#clockpill"); if (pill) { pill.dataset.sync = local.syncStatus; pill.title = local.syncStatus === "this phone" ? "Saved on this phone" : "Sharing: " + local.syncStatus; }
  }

  /* ---------- map ---------- */
  let map = null, pinLayer, routeLayer, labelLayer, meLayer, famLayer, svcLayer, pins = {}, svcPins = {}, locOn = false, locFirst = false, locFly = false, focusId = null, heading = null, shown = null, compassOn = false, compassListening = false, compassMsg = "", mapMsg = "", myPos = null, lastPosPush = 0, famPos = {};
  let parkLayer, streetLayer, attrib, baseMode = null, baseSwitching = 0, parkOk = 0, parkErr = 0;
  const HAS_MAP = () => !!(window.L && window.L.map); // the map library comes from a CDN and may not load
  const RETINA = !!(window.L && L.Browser && L.Browser.retina);
  const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  /*
    Two map styles:
    - street: OpenStreetMap, free, with the walkway data this app routes on. Always works.
    - park: Disney's own illustrated park map. These tiles are fetched from Disney's servers while the app runs and are
      never stored in this repo. If Disney stops serving them, the app falls back to street. Set disneyMapTiles to false in config.js to turn them off.
  */
  const PARK_URL = CFG.parkMapUrl || "https://cdn6.parksmedia.wdprapps.disney.com/media/maps/prod/disneyland/671203034/{z}/{x}/{y}.jpg";
  const BASES = {
    park: { url: PARK_URL, opts: { detectRetina: true, maxNativeZoom: RETINA ? 19 : 20, maxZoom: 21, minZoom: 14, errorTileUrl: BLANK, pane: "park", keepBuffer: 3 }, credit: "Map art: Disney (loaded from Disney)" },
    street: { url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", opts: { maxNativeZoom: 19, maxZoom: 21, pane: "street", keepBuffer: 2, attribution: "" }, credit: "&copy; OpenStreetMap contributors" },
  };
  /* walkway routing: window.PATHS = { n: [[lat,lon],...], e: [[i,j],...] } from paths.js (OpenStreetMap footways) */
  let G = null; const legCache = {};
  function graph() {
    if (G || !window.PATHS) return G;
    const n = PATHS.n, adj = n.map(() => []);
    const m = (a, b) => { const x = (n[b][1] - n[a][1]) * Math.cos(n[a][0] * Math.PI / 180) * 111320, y = (n[b][0] - n[a][0]) * 110540; return Math.hypot(x, y); };
    PATHS.e.forEach(([a, b]) => { const w = m(a, b); adj[a].push([b, w]); adj[b].push([a, w]); });
    return (G = { n, adj });
  }
  function snap(ll) {
    const { n } = G; let best = -1, bd = Infinity; const cl = Math.cos(ll[0] * Math.PI / 180) * 111320;
    for (let i = 0; i < n.length; i++) { const x = (n[i][1] - ll[1]) * cl, y = (n[i][0] - ll[0]) * 110540, d = x * x + y * y; if (d < bd) { bd = d; best = i; } }
    return Math.sqrt(bd) <= 70 ? best : -1;
  }
  function dijkstra(src, dst) {
    const { n, adj } = G; const dist = new Float64Array(n.length).fill(Infinity), prev = new Int32Array(n.length).fill(-1);
    const heap = [[0, src]]; dist[src] = 0;
    const push = it => { heap.push(it); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let mn = i; if (l < heap.length && heap[l][0] < heap[mn][0]) mn = l; if (r < heap.length && heap[r][0] < heap[mn][0]) mn = r; if (mn === i) break; [heap[mn], heap[i]] = [heap[i], heap[mn]]; i = mn; } } return top; };
    while (heap.length) {
      const [d, u] = pop(); if (u === dst) break; if (d > dist[u]) continue;
      for (const [v, w] of adj[u]) { const nd = d + w; if (nd < dist[v]) { dist[v] = nd; prev[v] = u; push([nd, v]); } }
    }
    if (dist[dst] === Infinity) return null;
    const out = []; for (let v = dst; v !== -1; v = prev[v]) out.push(n[v]); return out.reverse();
  }
  function legPath(aId, bId) {
    const key = aId + ">" + bId; if (legCache[key]) return legCache[key];
    const a = D.GEO[aId], b = D.GEO[bId]; let pts = [a, b];
    if (graph()) { const sa = snap(a), sb = snap(b); if (sa >= 0 && sb >= 0) { const r = sa === sb ? [G.n[sa]] : dijkstra(sa, sb); if (r) pts = [a].concat(r, [b]); } }
    return (legCache[key] = pts);
  }
  function shortTitle(t) { let x = String(t).split(/[:(]/)[0].replace(/^Book next Lightning Lane/i, "Lightning Lane").trim(); if (x.length > 30) x = x.slice(0, 29).replace(/\s+\S*$/, "") + "…"; return x; }
  function pinHtml(item, n, st, i) {
    const badge = st === "done" ? badgeImg("check", 10) : n != null ? n : "+";
    const w = waitInfo(item);
    const label = st === "ghost" ? "" : `<small>${esc(shortTitle(item.title))}${w ? " · " + esc(w.text) : ""}</small>`;
    return `<div class="pr" style="--i:${i}"><div class="pin ${st}"><img class="shell" src="assets/map/pin.svg" alt="">${kindImg(item, 18)}<b>${badge}</b>${label}</div></div>`;
  }
  function setBase(mode, animate) {
    if (!map || !BASES[mode] || (mode === baseMode && animate)) return;
    const prev = baseMode; baseMode = mode; local.base = mode; persistLocal();
    document.body.classList.toggle("park", true);
    document.querySelectorAll(".seg button").forEach(b => b.classList.toggle("on", b.dataset.base === mode));
    const inc = mode === "park" ? parkLayer : streetLayer, out = mode === "park" ? streetLayer : parkLayer;
    const incPane = map.getPane(mode === "park" ? "park" : "street"), outPane = map.getPane(mode === "park" ? "street" : "park");
    incPane.style.zIndex = 210; outPane.style.zIndex = 200;
    if (mode === "park") map.removeLayer(labelLayer); else if (!map.hasLayer(labelLayer)) labelLayer.addTo(map); // Disney's map has land names built in; the street map needs ours
    Object.values(BASES).forEach(b => attrib.removeAttribution(b.credit)); attrib.addAttribution(BASES[mode].credit);
    const token = ++baseSwitching;
    if (!animate || !prev) { incPane.style.opacity = 1; if (!map.hasLayer(inc)) inc.addTo(map); if (map.hasLayer(out)) map.removeLayer(out); outPane.style.opacity = 0; }
    else {
      incPane.style.opacity = 0; if (!map.hasLayer(inc)) inc.addTo(map);
      let fired = false;
      const go = () => { if (fired || token !== baseSwitching) return; fired = true; requestAnimationFrame(() => { incPane.style.opacity = 1; }); setTimeout(() => { if (token !== baseSwitching) return; if (map.hasLayer(out)) map.removeLayer(out); outPane.style.opacity = 0; }, 800); };
      inc.once("load", go); setTimeout(go, 1500);
    }
    if (animate) render();
  }
  function zOf(st, sel) { return st === "cur" ? 1000 : sel ? 900 : st === "ghost" ? 0 : 100; }
  function upsertPin(id, item, n, st, i) {
    const sel = local.mapSel === id;
    const sig = [n, st, sel, (waitInfo(item) || {}).text || ""].join("|");
    const ghost = st === "ghost";
    const icon = () => L.divIcon({ className: "pinwrap" + (sel ? " sel" : "") + (ghost ? " ghost" : ""), html: pinHtml(item, n, st, i), iconSize: [46, 52], iconAnchor: [23, 50] });
    const p = pins[id];
    if (!p) {
      const m = L.marker(D.GEO[id], { icon: icon(), zIndexOffset: zOf(st, sel), keyboard: false });
      m.on("click", e => { L.DomEvent.stop(e); A.mapSel(id); });
      m.addTo(pinLayer); pins[id] = { m, sig };
    } else if (p.sig !== sig) { p.m.setIcon(icon()); p.m.setZIndexOffset(zOf(st, sel)); p.sig = sig; }
  }
  function startLocate(fly) {
    // The map opens on the whole park. It only moves to you when you press the location button.
    if (fly) locFly = true;
    if (!map || !navigator.geolocation) { mapMsg = "Location is not available on this phone."; render(); return; }
    if (SYNC_ON && !local.me) mapMsg = "Pick your name below so the group can see your spot.";
    if (locOn) { if (myPos) { locFly = false; map.flyTo([myPos.lat, myPos.lon], Math.max(map.getZoom(), 17), { duration: .6 }); } render(); return; } locOn = true; // already on: the button recentres on you
    map.on("locationfound", e => {
      myPos = { lat: e.latlng.lat, lon: e.latlng.lng, acc: e.accuracy };
      meLayer.clearLayers();
      L.circle(e.latlng, { radius: Math.min(e.accuracy, 60), color: "#5aa9ff", weight: 1, opacity: .35, fillOpacity: .08, interactive: false }).addTo(meLayer);
      if (heading == null && e.heading != null && !isNaN(e.heading) && e.speed > 0.7) setHeading(e.heading, true); // walking: GPS direction until the compass is on
      L.marker(e.latlng, { icon: L.divIcon({ className: "me" + (heading != null ? " hd" : ""), html: `<b style="transform:rotate(${shown || 0}deg)"><img src="assets/map/heading.svg" alt=""></b><i></i>`, iconSize: [18, 18], iconAnchor: [9, 9] }), interactive: false, zIndexOffset: 1200 }).addTo(meLayer);
      if (!locFirst || locFly) { locFirst = true; if (local.me || !SYNC_ON) mapMsg = ""; if (locFly) { locFly = false; map.flyTo(e.latlng, Math.max(map.getZoom(), 17), { duration: .8 }); } render(); }
      pushPos();
    });
    map.on("locationerror", () => { mapMsg = "Location is blocked. Allow it for this site in your phone settings."; locOn = false; render(); });
    map.locate({ watch: true, enableHighAccuracy: true, setView: false, maximumAge: 5000 });
    const b = $("#locbtn"); if (b) b.classList.add("on");
  }
  // Which way you are facing: the phone compass. iPhones ask permission, which needs a tap, so it starts from the location button.
  function setHeading(h, fromGps) {
    if (h == null || isNaN(h)) return;
    if (fromGps && compassOn) return;
    h = (h % 360 + 360) % 360;
    // Turn the short way round (350 to 10 is +20, not -340) so the cone never spins.
    shown = shown == null ? h : shown + ((h - shown % 360 + 540) % 360 - 180);
    heading = h;
    document.querySelectorAll(".leaflet-marker-icon.me").forEach(el => { el.classList.add("hd"); const b = el.querySelector("b"); if (b) b.style.transform = `rotate(${shown}deg)`; });
  }
  function onOrient(e) {
    let h = e.webkitCompassHeading;
    if (h == null && e.absolute && e.alpha != null) h = 360 - e.alpha;
    if (h == null || h < 0) return;
    const turn = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    setHeading(h + turn);
    if (!compassOn) { compassOn = true; compassMsg = ""; if (map && local.tab === "map") render(); }
  }
  // iPhones only send compass readings after the person taps and allows motion access.
  function startCompass() {
    if (compassOn) return;
    if (!window.DeviceOrientationEvent) { compassMsg = "This phone does not share its compass with web pages."; render(); return; }
    if (!compassListening) { compassListening = true; window.addEventListener("deviceorientationabsolute", onOrient); window.addEventListener("deviceorientation", onOrient); }
    const wait = () => setTimeout(() => { if (!compassOn) { compassMsg = "No compass reading yet. Move the phone in a figure eight, then tap the location button again."; render(); } }, 3000);
    if (typeof DeviceOrientationEvent.requestPermission === "function") {
      DeviceOrientationEvent.requestPermission().then(st => {
        if (st === "granted") wait();
        else { compassMsg = "Direction is blocked. Close Safari completely, open this page again, tap the location button, and choose Allow."; render(); }
      }).catch(() => { compassMsg = "Tap the location button again and choose Allow."; render(); });
    } else wait();
  }
  function focusPin(id) {
    if (!map || !D.GEO[id]) return;
    map.invalidateSize();
    const z = Math.max(map.getZoom(), 17.5); const pt = map.project(D.GEO[id], z).add([0, 120]);
    map.flyTo(map.unproject(pt, z), z, { duration: .7 });
  }
  function relocate() {
    // iPhones pause the page when it is locked or in the background, which stops the location watch. Restart it and post a fresh fix.
    if (!map || !locOn) return;
    try { map.stopLocate(); } catch (e) { }
    lastPosPush = 0;
    map.locate({ watch: true, enableHighAccuracy: true, setView: false, maximumAge: 0 });
  }
  async function pushPos() {
    if (!SYNC_ON || !myPos || !local.me || Date.now() - lastPosPush < 10000) return;
    lastPosPush = Date.now();
    try {
      await fetch(`${SB.url}/rest/v1/disney_pos`, { method: "POST", headers: { ...hdr(), "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify([{ slug: SB.slug, person: local.me, lat: myPos.lat, lon: myPos.lon, acc: myPos.acc, updated_at: new Date().toISOString() }]) });
    } catch (e) { }
  }
  async function pullPos() {
    if (!SYNC_ON) return;
    try {
      const r = await fetch(`${SB.url}/rest/v1/disney_pos?slug=eq.${SLUGQ}&select=person,lat,lon,acc,updated_at`, { headers: hdr() });
      if (!r.ok) return;
      const rows = await r.json(); famPos = {};
      rows.forEach(x => { famPos[x.person] = x; });
      if (map && local.tab === "map") drawFamily();
    } catch (e) { }
  }
  function drawFamily() {
    famLayer.clearLayers();
    const cutoff = Date.now() - 3 * 60 * 60 * 1000; // keep the last known spot for 3 hours
    Object.keys(famPos).forEach(p => {
      const x = famPos[p]; if (!D.PEOPLE[p] || p === local.me || new Date(x.updated_at).getTime() < cutoff) return;
      const ageMin = Math.round((Date.now() - new Date(x.updated_at).getTime()) / 60000);
      const stale = ageMin >= 10;
      const label = ageMin >= 1 ? `${esc(D.PEOPLE[p].name)}, updated ${ageMin} min ago` : `${esc(D.PEOPLE[p].name)}, just now`;
      const m = L.marker([x.lat, x.lon], { icon: L.divIcon({ className: "fam" + (stale ? " stale" : ""), html: `${avatar(p, 38)}<small>${label}</small>`, iconSize: [38, 38], iconAnchor: [19, 19] }), interactive: false, zIndexOffset: 1100 });
      m.addTo(famLayer);
    });
  }
  function sheetRow(R, row, item, curId) {
    const land = D.LANDS[item.land];
    return `<div class="sh"><button class="x" onclick="A.mapSel(null)" aria-label="Close">×</button>
      ${artTile(item, "thumb", 24)}
      <div><p class="when">${row.done ? "Done" : row.id === curId ? "Now" : fmt(row.start)}${row.walk ? ` · ${row.walk} min walk` : ""}</p><h3>${esc(item.title)}</h3><p class="sub"><span>${kindText(item)}${esc(placeName(item))} · ${row.dur} min</span>${tags(row, item)}</p></div></div>
      ${waitNote(row, item)}${waitCredit(waitChip(row, item))}
      <p class="note">${esc(item.note || "")}</p>
      ${whoChips(item, !row.done)}
      ${actions(row, item)}`;
  }
  function sheetGhost(R, item) {
    const land = D.LANDS[item.land];
    const gated = noOneTall(item);
    const rows = R.rows.filter(r => !r.done && !ITEMS[r.id].lock && r.id !== item.id), opt = r => `<option value="${aid(r.id)}">${fmt(r.start)} · ${esc(ITEMS[r.id].title)}</option>`;
    const same = rows.filter(r => !crossPark(r.id, item.id)), other = rows.filter(r => crossPark(r.id, item.id));
    const opts = same.map(opt).join("") + (other.length ? `<optgroup label="In ${esc(parkShort(other[0].id))}">${other.map(opt).join("")}</optgroup>` : "");
    return `<div class="sh"><button class="x" onclick="A.mapSel(null)" aria-label="Close">×</button>
      ${artTile(item, "thumb")}
      <div><p class="when">Not in the plan</p><h3>${esc(item.title)}</h3><p class="sub"><span>${kindText(item)}${esc(land.name)} · ${item.dur} min</span>${waitChip(null, item)}${item.minInches ? `<span class="tag">${item.minInches}"+</span>` : ""}</p></div></div>
      ${waitCredit(waitChip(null, item))}
      <p class="note">${esc(item.note || "")}${gated ? " Nobody in the group is tall enough for this one." : ""}</p>
      <div class="actions"><button class="btn primary" onclick="A.add('${aid(item.id)}')" ${gated ? "disabled" : ""}>Add to the day</button>
      <select class="swap" ${gated ? "disabled" : ""} onchange="if(this.value)A.swap(this.value,'${aid(item.id)}')"><option value="">Swap it in for…</option>${opts}</select></div>`;
  }
  const mapDefault = { rides: true, dining: false, snacks: false, shows: false, restrooms: true, care: true, calvin: false, favorites: false };
  function mapOn(key) {
    if (local.services === false && (key === "restrooms" || key === "care") && !(local.mapOn && typeof local.mapOn[key] === "boolean")) return false;
    if (local.mapOn && typeof local.mapOn[key] === "boolean") return local.mapOn[key];
    return !!mapDefault[key];
  }
  function foodRecord(id) { return (D.FOOD || []).find(f => f.id === id) || null; }
  function foodPin(id) {
    const f = foodRecord(id);
    if (!f) return false;
    const meal = (f.kinds || []).includes("food");
    const snack = (f.kinds || []).includes("snack") || (f.items || []).some(it => it.snack);
    const calvin = (f.items || []).some(it => window.DDK.safeForCalvin(it));
    const fav = !!(state.saved && state.saved[id]) || (f.items || []).some(it => itemOn(itemKey(f.id, it.name)));
    if (mapOn("calvin") && !calvin) return false;
    if (mapOn("favorites") && fav) return true;
    if (mapOn("dining") && meal) return true;
    if (mapOn("snacks") && snack) return true;
    return false;
  }
  function ghostOk(b) {
    if (!D.GEO[b.id] || b.lock || b.id === "nap" || b.kind === "task" || b.kind === "travel") return false;
    if (b.kind === "food") return foodPin(b.id);
    if (b.kind === "ride") return mapOn("rides");
    if (b.kind === "show" || b.kind === "meet") return mapOn("shows");
    return false;
  }
  function pathMeters(path) {
    let meters = 0;
    for (let i = 1; i < path.length; i++) {
      const p = path[i - 1], q = path[i];
      const x = (q[1] - p[1]) * Math.cos(p[0] * Math.PI / 180) * 111320;
      const y = (q[0] - p[0]) * 110540;
      meters += Math.hypot(x, y);
    }
    return meters;
  }
  let walkPace = 0;
  function metersPerMin() {
    if (walkPace) return walkPace;
    if (!graph() || !D.LAND_GEO || !D.LAND_GEO.ms || !D.LAND_GEO.hub || !D.WALK.ms || !(D.WALK.ms.hub > 0)) return 0;
    const sa = snap(D.LAND_GEO.ms), sb = snap(D.LAND_GEO.hub);
    if (sa < 0 || sb < 0) return 0;
    const path = sa === sb ? [G.n[sa]] : dijkstra(sa, sb);
    if (!path) return 0;
    walkPace = pathMeters(path) / D.WALK.ms.hub;
    return walkPace;
  }
  function walkFrom(ll, dest) {
    if (!graph() || !ll || !dest) return null;
    const s = snap(ll), d = snap(dest);
    if (s < 0 || d < 0) return null;
    const pace = metersPerMin();
    if (!(pace > 0)) return null;
    const path = s === d ? [G.n[s]] : dijkstra(s, d);
    if (!path) return null;
    return Math.max(1, Math.round(pathMeters(path) / pace));
  }
  function nearRows() {
    if (!myPos) return null;
    const here = [myPos.lat, myPos.lon];
    const rows = [];
    D.PLAN.concat(D.BONUS).forEach(b => {
      if (!D.GEO[b.id] || b.lock) return;
      if (b.kind !== "ride" && b.kind !== "show" && b.kind !== "meet" && b.kind !== "food") return;
      const mins = walkFrom(here, D.GEO[b.id]);
      if (mins == null) return;
      rows.push({ id: b.id, title: b.title, kind: b.kind, mins, geo: D.GEO[b.id] });
    });
    const rank = { ride: 0, food: 1, show: 2, meet: 3 };
    const pick = list => {
      const by = new Map();
      list.forEach(r => {
        const key = r.kind === "food" ? "f:" + r.id : r.geo[0].toFixed(4) + "," + r.geo[1].toFixed(4);
        const cur = by.get(key);
        if (!cur || rank[r.kind] < rank[cur.kind]) by.set(key, r);
      });
      return [...by.values()].sort((a, b) => a.mins - b.mins || a.title.localeCompare(b.title));
    };
    return { dining: pick(rows.filter(r => r.kind === "food")).slice(0, 4), attractions: pick(rows.filter(r => r.kind !== "food")).slice(0, 4) };
  }
  function mapFilterHtml() {
    const chips = [["rides", "Rides"], ["dining", "Dining"], ["snacks", "Snacks"], ["shows", "Shows and characters"], ["restrooms", "Restrooms"], ["care", "Baby care and first aid"], ["calvin", "Safe for Calvin"], ["favorites", "Favorites"]];
    const near = nearRows();
    const block = (label, rows) => rows && rows.length ? `<p class="hint">${label}</p><div class="nearlist">${rows.map(r => `<button type="button" class="pool" onclick="A.nearGo('${aid(r.id)}')"><span>${esc(r.title)}</span><b>${r.mins} min</b></button>`).join("")}</div>` : "";
    const list = !myPos
      ? `<p class="hint">Tap Use my location. The list sorts dining and attractions by walking minutes on the park paths.</p>`
      : (!near.dining.length && !near.attractions.length)
        ? `<p class="hint">Walking minutes show once this phone is on a park path. The spot has to be near a walkway the map already uses.</p>`
        : block("Dining", near.dining) + block("Attractions", near.attractions);
    return `<button class="ebg" type="button" onclick="A.mapFilters(false)" aria-label="Close filters"></button>
      <div class="esheet" role="dialog" aria-label="Map filters">
        <div class="ehead"><h2>Map</h2><button class="x" type="button" onclick="A.mapFilters(false)" aria-label="Close">×</button></div>
        <div class="chips">${chips.map(([k, label]) => `<button type="button" class="chip ${mapOn(k) ? "on" : ""}" aria-pressed="${mapOn(k) ? "true" : "false"}" onclick="A.mapCat('${k}')"><span class="pill"><span>${esc(label)}</span></span></button>`).join("")}</div>
        <p class="eyebrow">Near me</p>
        ${list}
        <div class="actions"><button class="btn" type="button" onclick="A.locate()">Use my location</button></div>
      </div>`;
  }
  function renderMap(R) {
    if (!map) {
      map = L.map("map", { zoomControl: false, attributionControl: false, maxZoom: 20, minZoom: 14, zoomSnap: .25, wheelPxPerZoomLevel: 90 });
      map.createPane("park"); map.createPane("street");
      parkLayer = L.tileLayer(BASES.park.url, BASES.park.opts); streetLayer = L.tileLayer(BASES.street.url, BASES.street.opts);
      // If Disney's tiles never load (blocked, moved, offline), switch to the free street map and say so.
      parkLayer.on("tileload", () => { parkOk++; }); 
      parkLayer.on("tileerror", () => { parkErr++; if (baseMode === "park" && parkOk === 0 && parkErr >= 4) { mapMsg = "Disney's park map is not available right now, so this is the free street map."; setBase("street", true); } });
      attrib = L.control.attribution({ position: "topleft", prefix: false }).addTo(map);
      routeLayer = L.layerGroup().addTo(map); labelLayer = L.layerGroup().addTo(map); pinLayer = L.layerGroup().addTo(map); famLayer = L.layerGroup().addTo(map); meLayer = L.layerGroup().addTo(map); svcLayer = L.layerGroup().addTo(map);
      const zl = () => map.getContainer().classList.toggle("zl", map.getZoom() >= 17.4);
      map.on("zoomend", zl); zl();
      setBase(BASES[local.base] ? local.base : "park", false);
      Object.keys(D.LAND_GEO).forEach(k => L.marker(D.LAND_GEO[k], { icon: L.divIcon({ className: "landlbl", html: `<span>${esc(D.LANDS[k].name)}</span>`, iconSize: [0, 0] }), interactive: false, keyboard: false, zIndexOffset: -2000 }).addTo(labelLayer));
      map.on("click", () => { if (local.mapSel) A.mapSel(null); });
      const B = L.latLngBounds(Object.values(D.GEO));
      map.setView(B.getCenter(), 14);
      if (focusId) { const id = focusId; setTimeout(() => focusPin(id), 120); }
      else setTimeout(() => map.flyToBounds(B.pad(.06), { duration: 2.2, easeLinearity: .2 }), 400);
      if (local.me && !locOn) setTimeout(() => startLocate(false), 2500);
    }
    setTimeout(() => map.invalidateSize(), 0);
    const rows = R.rows.filter(r => D.GEO[r.id]);
    const pending = R.rows.filter(r => !r.done); const curId = pending[0] && pending[0].id;
    const seen = {};
    rows.forEach((r, i) => { upsertPin(r.id, ITEMS[r.id], i + 1, r.done ? "done" : r.id === curId ? "cur" : "todo", i); seen[r.id] = 1; });
    D.BONUS.concat(D.PLAN).filter(b => ghostOk(b) && !seen[b.id]).forEach((b, i) => { upsertPin(b.id, ITEMS[b.id], null, "ghost", rows.length + i); seen[b.id] = 1; });
    if (local.mapSel && !seen[local.mapSel] && ITEMS[local.mapSel] && D.GEO[local.mapSel]) { upsertPin(local.mapSel, ITEMS[local.mapSel], null, "ghost", rows.length); seen[local.mapSel] = 1; }
    Object.keys(pins).forEach(id => { if (!seen[id]) { pinLayer.removeLayer(pins[id].m); delete pins[id]; } });
    routeLayer.clearLayers();
    const park = true; // both map styles are light, so the route uses the blue and white look
    const C = { done: "#8a879f", caseC: "#ffffff", line: "#0a66d6", far: "#4f86d8" };
    const walkRows = rows.filter(r => !(ITEMS[r.id].kind === "task" && /^ll\d/.test(r.id)));
    const legs = []; for (let i = 1; i < walkRows.length; i++) legs.push({ a: walkRows[i - 1], b: walkRows[i] });
    // The moving dots always lead to the first stop not marked Done. They move on only when that stop is tapped Done.
    const firstTodo = legs.findIndex(l => !l.b.done);
    const flowIdx = Math.max(0, firstTodo);
    legs.forEach((l, i) => {
      const pts = legPath(l.a.id, l.b.id); const k = Math.max(0, i - flowIdx);
      if (l.b.done) L.polyline(pts, { color: C.done, weight: 2.5, opacity: park ? .55 : .45, dashArray: "1 8", lineCap: "round", interactive: false }).addTo(routeLayer);
      else if (k <= 2) {
        L.polyline(pts, { color: C.caseC, weight: 9, opacity: park ? .85 : .35, lineCap: "round", lineJoin: "round", className: "routecase", interactive: false }).addTo(routeLayer);
        const flow = i === flowIdx;
        L.polyline(pts, { color: C.line, weight: 3.5, opacity: 1, dashArray: flow ? "2 9" : null, lineCap: "round", lineJoin: "round", className: flow ? "routeflow" : "", interactive: false }).addTo(routeLayer);
        if (!flow) L.polyline(pts, { color: "#ffffff", weight: 1, opacity: .35, lineCap: "round", lineJoin: "round", interactive: false }).addTo(routeLayer);
      } else L.polyline(pts, { color: C.far, weight: 2, opacity: park ? .45 : .5, lineCap: "round", lineJoin: "round", interactive: false }).addTo(routeLayer);
    });
    drawFamily();
    drawServices();
    const placeHit = local.mapSel && (D.PLACES || []).find(p => p.id === local.mapSel);
    const sel = local.mapSel && D.GEO[local.mapSel] && (ITEMS[local.mapSel] || placeHit) ? local.mapSel : null;
    const row = sel && R.rows.find(r => r.id === sel);
    const walk = R.rows.reduce((a, r) => a + (r.walk || 0), 0);
    const sh = $("#sheet"); sh.classList.toggle("open", !!sel);
    const who = !SYNC_ON ? "" : `<select class="meSel" onchange="A.me(this.value)"><option value="">Which phone is this?</option>${D.ADULTS.map(p => `<option value="${esc(p)}" ${local.me === p ? "selected" : ""}>${esc(D.PEOPLE[p].name)}</option>`).join("")}</select>`;
    sh.innerHTML = !sel ? `<div class="strip"><span><b>${rows.length}</b> stops</span><span><b>${walk}</b> min walking</span><span>Tap a pin</span></div>
        ${SYNC_ON ? `<div class="mehost">${local.me && D.PEOPLE[local.me] ? `<span>Sharing as <b>${esc(D.PEOPLE[local.me].name)}</b></span>` : `<span>Share your spot with the group</span>`}${who}</div>` : ""}
        ${mapMsg ? `<p class="hint">${esc(mapMsg)}</p>` : ""}
        ${compassMsg ? `<p class="hint">${esc(compassMsg)}</p>` : ""}`
      : placeHit ? serviceSheet(placeHit)
      : row ? sheetRow(R, row, ITEMS[sel], curId) : sheetGhost(R, ITEMS[sel]);
    const note = document.getElementById("mapnote");
    if (note) {
      const near = nearestRest();
      const miss = W.unavailable ? W.unavailable() : "";
      const where = near ? nearestRestText() : "Turn location on for the nearest restroom pin.";
      const due = (isTheDay() || local.nowOverride != null) && (nudgeDue("nudgeRest") || nudgeDue("nudgeSnack")) ? " A restroom or snack reminder is due. Open Now." : "";
      note.textContent = (miss ? miss + ". " : "") + where + due;
    }
  }
  function serviceSheet(p) {
    const kind = p.kind === "restroom" ? "Restroom" : p.kind === "care" ? "Baby care" : "First aid";
    return `<div class="sh"><button class="x" type="button" onclick="A.mapSel(null)" aria-label="Close">×</button><div><p class="when">${kind}</p><h3>${esc(p.title)}</h3></div></div><p class="note">${esc(p.note || "")}</p>${p.link ? `<p class="actions"><a class="btn sm" href="${esc(p.link)}" target="_blank" rel="noopener">Official page</a></p>` : ""}`;
  }
  function drawServices() {
    if (!map || !svcLayer) return;
    const seen = {};
    (D.PLACES || []).forEach(p => {
      const show = p.kind === "restroom" ? mapOn("restrooms") : mapOn("care");
      if (!show || !D.GEO[p.id]) return;
      seen[p.id] = 1;
      if (svcPins[p.id]) return;
      const word = p.kind === "restroom" ? "WC" : p.kind === "care" ? "Baby" : "Aid";
      const m = L.marker(D.GEO[p.id], { icon: L.divIcon({ className: "svc", html: `<b>${word}</b>`, iconSize: [40, 18], iconAnchor: [20, 9] }), zIndexOffset: 40, keyboard: false });
      m.on("click", e => { L.DomEvent.stop(e); A.mapSel(p.id); });
      m.addTo(svcLayer);
      svcPins[p.id] = m;
    });
    Object.keys(svcPins).forEach(id => { if (!seen[id]) { svcLayer.removeLayer(svcPins[id]); delete svcPins[id]; } });
  }

  function homeGuide() {
    let show = false;
    try { show = sessionStorage.getItem("dd-a2hs") === "1" && sessionStorage.getItem("dd-a2hs-hide") !== "1"; } catch (e) { }
    if (!show || (window.DDJoin && window.DDJoin.standalone())) return "";
    return `<div class="notice" id="a2hs"><b>Add to Home Screen now.</b> Tap the Share button, then Add to Home Screen, and open the new icon. Do that from this page before you close Safari. The icon then opens this family's plan.<button type="button" onclick="A.dismissHome()">Got it</button></div>`;
  }

  function render() {
    const R = compute();
    const nowM = now();
    const pending = R.rows.filter(r => !r.done);
    $("#clock").textContent = fmt(nowM);
    const views = { now: renderNow, day: renderDay, eat: renderEat, family: renderFamily, settings: renderSettings, tickets: renderTickets };
    const isMap = local.tab === "map" && HAS_MAP();
    document.body.classList.toggle("maptab", isMap);
    $("#mapwrap").hidden = !isMap;
    if (isMap) renderMap(R);
    else if (local.tab === "map") $("#view").innerHTML = homeGuide() + `<div class="notice">The map could not load. Check your connection and refresh the page. Your plan still works on the other tabs.</div>`;
    else $("#view").innerHTML = homeGuide() + (local.tab === "now" ? "" : nudges(R)) + (views[local.tab] || renderNow)(R);
    const msheet = document.getElementById("mapsheet");
    if (msheet) {
      if (isMap && mapSheet) { msheet.hidden = false; msheet.innerHTML = mapFilterHtml(); }
      else { msheet.hidden = true; msheet.innerHTML = ""; }
    }
    const filt = document.getElementById("mapfilt");
    if (filt) filt.classList.toggle("on", mapSheet || ["dining", "snacks", "shows", "calvin", "favorites"].some(mapOn) || !mapOn("rides") || !mapOn("restrooms") || !mapOn("care"));
    document.querySelectorAll(".tabs button").forEach(b => { const on = b.dataset.tab === local.tab || (local.tab === "tickets" && b.dataset.tab === "family"); b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    const TITLES = { day: "The plan", eat: "Eat", family: "Family", settings: "Settings", tickets: "Tickets" };
    const title = TITLES[local.tab] || (D.GROUP ? D.GROUP + " day" : "Your day");
    const h = $("#heading"); if (h && h.dataset.t !== title) { h.dataset.t = title; h.innerHTML = esc(title) + '<span class="dot">.</span>'; }
    const add = $("#addbtn"); if (add) add.hidden = local.tab !== "day";
    const sb = $("#setbtn"); if (sb) { const on = local.tab === "settings"; sb.classList.toggle("on", on); sb.setAttribute("aria-pressed", on ? "true" : "false"); sb.setAttribute("aria-label", on ? "Close settings" : "Settings"); }
    if (modal && modal.add) renderModal();
    renderSync();
  }

  const start = () => {
    render();
    // Live waits: only on the day of the visit, and only while the switch in Settings is on. Redraw when new numbers arrive, unless someone is typing.
    W.init({ parks: D.PARKS || ["disneyland"], parkOf: parkOfId, enabled: () => liveOn() && isTheDay(), changed: () => { const a = document.activeElement; if (!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) render(); } });
    pull(); pullPos();
    if (SYNC_ON) { setInterval(pull, 5000); setInterval(pullPos, 10000); setInterval(pushPos, 10000); }
    // Skip the minute refresh while someone is typing, so a half-typed answer is not wiped.
    setInterval(() => { const a = document.activeElement; if (document.visibilityState === "visible" && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) render(); }, 60000);
    const wake = () => { if (document.visibilityState === "visible") { pull(); pullPos(); relocate(); render(); } };
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("pageshow", wake);
    window.addEventListener("focus", wake);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
