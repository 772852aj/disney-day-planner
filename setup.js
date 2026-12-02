/*
  First-open setup. Five short screens: park, park hopping and date, who is coming, naps and breaks, must-do rides, special occasion.
  It never edits a code file. The answers become a "profile" saved on the device, and planner.js builds the day from it.
  Reopen it any time from Settings (Redo setup) or by adding ?setup to the address.
*/
window.DDSetup = (function () {
  const K = window.DDK; const T = K.T;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clone = o => JSON.parse(JSON.stringify(o));
  const TOUR = { disneyland: ["ms", "hub", "ff", "fl", "tt", "tl", "al", "nos", "fr", "cc", "ge"], dca: K.PARKS.dca.tour }; // must-do list order, by land
  const other = park => (park === "dca" ? "disneyland" : "dca");
  const KIND_ICON = ["ride", "meet", "show", "meal", "treat", "break", "travel", "task", "food", "coffee"]; // line icons in assets/kinds, so the list never shows emoji
  const dayParks = () => [S.park].concat(S.hop && S.hop.to ? [S.hop.to] : []);
  const mustToday = () => S.mustDo.filter(id => K.CATALOG.some(c => c.id === id && dayParks().includes(K.parkOf(c.land)))); // what will actually be saved
  let S, step = 0, err = "", root, opts, napTouched = false;

  const timeOpts = (from, to, by, cur) => { let h = ""; for (let m = from; m <= to; m += by) h += `<option value="${m}" ${m === cur ? "selected" : ""}>${K.fmtT(m)}</option>`; return h; };
  const todayStr = () => K.parkNow().date; // today at the park, not on the phone
  const heightOf = p => p.kid ? (p.inches || K.estimateInches(p.age)) : 66;
  const setPath = (path, val) => { const parts = path.split("."); let o = S; for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]]; o[parts[parts.length - 1]] = val; };

  /* ---------- screens ---------- */
  const SCREENS = [
    {
      eyebrow: "Step 1 of 5", title: "Where and when<span class=\"dot\">.</span>",
      lead: "A few quick questions build your day plan. It takes about two minutes and everything stays on this device.",
      html: () => `
        <div class="joinbox">
          <p>Already have an invite? Paste the link or the group code. This joins their plan. It does not start a new one.</p>
          <label class="sfield">Invite link or group code
            <input id="joinPaste" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="Paste the link or the group code">
          </label>
          <button type="button" class="btn" id="joinGo">Join my family's plan</button>
          <p class="err" id="joinErr" hidden></p>
        </div>
        <label class="sfield">Park
          <select data-k="park" data-t="str" data-redraw="1">${Object.keys(K.PARKS).map(k => `<option value="${k}" ${S.park === k ? "selected" : ""}>${esc(K.PARKS[k].name)}</option>`).join("")}</select>
          <small>${S.hop.to ? "The park you start in. Your park reservation is for this one." : "Both parks at the Disneyland Resort in Anaheim are built in."}</small>
        </label>
        <label class="tog"><div><span>Park hop to ${esc(K.PARKS[other(S.park)].short)}</span><small>Needs a Park Hopper ticket. The plan walks you across the Esplanade and fills the rest of the day there.</small></div><input type="checkbox" data-hop="1" ${S.hop.to ? "checked" : ""}></label>
        ${S.hop.to ? `<label class="sfield">Switch parks around<select data-k="hop.at" data-t="numOrNull"><option value="" ${S.hop.at == null ? "selected" : ""}>Let the planner choose</option>${timeOpts(T(10, 0), T(19, 0), 30, S.hop.at)}</select><small>The planner picks a time that splits the day fairly between the two parks.</small></label>` : ""}
        <label class="sfield">Date of your visit
          <input type="date" data-k="date" data-t="str" value="${esc(S.date)}" min="${todayStr()}">
        </label>
        <div class="two">
          <label class="sfield">Arrive by<select data-k="arrive" data-t="num">${timeOpts(T(7, 0), T(11, 0), 30, S.arrive)}</select><small>At the parking structure</small></label>
          <label class="sfield">Out of the park by<select data-k="leave" data-t="num">${timeOpts(T(14, 0), T(22, 30), 30, S.leave)}</select><small>The plan trims to fit</small></label>
        </div>
        <label class="tog"><div><span>We bought Lightning Lane Multi Pass</span><small>Adds the booking reminders and shows which rides it covers</small></div><input type="checkbox" data-k="multiPass" data-t="bool" ${S.multiPass ? "checked" : ""}></label>`,
      check: () => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(S.date || "")) return "Pick the date of your visit.";
        if (S.date < todayStr()) return "That date has already passed. Pick today or a later day.";
        if (S.leave - S.arrive < 240) return "Leave at least four hours between arriving and leaving.";
        if (S.hop.to && S.hop.at != null && (S.hop.at < S.arrive + 60 || S.hop.at > S.leave - 60)) return "Pick a time to switch parks at least an hour after you arrive and an hour before you leave.";
      },
    },
    {
      eyebrow: "Step 2 of 5", title: "Who is coming<span class=\"dot\">.</span>",
      lead: "Names and the kids' ages. Heights decide which rides everyone can do, so enter a height if you know it. If you do not, the app estimates it from age.",
      html: () => `
        <label class="sfield">Trip name <small>Optional. It becomes the title, like The Rivera family.</small>
          <input data-k="groupName" data-t="str" value="${esc(S.groupName)}" placeholder="The Rivera family" maxlength="40" autocomplete="off">
        </label>
        ${S.people.map((p, i) => {
          const ini = ((p.name || "").trim().charAt(0) || "?").toUpperCase();
          const col = K.PALETTE[i % K.PALETTE.length];
          const photo = K.cleanPhoto(p.photo);
          return `
          <div class="person-card">
            ${S.people.length > 1 ? `<button class="rm" data-rm="${i}" aria-label="Remove ${esc(p.name || "this person")}">×</button>` : ""}
            <div class="phrow">
              <button type="button" class="avhit" data-photo="${i}" aria-label="${photo ? "Change photo of" : "Add a photo of"} ${esc(p.name || "this person")}">
                <span class="av${photo ? " hasphoto" : ""}" style="--s:52px;background:${col}">${photo ? `<img alt="" src="${esc(photo)}" onerror="this.remove()">` : ""}<b>${esc(ini)}</b></span>
              </button>
              <div class="phtext">
                <label class="sfield">Name<input data-k="people.${i}.name" data-t="str" value="${esc(p.name)}" placeholder="First name" maxlength="20" autocomplete="off"></label>
                ${photo ? `<button type="button" class="btn sm" data-clear-photo="${i}">Remove photo</button>` : `<p>Tap the circle to add a photo.</p>`}
              </div>
            </div>
            <div class="seg2" role="group" aria-label="Adult or child"><button data-kid="${i}:0" class="${p.kid ? "" : "on"}">Adult</button><button data-kid="${i}:1" class="${p.kid ? "on" : ""}">Child</button></div>
            ${p.kid ? `<div class="two">
              <label class="sfield">Age<select data-k="people.${i}.age" data-t="num" data-redraw="1">${Array.from({ length: 18 }, (_, a) => `<option value="${a}" ${p.age === a ? "selected" : ""}>${a === 0 ? "Under 1" : a}</option>`).join("")}</select></label>
              <label class="sfield">Height<select data-k="people.${i}.inches" data-t="numOrNull" data-redraw="1"><option value="">Estimate it</option>${Array.from({ length: 39 }, (_, h) => 28 + h).map(h => `<option value="${h}" ${p.inches === h ? "selected" : ""}>${h} in</option>`).join("")}</select></label>
            </div>
            ${!p.inches && p.age != null ? `<p class="small">Estimated at about ${K.estimateInches(p.age)} in. Measure before you go if a ride limit matters.</p>` : ""}` : ""}
            <label class="sfield">Birthday <small>Optional</small><input type="date" data-k="people.${i}.birthday" data-t="str" value="${esc(p.birthday || "")}"></label>
            <div class="algrow" role="group" aria-label="Allergies">
              <label class="alg"><input type="checkbox" data-alg="${i}:egg" ${(p.allergies || []).includes("egg") ? "checked" : ""}> Egg</label>
              <label class="alg"><input type="checkbox" data-alg="${i}:dairy" ${(p.allergies || []).includes("dairy") ? "checked" : ""}> Dairy</label>
            </div>
            <p class="small">Allergies are optional. The food list uses them, and you still confirm every order at the counter.</p>
          </div>`;
        }).join("")}
        <button class="btn" data-add="1">+ Add another person</button>`,
      check: () => {
        S.people.forEach(p => { p.name = (p.name || "").trim(); });
        if (S.people.some(p => !p.name)) return "Give everyone a name, or remove the empty row.";
        if (!S.people.some(p => !p.kid)) return "At least one adult needs to be in the group.";
        if (S.people.some(p => p.kid && p.age == null)) return "Choose an age for each child.";
        if (S.people.length > 10) return "The planner handles up to 10 people.";
      },
    },
    {
      eyebrow: "Step 3 of 5", title: "Naps, breaks and meals<span class=\"dot\">.</span>",
      lead: "The plan puts these in first and builds the rides around them.",
      html: () => `
        <label class="tog"><div><span>Someone needs a nap or quiet break</span><small>A rest stop in the middle of the day, trimmed automatically if a show needs the time</small></div><input type="checkbox" data-k="nap.on" data-t="bool" data-redraw="1" ${S.nap.on ? "checked" : ""}></label>
        ${S.nap.on ? `<div class="two">
          <label class="sfield">Earliest start<select data-k="nap.start" data-t="num">${timeOpts(T(11, 0), T(15, 0), 30, S.nap.start)}</select></label>
          <label class="sfield">How long<select data-k="nap.length" data-t="num">${[30, 45, 60, 90].map(m => `<option value="${m}" ${S.nap.length === m ? "selected" : ""}>${m} minutes</option>`).join("")}</select></label>
        </div>` : ""}
        <div class="two">
          <label class="sfield">Lunch around<select data-k="lunch" data-t="num">${timeOpts(T(11, 0), T(13, 30), 30, S.lunch)}</select></label>
          <label class="sfield">Dinner around<select data-k="dinner" data-t="num">${timeOpts(T(16, 30), T(19, 0), 30, S.dinner)}</select></label>
        </div>
        ${bookFields()}`,
      check: () => {
        if (S.dinner - S.lunch < 240) return "Leave at least four hours between lunch and dinner.";
        const b = S.bookings && S.bookings[0];
        if (b && b.title && typeof b.at !== "number") return "Enter the time for the reservation.";
      },
    },
    {
      eyebrow: "Step 4 of 5", title: "Your must-do rides<span class=\"dot\">.</span>",
      lead: "Tap anything you do not want to miss. The plan puts these in first and fills the rest of the day around them. Skip this and the planner picks a good mix.",
      html: () => {
        const names = S.people.map(p => ({ n: p.name, h: heightOf(p), est: !!p.kid && !p.inches }));
        const KO = { ride: 0, meet: 1, show: 2, meal: 3, treat: 4 };
        const items = K.CATALOG.filter(c => c.kind !== "break" && dayParks().includes(K.parkOf(c.land))).sort((a, b) => (KO[a.kind] ?? 5) - (KO[b.kind] ?? 5));
        const hopping = dayParks().length > 1;
        const lands = [].concat(...dayParks().map(pk => TOUR[pk])).filter(l => items.some(i => i.land === l));
        const sel = new Set(S.mustDo.filter(id => items.some(i => i.id === id)));
        return `<p class="grp" style="margin-top:0">${sel.size} chosen</p>` + lands.map((l, n) => `
          ${hopping && (n === 0 || K.parkOf(lands[n - 1]) !== K.parkOf(l)) ? `<p class="grp park">${esc(K.PARKS[K.parkOf(l)].name)}</p>` : ""}
          <p class="grp">${esc(K.LANDS[l].name)}</p>
          ${items.filter(i => i.land === l).map(i => {
            const short = i.minInches ? names.filter(x => x.h < i.minInches) : [];
            const close = i.minInches ? names.filter(x => x.est && Math.abs(x.h - i.minInches) <= 2) : []; // an age-based guess this near the limit is not safe to trust
            const note = i.minInches ? (short.length === names.length ? `<span class="warn">${i.minInches} in, nobody is tall enough</span>` : short.length ? `${i.minInches} in. ${esc(short.map(x => x.n).join(", "))} too short, use Rider Switch` : close.length ? `${i.minInches} in. Measure ${esc(close.map(x => x.n).join(", "))} first, the height is a guess` : `${i.minInches} in, everyone clears it`) : (i.kind === "ride" ? "Any height" : i.kind === "meet" ? "Character meet" : "Show");
            return `<button class="pick ${sel.has(i.id) ? "on" : ""}" data-pick="${i.id}" ${i.minInches && short.length === names.length ? "disabled style=opacity:.4" : ""}>
              <span class="thumb art" style="--c:${K.LANDS[i.land].color}"><img class="kico" src="assets/kinds/${KIND_ICON.includes(i.kind) ? i.kind : "ride"}.svg" alt="" width="22" height="22"></span>
              <span><b>${esc(i.title)}</b><small>${note}</small></span><span class="mark">✓</span></button>`;
          }).join("")}`).join("");
      },
      check: () => {},
    },
    {
      eyebrow: "Step 5 of 5", title: "Celebrating anything<span class=\"dot\">.</span>",
      lead: () => `Birthdays, anniversaries and first visits add a free ${S.park === "dca" ? "Chamber of Commerce" : "City Hall"} button and a treat stop to the day.`,
      html: () => `
        <div class="chips" role="group" aria-label="Occasion">${[["none", "Nothing special"], ["birthday", "Birthday"], ["anniversary", "Anniversary"], ["first", "First visit"], ["other", "Something else"]].map(([v, l]) => `<button data-occ="${v}" class="${S.occasion.type === v ? "on" : ""}">${l}</button>`).join("")}</div>
        ${S.occasion.type === "birthday" ? `<p class="grp">Whose birthday?</p><div class="chips" role="group" aria-label="Whose birthday?"><button type="button" data-bday="all" class="${!(S.occasion.forIds || []).length ? "on" : ""}">Not sure</button>${S.people.map(p => `<button type="button" data-bday="${p.id}" class="${(S.occasion.forIds || []).includes(p.id) ? "on" : ""}">${esc(p.name || "Someone")}</button>`).join("")}</div><p class="small">Tap everyone who is celebrating. The intro gives each of them fireworks.</p>` : ""}
        ${S.occasion.type === "other" ? `<label class="sfield">What are you celebrating?<input data-k="occasion.label" data-t="str" value="${esc(S.occasion.label)}" placeholder="Graduation, retirement, a big win" maxlength="40" autocomplete="off"></label>` : ""}
        <div class="recap">${recap()}</div>`,
      check: () => {},
    },
  ];

  const hhmm = mins => { if (typeof mins !== "number" || !isFinite(mins)) return ""; const h = Math.floor(mins / 60), m = mins % 60; return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0"); };
  function bookFields() {
    const places = (K.FOOD || []).filter(f => dayParks().includes(f.park));
    const cur = (S.bookings && S.bookings[0]) || {};
    return `<label class="sfield">A dining reservation
        <select data-book="place"><option value="" ${cur.placeId ? "" : "selected"}>None</option>${places.map(f => `<option value="${esc(f.id)}" ${cur.placeId === f.id ? "selected" : ""}>${esc(f.place)}</option>`).join("")}</select>
        <small>Optional. It stays locked on the day at the time you enter. A character meal may not match the regular menu.</small>
      </label>
      ${cur.placeId ? `<label class="sfield">Reservation time<input type="time" data-book="at" value="${hhmm(cur.at)}"></label>` : ""}`;
  }
  function recap() {
    const d = S.date ? new Date(S.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : "your day";
    const kids = S.people.filter(p => p.kid).length, ad = S.people.length - kids;
    const where = S.hop.to ? `${K.PARKS[S.park].short}, then ${K.PARKS[S.hop.to].short}` : K.PARKS[S.park].name;
    const when = S.hop.to ? `<br>Switch parks ${S.hop.at == null ? "when the planner chooses" : "around " + K.fmtT(S.hop.at)}` : "";
    const b = S.bookings && S.bookings[0] && S.bookings[0].title && typeof S.bookings[0].at === "number" ? `<br>Reservation: ${esc(S.bookings[0].title)} at ${esc(K.fmtT(S.bookings[0].at))}` : "";
    return `<b>${esc(where)}</b>, ${esc(d)}${when}<br>${ad} adult${ad === 1 ? "" : "s"}${kids ? ` and ${kids} child${kids === 1 ? "" : "ren"}` : ""}<br>In the gate about <b>${K.fmtT(S.arrive + 30)}</b>, out by <b>${K.fmtT(S.leave)}</b><br>${S.nap.on ? `Break around ${K.fmtT(S.nap.start)}` : "No nap or break"}, lunch ${K.fmtT(S.lunch)}, dinner ${K.fmtT(S.dinner)}${b}<br>${mustToday().length} must-do ${mustToday().length === 1 ? "stop" : "stops"}${S.multiPass ? ", Lightning Lane Multi Pass" : ""}`;
  }

  /* ---------- rendering ---------- */
  function render() {
    const sc = SCREENS[step]; const last = step === SCREENS.length - 1;
    root.innerHTML = `
      <div class="dots">${SCREENS.map((_, i) => `<i class="${i <= step ? "on" : ""}"></i>`).join("")}</div>
      <p class="eyebrow">${sc.eyebrow}</p><h1>${sc.title}</h1><p class="lead">${typeof sc.lead === "function" ? sc.lead() : sc.lead}</p>
      <div class="body">${sc.html()}${err ? `<p class="err" role="alert">${esc(err)}</p>` : ""}</div>
      <div class="nav">
        ${step > 0 ? `<button class="btn" data-nav="back">Back</button>` : (opts.onCancel ? `<button class="btn" data-nav="cancel">Keep my plan</button>` : "")}
        <button class="btn primary" data-nav="${last ? "finish" : "next"}">${last ? "Build my day" : "Next"}</button>
      </div>`;
    window.scrollTo(0, 0);
    root.scrollTop = 0;
    wire();
  }
  function rerenderKeepScroll() { const y = root.scrollTop; const a = document.activeElement; const key = a && a.getAttribute && a.getAttribute("data-k"); render(); root.scrollTop = y; if (key) { const el = root.querySelector(`[data-k="${key}"]`); if (el && el.tagName !== "SELECT") el.focus(); } }

  function wire() {
    const joinBtn = document.getElementById("joinGo");
    if (joinBtn) joinBtn.addEventListener("click", () => {
      const input = document.getElementById("joinPaste");
      const res = window.DDJoin && window.DDJoin.go(input ? input.value : "");
      const errEl = document.getElementById("joinErr");
      if (res && res.error && errEl) { errEl.hidden = false; errEl.textContent = res.error; }
    });
    root.querySelectorAll("[data-k]").forEach(el => {
      const ev = el.tagName === "INPUT" && el.type === "text" ? "input" : "change";
      el.addEventListener(ev, () => {
        const t = el.getAttribute("data-t"); const path = el.getAttribute("data-k");
        let v = el.type === "checkbox" ? el.checked : el.value;
        if (t === "num") v = +v; else if (t === "numOrNull") v = v === "" ? null : +v;
        setPath(path, v); err = "";
        if (path === "park" && S.hop.to) S.hop.to = other(S.park); // hopping stays on, to the other park
        if (path === "nap.on") napTouched = true;
        if (el.getAttribute("data-redraw")) rerenderKeepScroll();
      });
      if (el.type === "date") el.addEventListener("input", () => { setPath(el.getAttribute("data-k"), el.value); });
    });
    root.querySelectorAll("[data-kid]").forEach(b => b.addEventListener("click", () => {
      const [i, k] = b.getAttribute("data-kid").split(":").map(Number); const p = S.people[i];
      p.kid = !!k; if (p.kid && p.age == null) p.age = 6; if (!p.kid) { p.inches = null; } rerenderKeepScroll();
    }));
    root.querySelectorAll("[data-rm]").forEach(b => b.addEventListener("click", () => { S.people.splice(+b.getAttribute("data-rm"), 1); rerenderKeepScroll(); }));
    const add = root.querySelector("[data-add]");
    if (add) add.addEventListener("click", () => { const n = S.people.reduce((m, p) => Math.max(m, +String(p.id).replace(/\D/g, "") || 0), 0) + 1; S.people.push({ id: "p" + n, name: "", kid: false, age: null, inches: null, allergies: [] }); rerenderKeepScroll(); });
    root.querySelectorAll("[data-alg]").forEach(el => el.addEventListener("change", () => {
      const parts = el.getAttribute("data-alg").split(":"); const p = S.people[+parts[0]]; if (!p) return;
      const cur = new Set(p.allergies || []); if (el.checked) cur.add(parts[1]); else cur.delete(parts[1]);
      p.allergies = ["egg", "dairy"].filter(a => cur.has(a));
    }));
    root.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", () => {
      const id = b.getAttribute("data-pick"); const i = S.mustDo.indexOf(id);
      if (i >= 0) S.mustDo.splice(i, 1); else S.mustDo.push(id);
      rerenderKeepScroll();
    }));
    root.querySelectorAll("[data-hop]").forEach(b => b.addEventListener("change", () => { S.hop.to = b.checked ? other(S.park) : ""; err = ""; rerenderKeepScroll(); }));
    root.querySelectorAll("[data-occ]").forEach(b => b.addEventListener("click", () => { S.occasion.type = b.getAttribute("data-occ"); rerenderKeepScroll(); }));
    root.querySelectorAll("[data-bday]").forEach(b => b.addEventListener("click", () => {
      const id = b.getAttribute("data-bday");
      if (!Array.isArray(S.occasion.forIds)) S.occasion.forIds = [];
      if (id === "all") S.occasion.forIds = [];
      else S.occasion.forIds = S.occasion.forIds.includes(id) ? S.occasion.forIds.filter(x => x !== id) : S.occasion.forIds.concat([id]);
      S.occasion.forId = S.occasion.forIds[0] || "all";
      rerenderKeepScroll();
    }));
    root.querySelectorAll("[data-photo]").forEach(b => b.addEventListener("click", () => openPhoto(+b.getAttribute("data-photo"))));
    root.querySelectorAll("[data-clear-photo]").forEach(b => b.addEventListener("click", () => { delete S.people[+b.getAttribute("data-clear-photo")].photo; rerenderKeepScroll(); }));
    root.querySelectorAll("[data-book]").forEach(el => el.addEventListener("change", () => {
      const key = el.getAttribute("data-book");
      const cur = (S.bookings && S.bookings[0]) || { id: "bk1", title: "", placeId: "", land: "", at: null, dur: 60 };
      if (key === "place") {
        const f = K.FOOD_BY_ID && K.FOOD_BY_ID[el.value];
        S.bookings = f ? [{ id: "bk1", title: f.place, placeId: f.id, land: f.land, at: cur.placeId === f.id ? cur.at : null, dur: 60, link: f.link }] : [];
      } else if (key === "at" && S.bookings && S.bookings[0]) {
        const m = /^(\d{2}):(\d{2})$/.exec(el.value || "");
        S.bookings[0].at = m ? (+m[1]) * 60 + (+m[2]) : null;
      }
      err = ""; rerenderKeepScroll();
    }));
    root.querySelectorAll("[data-nav]").forEach(b => b.addEventListener("click", () => {
      const a = b.getAttribute("data-nav");
      if (a === "cancel") return opts.onCancel();
      if (a === "back") { step = Math.max(0, step - 1); err = ""; return render(); }
      const e = SCREENS[step].check(); if (e) { err = e; return render(); }
      if (a === "next") {
        step++; err = "";
        if (step === 2 && !napTouched) { S.nap.on = S.people.some(p => p.kid && p.age != null && p.age <= 5); }
        return render();
      }
      // finish
      for (let i = 0; i < SCREENS.length - 1; i++) { const e2 = SCREENS[i].check(); if (e2) { step = i; err = e2; return render(); } }
      const profile = clone(S);
      profile.people.forEach(p => {
        p.allergies = ["egg", "dairy"].filter(a => (p.allergies || []).includes(a));
        const photo = K.cleanPhoto(p.photo);
        if (photo) p.photo = photo; else delete p.photo;
        const birthday = K.cleanBirthday(p.birthday);
        if (birthday) p.birthday = birthday; else delete p.birthday;
      });
      const parksToday = [profile.park].concat(profile.hop.to ? [profile.hop.to] : []);
      profile.bookings = (profile.bookings || []).filter(b => b && b.title && b.land && typeof b.at === "number" && parksToday.includes(K.parkOf(b.land)));
      profile.mustDo = profile.mustDo.filter(id => K.CATALOG.some(c => c.id === id && parksToday.includes(K.parkOf(c.land))));
      if (!profile.hop.to) profile.hop.at = null;
      if (profile.occasion.type !== "birthday") { profile.occasion.forId = "all"; profile.occasion.forIds = []; }
      else {
        const ids = profile.people.map(p => p.id).filter(id => (profile.occasion.forIds || []).includes(id));
        profile.occasion.forIds = ids;
        profile.occasion.forId = ids[0] || "all";
      }
      if (profile.occasion.type !== "other") profile.occasion.label = "";
      try { K.build(profile); } catch (ex) { err = String(ex.message || ex); return render(); }
      opts.onDone(profile);
    }));
  }

  function openPhoto(i) {
    let input = document.getElementById("setupPhoto");
    if (!input) {
      input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.id = "setupPhoto";
      input.hidden = true;
      document.body.appendChild(input);
    }
    input.onchange = () => {
      const file = input.files && input.files[0];
      input.value = "";
      if (!file || !S.people[i]) return;
      K.fitPhoto(file).then(url => { S.people[i].photo = url; err = ""; rerenderKeepScroll(); }, ex => { err = ex.message || "That photo could not be used."; render(); });
    };
    input.click();
  }

  function run(o) {
    opts = o; step = 0; err = ""; napTouched = !!o.initial;
    S = clone(Object.assign(K.defaultProfile(), o.initial || {}));
    S.hop = Object.assign(K.defaultProfile().hop, S.hop || {}); // answers saved before park hopping existed
    S.occasion = Object.assign(K.defaultProfile().occasion, S.occasion || {});
    if (!Array.isArray(S.occasion.forIds) || !S.occasion.forIds.length) {
      S.occasion.forIds = S.occasion.forId && S.occasion.forId !== "all" ? [S.occasion.forId] : [];
    }
    if (!S.people.length) S.people = K.defaultProfile().people;
    root = document.getElementById("setup"); root.hidden = false;
    document.body.classList.add("setup");
    render();
  }
  return { run };
})();
