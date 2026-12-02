/*
  In Safari the invite stays in the address, because Add to Home Screen saves that address
  and the Home Screen app starts with empty storage.
*/
(function () {
  const K = window.DDK, CFG = window.DD_CONFIG || {};
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const del = k => { try { localStorage.removeItem(k); } catch (e) { } };
  const setupEl = document.getElementById("setup");
  const wantSetup = /[?&]setup\b/.test(location.search);

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const HOST_OK = /^https:\/\/[a-z0-9-]{3,63}\.supabase\.co$/i; // invite links may only point at a Supabase project
  const SLUG_OK = /^[A-Za-z0-9_-]{8,64}$/;

  function readProfile() { try { const p = JSON.parse(get("dd-profile") || "null"); return p && p.v === 1 ? p : null; } catch (e) { return null; } }

  function loadApp() {
    return new Promise((ok, fail) => { const s = document.createElement("script"); s.src = "app.js?v=11"; s.onload = ok; s.onerror = () => fail(new Error("app.js did not load")); document.body.appendChild(s); });
  }

  function showNote(title, body, retry) {
    setupEl.hidden = false; document.body.classList.add("setup");
    setupEl.innerHTML = `<p class="eyebrow">Disney Day Planner</p><h1>${title}</h1><p class="lead">${body}</p><div class="nav">${retry ? `<button class="btn primary" id="retry">Try again</button>` : ""}<button class="btn" id="fresh">Start my own plan</button></div>`;
    const r = document.getElementById("retry"); if (r) r.onclick = () => location.reload();
    document.getElementById("fresh").onclick = () => { location.href = location.pathname + "?setup"; };
  }

  function standalone() {
    return navigator.standalone === true || !!(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  }

  function readToken() {
    const q = new URLSearchParams(location.search).get("join");
    if (q) return q;
    const m = /#join=([^&]+)/.exec(location.hash);
    if (!m) return "";
    try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
  }

  function decodePayload(raw) {
    const tries = [raw];
    try { tries.push(decodeURIComponent(raw)); } catch (e) { }
    for (let i = 0; i < tries.length; i++) {
      try {
        const o = JSON.parse(atob(tries[i]));
        if (o && typeof o === "object" && !Array.isArray(o)) return o;
      } catch (e) { }
    }
    return null;
  }

  function textOr(obj, field, fallback) {
    if (obj && Object.prototype.hasOwnProperty.call(obj, field) && typeof obj[field] !== "string") return "";
    const v = obj && typeof obj[field] === "string" ? obj[field].trim() : "";
    return v || String(fallback || "").trim();
  }

  function ticketFrom(obj) {
    const c = CFG.sharing || {};
    return {
      url: textOr(obj, "u", c.url).replace(/\/+$/, ""),
      key: textOr(obj, "k", c.key),
      slug: obj && typeof obj.s === "string" ? obj.s : "",
    };
  }

  function ticketError(t) {
    if (!t || !SLUG_OK.test(t.slug) || !t.url || t.key.length < 20 || t.key.length > 500) return "incomplete";
    if (!HOST_OK.test(t.url)) return "host";
    return "";
  }

  function canonicalToken(t) {
    const c = CFG.sharing || {};
    const o = { s: t.slug };
    if (t.url !== String(c.url || "").trim().replace(/\/+$/, "")) o.u = t.url;
    if (t.key !== String(c.key || "").trim()) o.k = t.key;
    return btoa(JSON.stringify(o));
  }

  function keepTicket(token) {
    const next = location.pathname + "?join=" + encodeURIComponent(token);
    if (location.pathname + location.search + location.hash !== next) history.replaceState(null, "", next);
  }

  function dropTicket() {
    if (location.search || location.hash) history.replaceState(null, "", location.pathname);
  }

  function markGuide() {
    if (standalone()) return;
    try { sessionStorage.setItem("dd-a2hs", "1"); } catch (e) { }
  }

  function noteFor(err) {
    if (err === "host") showNote("That link points somewhere unexpected", "Invite links only work with a Supabase project address that ends in .supabase.co. Ask whoever sent it to copy the invite link again from Settings.", false);
    else showNote("That link looks incomplete", "Ask whoever sent it to copy the invite link again from Settings.", false);
  }

  function parseJoinText(text) {
    const raw = String(text || "").trim();
    if (!raw) return { error: "Paste the invite link or the group code." };
    let obj = null;
    const q = /[?&]join=([^&#]+)/.exec(raw);
    const h = /[#&]join=([^&]+)/.exec(raw);
    if (q) obj = decodePayload(q[1]);
    else if (h) obj = decodePayload(h[1]);
    else if (SLUG_OK.test(raw)) obj = { s: raw };
    else obj = decodePayload(raw);
    const t = ticketFrom(obj);
    const err = ticketError(t);
    if (err === "host") return { error: "That link points somewhere unexpected. Invite links only work with a Supabase project address that ends in .supabase.co." };
    if (err) return { error: "That link looks incomplete. Ask whoever sent it to copy the invite link again from Settings." };
    return { ticket: t };
  }

  function goJoin(text) {
    const p = parseJoinText(text);
    if (p.error) return p;
    location.assign(location.pathname + "?join=" + encodeURIComponent(canonicalToken(p.ticket)));
    return { ok: true };
  }

  async function handleJoin() {
    const token = readToken();
    if (!token) return true;
    const t = ticketFrom(decodePayload(token));
    const err = ticketError(t);
    if (err) { dropTicket(); noteFor(err); return false; }
    let mine = {}; try { mine = JSON.parse(get("dd-sync") || "{}") || {}; } catch (e) { }
    if (get("dd-profile") && mine.slug !== t.slug && !confirm("This link will replace the plan saved on this phone with your group's plan. Replace it?")) { dropTicket(); return true; }
    // The icon opens this same address every time.
    if (readProfile() && mine.slug === t.slug) {
      if (!standalone()) { keepTicket(canonicalToken(t)); markGuide(); }
      return true;
    }
    try {
      const r = await fetch(`${t.url}/rest/v1/disney_plan?slug=eq.${encodeURIComponent(t.slug)}&select=state,updated_at`, { headers: { apikey: t.key, Authorization: `Bearer ${t.key}`, "x-group": t.slug } });
      if (!r.ok) throw new Error(r.status);
      const rows = await r.json();
      if (!Array.isArray(rows) || !rows.length || !rows[0].state || !rows[0].state.profile) {
        if (!standalone()) keepTicket(canonicalToken(t));
        showNote("That group has no plan yet", "Ask whoever sent the link to open the app once so their plan saves, then try again.", true);
        return false;
      }
      const prof = rows[0].state.profile;
      try { K.checkProfile(prof); if (prof.v !== 1) throw new Error("version"); } catch (e) {
        dropTicket();
        showNote("That group's plan could not be read", "Ask whoever sent the link to open the app once and send the link again.", false);
        return false;
      }
      del("dd-acked");
      set("dd-sync", JSON.stringify({ url: t.url, key: t.key, slug: t.slug }));
      set("dd-profile", JSON.stringify(prof));
      set("dd-state", JSON.stringify({ ...rows[0].state, updatedAt: rows[0].updated_at }));
      if (!standalone()) { keepTicket(canonicalToken(t)); markGuide(); }
      return true;
    } catch (e) {
      if (!standalone()) keepTicket(canonicalToken(t));
      showNote("Could not reach the group's plan", "Check your connection and try again. The plan is stored in your group's own project, not on this phone.", true);
      return false;
    }
  }

  window.DDJoin = { parse: parseJoinText, go: goJoin, standalone: standalone };

  function startSetup(initial) {
    window.DDSetup.run({
      initial,
      onCancel: initial ? () => { location.href = location.pathname; } : null,
      onDone: profile => {
        set("dd-profile", JSON.stringify(profile));
        del("dd-state"); del("dd-intro"); del("dd-acked");
        if (get("dd-sync")) set("dd-force-push", "1"); // the new plan replaces the group's old one
        location.replace(location.pathname);
      },
    });
  }

  async function boot() {
    if (!(await handleJoin())) return;
    const profile = readProfile();
    if (wantSetup || !profile) return startSetup(profile);

    let D;
    try { D = K.build(profile); } catch (e) {
      showNote("Your saved answers need a refresh", esc(e.message || e), false); return;
    }
    window.DD = D;
    document.title = (D.GROUP ? D.GROUP + " " : "") + "Disney day";
    const [y, m, d] = D.DAY.split("-").map(Number);
    const dl = new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
    const label = D.PARK_LABEL || "Disneyland Park";
    document.getElementById("eyebrow").textContent = label + " · " + dl;
    const mt = document.querySelector(".maptitle .eyebrow"); if (mt) mt.textContent = D.SECOND ? "Disneyland Resort" : label; // the short name fits beside the map buttons
    document.getElementById("heading").innerHTML = (D.GROUP ? D.GROUP.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])) + " " : "Your ") + 'day<span class="dot">.</span>';
    try { await loadApp(); } catch (e) { showNote("Something did not load", "Refresh the page. If it keeps happening, check your connection.", true); return; }
    window.DDIntro.run(D);
  }

  boot();
})();
