"""Smoke test for the Disney Day Planner.

Run:  python3 tests/smoke.py   (needs: pip install playwright && playwright install chromium)

Serves this folder on a free port with the same headers vercel.json sends (so the content security
policy is exercised too), drives the app in a phone-sized browser, and prints one line per check.
Exits 1 if any check fails. The real database and the live wait feed are never contacted: every Supabase and ThemeParks.wiki
request is intercepted and answered locally. This copy leaves feedback disabled, so the Send feedback button must stay
hidden and the page must make no supabase.co calls.
"""
import base64
import json
import random
import re
import socket
import struct
import sys
import tempfile
import threading
import time
import zlib
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
START = time.time()
RESULTS = []

HEADERS = {}
for rule in json.loads((ROOT / "vercel.json").read_text()).get("headers", []):
    for h in rule["headers"]:
        HEADERS[h["key"]] = h["value"]


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        for k, v in HEADERS.items():
            self.send_header(k, v)
        super().end_headers()

    def log_message(self, *a):
        pass


def serve():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    port = s.getsockname()[1]
    s.close()
    srv = ThreadingHTTPServer(("127.0.0.1", port), partial(Handler, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{port}/"


def check(name, ok, detail=""):
    RESULTS.append(bool(ok))
    print(f"{'PASS' if ok else 'FAIL'}  {name}" + (f"  ({detail})" if detail and not ok else ""))


PNG = bytes.fromhex("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63fcffff3f0300050001a5f645400000000049454e44ae426082")


def wide_png(w=480, h=200, seed=3):
    """A wide picture: red side bars and a noisy green middle, so a center crop is green and not tiny."""
    rng = random.Random(seed)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    side = (w - h) // 2
    rows = []
    for _y in range(h):
        px = bytearray()
        for x in range(w):
            if side <= x < side + h:
                px += bytes((rng.randrange(30), 180 + rng.randrange(70), rng.randrange(30)))
            else:
                px += b"\xb4\x28\x28"
        rows.append(b"\x00" + bytes(px))
    raw = b"".join(rows)
    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 1)) + chunk(b"IEND", b"")
DB_CALLS = []  # every request that tried to reach Supabase, so the test can prove none left the machine
WAIT_IDS = dict(re.findall(r'^\s+(\w+): "([0-9a-f-]{36})"', (ROOT / "waits.js").read_text(), re.M))  # stop id -> live feed id, read from the app
FEED_RE = re.compile(r"https://api\.themeparks\.wiki/.*")


def wire(ctx, feedback_status=201, block_leaflet=False):
    """Answer everything outside the local server without touching the real internet where it matters."""
    state = {"feedback": [], "cdn_offline": False}

    def supabase(route):
        req = route.request
        DB_CALLS.append(req.url)
        if req.url.endswith("/rest/v1/planner_feedback") and req.method == "POST":
            state["feedback"].append(json.loads(req.post_data or "{}"))
            route.fulfill(status=state.get("status", feedback_status), body="")
        else:
            route.fulfill(status=200, content_type="application/json", body="[]")

    def cdn(route):
        if block_leaflet:
            return route.abort()
        try:
            route.fulfill(response=route.fetch(timeout=15000))
        except Exception:
            state["cdn_offline"] = True
            route.abort()

    ctx.route(re.compile(r"https://[a-z0-9-]+\.supabase\.co/.*"), supabase)
    ctx.route(re.compile(r"https://cdnjs\.cloudflare\.com/.*"), cdn)
    ctx.route(FEED_RE, lambda r: r.fulfill(status=200, content_type="application/json", body='{"liveData":[]}'))  # default: an empty feed; live-wait checks answer it themselves
    ctx.route(re.compile(r"https://fonts\.googleapis\.com/.*"), lambda r: r.fulfill(status=200, content_type="text/css", body=""))
    ctx.route(re.compile(r"https://fonts\.gstatic\.com/.*"), lambda r: r.fulfill(status=200, body=""))
    ctx.route(re.compile(r"https://(tile\.openstreetmap\.org|cdn6\.parksmedia\.wdprapps\.disney\.com)/.*"), lambda r: r.fulfill(status=200, content_type="image/png", body=PNG))
    return state


def until(page, fn, timeout=15.0):
    """Poll a page function. (page.wait_for_function evaluates a string, which the page's security policy blocks.)"""
    end = time.time() + timeout
    while time.time() < end:
        if page.evaluate(fn):
            return True
        page.wait_for_timeout(100)
    raise TimeoutError(fn)


def watch(page):
    errs = []
    page.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
    page.on("console", lambda m: errs.append(f"console: {m.text[:160]}") if m.type == "error" else None)
    return errs


PROFILE = {
    "v": 1, "park": "disneyland", "date": "2026-11-20", "arrive": 510, "leave": 1140, "groupName": "Rivera",
    "people": [
        {"id": "p1", "name": "Ana", "kid": False, "age": None, "inches": None},
        {"id": "p2", "name": "Cleo", "kid": True, "age": 4, "inches": None},
    ],
    "multiPass": True, "nap": {"on": True, "start": 750, "length": 60}, "lunch": 690, "dinner": 1050,
    "mustDo": ["matterhorn"], "occasion": {"type": "none", "forId": "all", "label": ""},
}


GROUP_SLUG = "g" + "ab" * 16
GROUP_URL = "https://dxaqcbdkucnljgggrazm.supabase.co"
GROUP_KEY = "sb_publishable_kn6A98PTF3KO627dGbc3aA_eulLX-sF"
PLAN_BODY = json.dumps([{"state": {"profile": PROFILE}, "updated_at": "2026-12-02T12:00:00.000Z"}])
STANDALONE = """
Object.defineProperty(navigator, 'standalone', { configurable: true, get: () => true });
const origMatch = window.matchMedia.bind(window);
window.matchMedia = (q) => {
  const s = String(q);
  if (s.indexOf('display-mode') >= 0 && s.indexOf('standalone') >= 0) {
    return { matches: true, media: s, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } };
  }
  return origMatch(q);
};
"""


def join_token(obj):
    return base64.b64encode(json.dumps(obj, separators=(",", ":")).encode()).decode()


def install_plan(ctx):
    calls = []

    def handler(route):
        req = route.request
        calls.append({"method": req.method, "url": req.url, "body": req.post_data or ""})
        if req.method == "GET" and "disney_plan" in req.url:
            route.fulfill(status=200, content_type="application/json", body=PLAN_BODY)
        elif req.method == "POST":
            route.fulfill(status=201, body="")
        else:
            route.fulfill(status=200, content_type="application/json", body="[]")

    ctx.route(re.compile(r"https://[a-z0-9-]+\.supabase\.co/.*"), handler)
    return calls


def snap(page):
    return page.evaluate("""() => {
      const setup = document.getElementById('setup');
      let slug = '', group = '';
      try { slug = (JSON.parse(localStorage.getItem('dd-sync') || '{}') || {}).slug || ''; } catch (e) {}
      try { group = (JSON.parse(localStorage.getItem('dd-profile') || '{}') || {}).groupName || ''; } catch (e) {}
      return {
        onSetup: !!(setup && !setup.hidden),
        step: (document.querySelector('#setup .eyebrow') || {}).textContent || '',
        heading: (document.getElementById('heading') || {}).textContent || '',
        slug, group, href: location.href,
        guide: !!document.getElementById('a2hs'),
        join: !!document.getElementById('joinGo'),
      };
    }""")


def seeded(browser, base, **kw):
    """A phone with a finished setup already saved, optionally in another timezone."""
    ctx = browser.new_context(viewport={"width": 375, "height": 812}, **{k: v for k, v in kw.items() if k == "timezone_id"})
    st = wire(ctx, block_leaflet=kw.get("block_leaflet", False))
    page = ctx.new_page()
    page.add_init_script(
        "if(!localStorage.getItem('dd-profile')){localStorage.setItem('dd-profile',%s);localStorage.setItem('dd-intro',String(Date.now()));}" % json.dumps(json.dumps(PROFILE))
    )
    return ctx, page, st


def main():
    srv, base = serve()
    with sync_playwright() as p:
        browser = p.chromium.launch()

        # 1. Setup from empty storage, end to end, then every tab, then confirm feedback is hidden.
        ctx = browser.new_context(viewport={"width": 375, "height": 812})
        st = wire(ctx)
        page = ctx.new_page()
        errs = watch(page)
        page.goto(base)
        page.wait_for_selector("[data-nav]", timeout=15000)
        check("Setup starts with empty storage", page.locator("[data-nav=next]").count() == 1)
        for _ in range(12):
            if page.locator("[data-k=date]").count():
                page.fill("[data-k=date]", "2026-12-04")
            if page.locator("[data-k='people.0.name']").count():
                page.fill("[data-k='people.0.name']", "Ana")
            nxt = page.locator("[data-nav=next]")
            fin = page.locator("[data-nav=finish]")
            if fin.count():
                fin.click()
                break
            nxt.click()
            page.wait_for_timeout(120)
        page.wait_for_selector(".tabs button", timeout=15000)
        until(page, "() => !!window.A")
        for skip in ("#introSkip", ".intro .skip", "[data-intro-skip]"):
            if page.locator(skip).count() and page.locator(skip).first.is_visible():
                page.locator(skip).first.click()
        page.evaluate("() => { try { document.querySelector('#intro, .intro')?.remove(); } catch (e) {} }")
        check("Setup finishes and the plan appears", page.locator(".tabs button").count() >= 4 and page.evaluate("!!localStorage.getItem('dd-profile')"))
        for tab in ("now", "day", "map", "settings"):
            page.evaluate("t => A.tab(t)", tab)
            page.wait_for_timeout(350)
            has = page.locator("#view").inner_text().strip() != "" or tab == "map"
            check(f"{tab.capitalize()} tab shows content", has)
        check("Map tab shows a map or a plain notice", page.locator("#map, .leaflet-container, .notice").count() > 0)
        page.evaluate("A.tab('eat')")
        page.wait_for_timeout(250)
        eat = page.evaluate("""() => {
          const t = document.querySelector('#view').innerText;
          const el = document.querySelector('#view .eat .chip, #view .eat .btn');
          const r = el ? el.getBoundingClientRect() : { height: 0, width: 0 };
          const tabs = [...document.querySelectorAll('.tabs button')];
          const bar = document.querySelector('.tabs').getBoundingClientRect();
          const last = tabs[tabs.length - 1].getBoundingClientRect();
          return { listed: t.includes('Plaza Inn') && t.includes('Confirm this with the cast member'), suggested: t.toLowerCase().includes('suggested'), h: r.height, w: r.width, n: tabs.length, overflow: last.right > bar.right + 1, th: tabs[0].getBoundingClientRect().height };
        }""")
        check("Eat tab lists a Disneyland counter and tells you to confirm at the counter", eat["listed"] and eat["suggested"], str(eat))
        check("Eat controls and the tab bar are at least 44px and five tabs fit", eat["h"] >= 44 and eat["w"] >= 44 and eat["th"] >= 44 and eat["n"] == 5 and not eat["overflow"], str(eat))
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_timeout(100)
        pinned = page.evaluate("""() => {
          const bar = document.querySelector('.tabs');
          const wrap = document.querySelector('.wrap');
          const gap = () => Math.round(innerHeight - bar.getBoundingClientRect().bottom);
          const top = () => Math.round(bar.getBoundingClientRect().top);
          const rows = [];
          for (const tab of ['now', 'day', 'map', 'eat', 'family']) {
            A.tab(tab);
            wrap.scrollTop = 0;
            window.scrollTo(0, 0);
            const out = {
              tab, pos: getComputedStyle(bar).position,
              parent: bar.offsetParent ? bar.offsetParent.tagName : '',
              gapTop: gap(), topTop: top(),
            };
            const wrapMax = wrap.scrollHeight - wrap.clientHeight;
            const docMax = document.documentElement.scrollHeight - innerHeight;
            if (wrapMax > 40) { wrap.scrollTop = Math.round(wrapMax / 2); out.mode = 'wrap'; }
            else if (docMax > 40) { window.scrollTo(0, Math.round(docMax / 2)); out.mode = 'doc'; }
            else out.mode = 'short';
            out.scrollY = window.scrollY;
            out.wrapTop = wrap.scrollTop;
            out.gapMid = gap();
            out.topMid = top();
            if (out.mode === 'wrap') wrap.scrollTop = wrap.scrollHeight;
            else if (out.mode === 'doc') window.scrollTo(0, document.documentElement.scrollHeight);
            out.gapBot = gap();
            const last = document.querySelector('#view').lastElementChild;
            const lr = last ? last.getBoundingClientRect() : null;
            out.clear = !lr || lr.bottom <= bar.getBoundingClientRect().top + 1;
            wrap.scrollTop = 0;
            window.scrollTo(0, 0);
            rows.push(out);
          }
          A.tab('eat');
          return { vp: document.querySelector('meta[name=viewport]').content, rows };
        }""")
        bad = []
        for row in pinned["rows"]:
            gaps = [row["gapTop"], row["gapMid"], row["gapBot"]]
            ok = (
                row["pos"] == "fixed" and row["parent"] == "" and row["scrollY"] == 0
                and row["topMid"] == row["topTop"] and all(6 <= g <= 8 for g in gaps) and row["clear"]
                and (row["mode"] == "wrap" or row["tab"] == "map" or row["mode"] == "short")
                and row["mode"] != "doc"
            )
            if row["tab"] == "eat":
                ok = ok and row["mode"] == "wrap" and row["wrapTop"] > 0
            if not ok:
                bad.append(row)
        check(
            "The tab bar stays 6 to 8px above the bottom while each tab scrolls",
            not bad and "viewport-fit=cover" in pinned["vp"],
            str(bad or pinned["rows"]),
        )
        page.set_viewport_size({"width": 375, "height": 812})
        gear = page.evaluate("""() => { const b = document.querySelector('#setbtn'); const r = b.getBoundingClientRect(); b.click(); const open = JSON.parse(localStorage.getItem('dd-local')).tab === 'settings' && document.querySelector('#view').innerText.includes('Show live wait times');
          document.querySelector('#setbtn').click(); return { open, back: JSON.parse(localStorage.getItem('dd-local')).tab, w: r.width, h: r.height }; }""")
        check("Settings opens from the header button and the same button goes back", gear["open"] and gear["back"] == "eat" and gear["w"] >= 32, str(gear))
        manifest = json.loads((ROOT / "manifest.webmanifest").read_text())
        mask = [i for i in manifest.get("icons", []) if i.get("purpose") == "maskable"]
        check("Manifest lists one maskable 512 icon", len(mask) == 1 and mask[0].get("src") == "icons/icon-512-maskable.png" and mask[0].get("sizes") == "512x512", str(manifest.get("icons")))
        html = (ROOT / "index.html").read_text()
        startup = [
            "(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3)",
            "(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3)",
            "(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3)",
            "(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3)",
        ]
        check("Apple title and four startup images are linked",
              'name="apple-mobile-web-app-title"' in html and html.count('rel="apple-touch-startup-image"') == 4 and all(q in html for q in startup)
              and "splash/splash-1290x2796.png" in html and "splash/splash-1179x2556.png" in html
              and "splash/splash-1170x2532.png" in html and "splash/splash-1284x2778.png" in html)
        tab_icons = page.evaluate("""() => [...document.querySelectorAll('.tabs button')].every(b => {
          const idle = b.querySelector('img.tabidle');
          const on = b.querySelector('img.tabon');
          return !!(idle && on && (idle.getAttribute('src') || '').includes('assets/tabs/') && (on.getAttribute('src') || '').includes('-fill.svg'));
        })""")
        check("Each tab has an outline icon and a filled icon", tab_icons)
        src = (ROOT / "app.js").read_text() + (ROOT / "index.html").read_text()
        check("The map has no heading button", "Show which way I'm facing" not in src and page.locator(".dirbtn").count() == 0)
        page.evaluate("A.tab('map')")
        page.wait_for_timeout(400)
        check("The open map still has no heading button", page.get_by_role("button", name="Show which way I'm facing").count() == 0)
        pill = page.evaluate("""() => {
          const sh = document.querySelector('#sheet');
          const bar = document.querySelector('.tabs').getBoundingClientRect();
          const r = sh ? sh.getBoundingClientRect() : { bottom: 0 };
          return { open: !!(sh && sh.classList.contains('open')), text: sh ? sh.innerText : '', gap: bar.top - r.bottom };
        }""")
        check("The closed map is a slim pill above the tabs", pill["open"] is False and "Tap a pin" in pill["text"] and pill["gap"] > 0, str(pill))
        page.evaluate("A.tab('eat')")
        page.evaluate("A.eatSet('park','dca')")
        page.wait_for_timeout(150)
        dca_food = page.evaluate("() => document.querySelector('#view').innerText")
        check("California Adventure filter shows that park's food and not Plaza Inn", "Pym Test Kitchen" in dca_food and "Plaza Inn" not in dca_food and "Friday" not in dca_food, dca_food[:180])
        page.evaluate("A.eatSet('park','disneyland')")
        page.wait_for_timeout(150)
        dl_food = page.evaluate("() => document.querySelector('#view').innerText")
        check("Disneyland filter shows Plaza Inn on any weekday", "Plaza Inn" in dl_food and "Pym Test Kitchen" not in dl_food, dl_food[:180])
        page.evaluate("A.eatSet('park','disneyland'); A.eatSet('calvin','on'); A.tab('eat')")
        page.wait_for_timeout(150)
        calvin = page.evaluate("() => document.querySelector('#view').textContent")
        check("Safe for Calvin keeps the hot dog and drops the cheese quesadilla", "All-Beef Hot Dog" in calvin and "Safe for Calvin" in calvin and "Cheese Quesadilla" not in calvin and "allergy-friendly menu" in calvin, calvin[:240])
        page.evaluate("A.eatSet('calvin','off')")
        page.evaluate("A.eatSet('park','dca'); A.eatSet('kind','rain'); A.tab('eat')")
        page.wait_for_timeout(200)
        empty = page.evaluate("""() => {
          const img = document.querySelector('#view .empty img');
          return { src: img ? img.getAttribute('src') : '', w: img ? img.naturalWidth : 0, text: (document.querySelector('#view .empty p') || {}).textContent || '' };
        }""")
        check("An empty food list shows the empty illustration", empty["src"] == "assets/empty/eat-empty.png" and empty["w"] > 0 and "Nothing on this list" in empty["text"], str(empty))
        page.evaluate("A.eatSet('kind','all'); A.setNow(600); A.tab('now')")
        page.wait_for_timeout(200)
        coffee = page.evaluate("() => document.querySelector('#view').innerText")
        check("Mid-morning Now tab suggests a coffee", "coffee" in coffee.lower() and "Confirm this with the cast member" in coffee, coffee[:240])
        page.evaluate("A.setNow(700); A.tab('now')")
        page.wait_for_timeout(200)
        lunch = page.evaluate("() => document.querySelector('#view').innerText")
        dl_lunch = ("Plaza Inn", "Red Rose", "Rancho", "Galactic", "Refreshment", "Jolly", "Hungry Bear", "Docking", "Alien Pizza", "Daisy", "Stage Door", "Harbour", "Golden Horseshoe")
        check("A Friday Disneyland lunch suggestion stays in that park", "Pym" not in lunch and "Flo's" not in lunch and any(n in lunch for n in dl_lunch), lunch[:240])
        page.evaluate("A.setNow(null); A.eatSet('park','auto'); A.eatSet('kind','all'); A.tab('now')")

        # Feedback is disabled in this copy: the button stays hidden and nothing is posted.
        page.evaluate("A.tab('settings')")
        page.wait_for_timeout(200)
        fb = page.get_by_role("button", name="Send feedback")
        check("Send feedback button is hidden", fb.count() == 0 or not fb.first.is_visible())
        check("Settings does not offer a feedback form", page.locator("#fbMsg, #fbSend, #fbBody").count() == 0)
        check("No console or page errors through setup and tabs", not [e for e in errs if not (st["cdn_offline"] and "cdnjs" in e)], "; ".join(errs[:3]))
        ctx.close()

        # 2. Regression checks on a seeded phone.
        ctx, page, st2 = seeded(browser, base)
        errs2 = watch(page)
        page.goto(base)
        page.wait_for_selector(".tabs button", timeout=15000)
        until(page, "() => !!window.A")
        src = (ROOT / "app.js").read_text()
        fnsrc = re.search(r"function parseWin\(s\) \{[\s\S]*?\n  \}\n", src).group(0)
        nctx = browser.new_context(bypass_csp=True)  # only this tiny check needs eval; every other check runs under the real policy
        npage = nctx.new_page()
        pw = npage.evaluate("(code) => { const f = new Function(code + '; return parseWin;')(); return [f('12:40-1:40'), f('11:30-12:30'), f('2:15-3:15')]; }", fnsrc)
        nctx.close()
        check("Return window 12:40-1:40 reads as 12:40 to 1:40 pm", pw[0] == [760, 820], str(pw[0]))
        check("Return window 11:30-12:30 reads as 11:30 am to 12:30 pm", pw[1] == [690, 750], str(pw[1]))
        page.evaluate("A.pref('departure', '840')")
        dep = page.evaluate("JSON.parse(localStorage.getItem('dd-state')).prefs.departure")
        check("Leave-the-park setting is saved as a number", dep == 840 and isinstance(dep, (int, float)), repr(dep))
        bad = page.evaluate(
            """() => { try { const p = DDK.defaultProfile(); p.people = [{id: "a');window.__pwn=1;//", name: 'X'}]; DDK.build(p); return 'accepted'; } catch (e) { return 'rejected'; } }"""
        )
        check("A person id that is not p1, p2, p3 is rejected", bad == "rejected", bad)
        page.evaluate("A.tab('map')")
        page.wait_for_timeout(500)
        if st2["cdn_offline"]:
            print("SKIP  Map loads under the security policy and integrity hash  (no network to the CDN)")
        else:
            check("Map library loads under the security policy and integrity hash", page.evaluate("() => !!window.L") and page.locator(".leaflet-container").count() == 1)
        catalog = page.evaluate("""() => {
          const bad = [];
          let both = 0, official = 0;
          (DDK.FOOD || []).forEach(f => {
            const src = String(f.source || '');
            if (src.indexOf('https://disneyland.disney.go.com/dining/') === 0) official++;
            (f.items || []).forEach(it => {
              if (it.egg === 'free' && it.dairy === 'free') both++;
              if ((it.egg === 'free' || it.dairy === 'free') && src.indexOf('https://disneyland.disney.go.com/dining/') !== 0) bad.push('free ' + f.id);
              if (!['contains', 'likely', 'unknown', 'free'].includes(it.egg) || !['contains', 'likely', 'unknown', 'free'].includes(it.dairy)) bad.push('value ' + f.id);
              if (DDK.safeForCalvin(it) !== (it.egg === 'free' && it.dairy === 'free')) bad.push('safe ' + f.id);
            });
          });
          const fri = DDK.showsOn('2026-12-04').map(s => s.id);
          const sat = DDK.showsOn('2026-12-05').map(s => s.id);
          const woc = (DDK.showsOn('2026-12-04').find(s => s.id === 'h-woc') || {}).times || [];
          const pins = (DDK.FOOD || []).filter(f => DDK.GEO[f.id] && DDK.GEO[f.id].length === 2).map(f => f.id);
          const copied = (() => { const p = DDK.defaultProfile(); p.people = [{ id: 'p1', name: 'Paula', kid: false, allergies: [] }, { id: 'p2', name: 'Sam', kid: true, age: 1, inches: 30, allergies: ['egg', 'dairy'] }]; return DDK.build(p).PEOPLE.p2.allergies; })();
          let rejected = false; try { const p = DDK.defaultProfile(); p.people = [{ id: 'p1', name: 'Ana', kid: false, allergies: ['peanut'] }]; DDK.build(p); } catch (e) { rejected = true; }
          return { places: (DDK.FOOD || []).length, shows: (DDK.SEASON_SHOWS || []).length, bad, both, official, friViva: fri.includes('h-viva'), satViva: sat.includes('h-viva'), mirabelFri: fri.includes('h-mirabel'), mirabelSat: sat.includes('h-mirabel'), woc, pins: pins.length, copied, rejected, allergies: DDK.defaultProfile().people[0].allergies };
        }""")
        check("Every place has a pin and a Disney menu source, and free means both lists when Calvin can eat it", catalog["places"] >= 40 and catalog["pins"] == catalog["places"] and catalog["official"] == catalog["places"] and catalog["both"] >= 20 and catalog["bad"] == [], str(catalog["bad"])[:180] + " both " + str(catalog.get("both")))
        check("Friday shows include Mirabel and not Viva Navidad, and Saturday is the reverse", catalog["mirabelFri"] and not catalog["mirabelSat"] and not catalog["friViva"] and catalog["satViva"] and catalog["shows"] >= 14, str(catalog))
        check("World of Color keeps the posted 9:00 and 10:15 pm times", catalog["woc"] == [21 * 60, 22 * 60 + 15], str(catalog["woc"]))
        check("Allergies on a person are kept, and an unknown allergen is rejected", catalog["copied"] == ["egg", "dairy"] and catalog["rejected"] and catalog["allergies"] == [], str(catalog["copied"]))
        page.evaluate("A.tab('settings')")
        page.wait_for_timeout(200)
        check("Settings lists egg and dairy for each person", page.locator("#view .alg", has_text="Egg").count() >= 1 and page.locator("#view .alg", has_text="Dairy").count() >= 1)
        page.evaluate("A.allergy('p2', 'dairy', true)")
        saved_alg = page.evaluate("() => { const p = JSON.parse(localStorage.getItem('dd-profile')).people.find(x => x.id === 'p2'); return p && p.allergies; }")
        check("An allergy saved in Settings is written into the profile", saved_alg == ["dairy"], str(saved_alg))
        shows = page.evaluate("""() => {
          const order = JSON.parse(localStorage.getItem('dd-state')).order;
          const season = DD.BONUS.filter(b => b.season).map(b => b.id);
          A.add('h-parade');
          const added = JSON.parse(localStorage.getItem('dd-state')).order.includes('h-parade');
          A.remove('h-parade');
          const removed = !JSON.parse(localStorage.getItem('dd-state')).order.includes('h-parade');
          A.save('f-plaza');
          const saved = JSON.parse(localStorage.getItem('dd-state')).saved['f-plaza'] === true;
          A.save('f-plaza');
          A.useFor('lunch', 'f-plaza');
          const used = (DD.PLAN.find(i => i.id === 'lunch') || {}).title;
          A.useFor('lunch', 'f-plaza');
          const back = (DD.PLAN.find(i => i.id === 'lunch') || {}).title;
          const fri = DDK.defaultProfile();
          fri.date = '2026-12-04'; fri.park = 'disneyland';
          fri.people = [{ id: 'p1', name: 'Paula', kid: false, allergies: [] }, { id: 'p2', name: 'Sam', kid: true, age: 1, inches: 39, allergies: ['egg', 'dairy'] }];
          fri.bookings = [{ id: 'bk1', title: 'Plaza Inn', placeId: 'f-plaza', land: 'ms', at: 10 * 60 + 20, dur: 60, link: DDK.FOOD_BY_ID['f-plaza'].link }];
          const day = DDK.build(fri);
          const bk = day.PLAN.find(i => i.id === 'bk1');
          const hop = DDK.defaultProfile();
          hop.date = '2026-12-04'; hop.park = 'disneyland'; hop.hop = { to: 'dca', at: 13 * 60 }; hop.people = fri.people;
          const hopped = DDK.build(hop);
          const foodParks = hopped.BONUS.filter(b => b.kind === 'food').map(b => hopped.parkOf(b.land));
          return { season: season.length, already: season.some(id => order.includes(id)), added, removed, saved, used, back,
            at: bk && bk.fixedAt, lock: bk && bk.lock, vivaIn: day.PLAN.concat(day.BONUS).some(i => i.id === 'h-viva'),
            paradeOff: !day.PLAN.some(i => i.id === 'h-parade') && day.BONUS.some(i => i.id === 'h-parade'),
            friOff: !day.PLAN.some(i => i.season), plaza: day.BONUS.concat(day.PLAN).some(i => i.id === 'f-plaza'),
            hopFood: foodParks.includes('disneyland') && foodParks.includes('dca'),
            noDay: (DDK.FOOD || []).every(f => f.day == null) };
        }""")
        check("Holiday shows stay off the plan until you add one", shows["season"] > 0 and not shows["already"] and shows["added"] and shows["removed"] and shows["paradeOff"] and shows["friOff"], str(shows))
        check("A save and a lunch pick update the shared plan and can be undone", shows["saved"] and shows["used"] == "Plaza Inn" and shows["back"] == "Lunch in Toontown", str(shows))
        check("Friday at Disneyland keeps the Plaza Inn reservation locked at 10:20, and food follows the park", shows["at"] == 10 * 60 + 20 and shows["lock"] and not shows["vivaIn"] and shows["plaza"] and shows["hopFood"] and shows["noDay"], str(shows))
        check("No errors on the seeded phone", not [e for e in errs2 if not (st2["cdn_offline"] and "cdnjs" in e)], "; ".join(errs2[:3]))
        ctx.close()

        # 2b. An invite link that points at an outside host must be refused without contacting it.
        import base64
        hit = []
        ctx = browser.new_context(viewport={"width": 375, "height": 812})
        wire(ctx)
        ctx.route(re.compile(r"https://evil\.test/.*"), lambda r: (hit.append(r.request.url), r.fulfill(status=200, body="[]")))
        page = ctx.new_page()
        link = base64.b64encode(json.dumps({"s": "abcdefgh12345", "u": "https://evil.test", "k": "k" * 30}).encode()).decode()
        page.goto(base + "#join=" + link)
        page.wait_for_timeout(1200)
        txt = page.locator("body").inner_text()
        check("Invite link to an outside host is refused and never contacted", not hit and "unexpected" in txt, f"hit={hit}")
        link = base64.b64encode(json.dumps({"s": "abcdefgh12345", "u": 42, "k": "k" * 30}).encode()).decode()
        page.goto(base + "#join=" + link)
        page.wait_for_timeout(800)
        check("Invite link with a number where text belongs shows a message, not a blank page", len(page.locator("body").inner_text().strip()) > 20)
        ctx.close()

        # 2c. Home Screen. Safari and the icon do not share storage, so the invite has to stay in the address the icon saves.
        token = join_token({"s": GROUP_SLUG, "u": GROUP_URL, "k": GROUP_KEY})
        ctx = browser.new_context(viewport={"width": 375, "height": 812})
        wire(ctx)
        install_plan(ctx)
        page = ctx.new_page()
        page.goto(base + "#join=" + token)
        page.wait_for_timeout(1500)
        safari = snap(page)
        saved = base + "?join=" + quote(token, safe="")
        check("Opening an invite in Safari keeps the invite in the address bar", "join=" in safari["href"] and safari["slug"] == GROUP_SLUG and not safari["onSetup"], safari["href"])
        guide_txt = page.locator("#a2hs").inner_text() if safari["guide"] else ""
        check("Safari shows Add to Home Screen after a join", safari["guide"] and "Add to Home Screen" in guide_txt, safari["href"])
        ctx.close()

        ctx = browser.new_context(viewport={"width": 375, "height": 812})
        wire(ctx)
        home_calls = install_plan(ctx)
        page = ctx.new_page()
        page.add_init_script(STANDALONE)
        page.goto(saved)
        page.wait_for_timeout(1500)
        home = snap(page)
        check("A Home Screen launch with that address opens the shared plan from empty storage", (not home["onSetup"]) and home["slug"] == GROUP_SLUG and "Rivera" in home["heading"] and not home["guide"], str(home))
        fresh_get = [c for c in home_calls if c["method"] == "GET" and "disney_plan" in c["url"] and GROUP_SLUG in c["url"]]
        fresh_mint = [c for c in home_calls if c["method"] == "POST" and "disney_plan" in c["url"] and GROUP_SLUG not in c["body"]]
        check("A Home Screen launch does not mint a new group", bool(fresh_get) and not fresh_mint, str(home_calls)[:240])
        ctx.close()

        edited = dict(PROFILE, groupName="Edited")
        ctx = browser.new_context(viewport={"width": 375, "height": 812})
        wire(ctx)
        install_plan(ctx)
        page = ctx.new_page()
        page.add_init_script(STANDALONE)
        page.add_init_script("localStorage.setItem('dd-profile',%s);localStorage.setItem('dd-sync',%s);localStorage.setItem('dd-state',%s);localStorage.setItem('dd-intro',String(Date.now()));" % (
            json.dumps(json.dumps(edited)),
            json.dumps(json.dumps({"url": GROUP_URL, "key": GROUP_KEY, "slug": GROUP_SLUG})),
            json.dumps(json.dumps({"updatedAt": "2099-01-01T00:00:00.000Z"})),
        ))
        page.goto(base + "#join=" + token)
        page.wait_for_timeout(1200)
        again = snap(page)
        check("Opening the icon again does not replace the plan already on the phone", again["group"] == "Edited" and again["slug"] == GROUP_SLUG and not again["onSetup"], str(again))
        ctx.close()

        local = dict(PROFILE, groupName="Local")
        ctx = browser.new_context(viewport={"width": 375, "height": 812})
        wire(ctx)
        install_plan(ctx)
        page = ctx.new_page()
        dialogs = []
        page.on("dialog", lambda d: (dialogs.append(d.message), d.dismiss()))
        page.add_init_script("localStorage.setItem('dd-profile',%s);localStorage.setItem('dd-sync',%s);localStorage.setItem('dd-intro',String(Date.now()));" % (
            json.dumps(json.dumps(local)),
            json.dumps(json.dumps({"url": GROUP_URL, "key": GROUP_KEY, "slug": "oldslugoldslug"})),
        ))
        page.goto(base + "#join=" + token)
        page.wait_for_timeout(800)
        kept = snap(page)
        check("A join that would replace a saved plan asks first and keeps it when declined", len(dialogs) == 1 and "replace" in dialogs[0].lower() and kept["group"] == "Local" and kept["slug"] == "oldslugoldslug", str(dialogs) + str(kept))
        ctx.close()

        ctx = browser.new_context(viewport={"width": 375, "height": 812})
        wire(ctx)
        paste_calls = install_plan(ctx)
        page = ctx.new_page()
        errs = watch(page)
        page.add_init_script(STANDALONE)
        page.goto(base)
        page.wait_for_selector("#setup .eyebrow", timeout=15000)
        step = snap(page)
        check("Setup step 1 offers Join my family's plan", step["onSetup"] and step["step"] == "Step 1 of 5" and step["join"], step["step"])
        if step["join"]:
            page.fill("#joinPaste", GROUP_SLUG)
            page.click("#joinGo")
            page.wait_for_timeout(1500)
        pasted = snap(page)
        same = pasted["slug"] == GROUP_SLUG and not pasted["onSetup"] and "Rivera" in pasted["heading"]
        minted = [c for c in paste_calls if c["method"] == "POST" and GROUP_SLUG not in c["body"]]
        fetched = [c for c in paste_calls if c["method"] == "GET" and "disney_plan" in c["url"] and GROUP_SLUG in c["url"]]
        check("Pasting the group code on the Home Screen joins that group and does not create one", same and fetched and not minted, str(pasted) + " " + str(paste_calls)[:300])
        if same:
            page.evaluate("A.tab('settings')")
            page.wait_for_timeout(200)
            sharing_off = page.get_by_role("button", name="Turn sharing off").count() == 1
        else:
            sharing_off = False
        check("A joined phone shows Turn sharing off, not a new group", sharing_off, pasted["heading"])
        if same:
            sent = page.evaluate("A.inviteLink()")
            check("The invite that gets texted keeps the join in the query", "?join=" in sent and "#join=" not in sent, sent)
        bare = browser.new_context(viewport={"width": 375, "height": 812})
        wire(bare)
        bpage = bare.new_page()
        bpage.add_init_script("localStorage.setItem('dd-profile',%s);localStorage.setItem('dd-intro',String(Date.now()));" % json.dumps(json.dumps(PROFILE)))
        bpage.goto(base)
        bpage.wait_for_selector(".tabs button", timeout=15000)
        until(bpage, "() => !!window.A")
        bpage.evaluate("A.tab('settings')")
        bpage.wait_for_timeout(200)
        check("Settings offers Join my family's plan beside Turn on sharing", bpage.locator("#joinGo").count() == 1 and bpage.get_by_role("button", name="Turn on sharing").count() == 1)
        bare.close()
        check("No console or page errors while joining from the Home Screen", not errs, "; ".join(errs[:3]))
        ctx.close()

        # 3. Time zone: a New York phone at 9:00 am Pacific must show 9:00.
        ctx = browser.new_context(viewport={"width": 375, "height": 812}, timezone_id="America/New_York")
        wire(ctx)
        page = ctx.new_page()
        page.add_init_script("localStorage.setItem('dd-profile',%s);localStorage.setItem('dd-intro',String(Date.now()));" % json.dumps(json.dumps(PROFILE)))
        page.clock.install(time="2026-11-20T17:00:00Z")
        page.goto(base)
        page.wait_for_selector("#clock", timeout=15000)
        clock = page.locator("#clock").inner_text()
        check("Clock uses park time (Los Angeles), not the phone's timezone", "9:0" in clock and "12:0" not in clock, clock)
        ctx.close()

        # 4. The map library blocked: the Day tab must still work.
        ctx = browser.new_context(viewport={"width": 375, "height": 812})
        wire(ctx, block_leaflet=True)
        page = ctx.new_page()
        errs4 = []
        page.on("pageerror", lambda e: errs4.append(str(e)))
        page.add_init_script("localStorage.setItem('dd-profile',%s);localStorage.setItem('dd-intro',String(Date.now()));" % json.dumps(json.dumps(PROFILE)))
        page.goto(base)
        page.wait_for_selector(".tabs button", timeout=15000)
        until(page, "() => !!window.A")
        page.evaluate("A.tab('day')")
        page.wait_for_timeout(300)
        check("Day tab renders with the map library blocked", len(page.locator("#view").inner_text().strip()) > 20 and not errs4, "; ".join(errs4[:2]))
        page.evaluate("A.tab('map')")
        page.wait_for_timeout(300)
        check("Map tab explains itself when the library is blocked", "could not load" in page.locator("#view").inner_text())
        ctx.close()


        # 5. Live wait times. The feed is always answered by the test; the real one is never contacted.
        FRESH, STALE = "2026-11-20T16:59:30Z", "2026-11-20T16:30:00Z"  # the fake page clock reads 9:00 am Pacific = 17:00Z

        def feed_body(entries, updated=FRESH):
            live = []
            for cid, e in entries.items():
                q = {}
                if e.get("wait") is not None:
                    q["STANDBY"] = {"waitTime": e["wait"]}
                if e.get("ret"):
                    q["RETURN_TIME"] = {"state": "AVAILABLE", "returnStart": e["ret"][0], "returnEnd": e["ret"][1]}
                live.append({"id": WAIT_IDS[cid], "name": cid, "entityType": "ATTRACTION", "status": e.get("status", "OPERATING"), "lastUpdated": updated, "queue": q})
            return json.dumps({"id": "park", "liveData": live})

        def live_page(entries=None, updated=FRESH, mode="ok", on_visit_day=True):
            """A phone on the visit day (9:00 am Pacific) whose wait feed is answered by this test."""
            ctx = browser.new_context(viewport={"width": 375, "height": 812})
            wire(ctx)
            feed = {"calls": 0}

            def handler(route):
                feed["calls"] += 1
                if mode == "abort":
                    return route.abort()
                if mode == "503":
                    return route.fulfill(status=503, body="unavailable")
                if mode == "garbage":
                    return route.fulfill(status=200, content_type="application/json", body="<html>not json")
                route.fulfill(status=200, content_type="application/json", body=feed_body(entries or {}, updated))

            ctx.route(FEED_RE, handler)
            page = ctx.new_page()
            errs = watch(page)
            page.add_init_script("localStorage.setItem('dd-profile',%s);localStorage.setItem('dd-intro',String(Date.now()));" % json.dumps(json.dumps(PROFILE)))
            if on_visit_day:
                page.clock.install(time="2026-11-20T17:00:00Z")
            page.goto(base)
            page.wait_for_selector(".tabs button", timeout=15000)
            until(page, "() => !!window.A")
            return ctx, page, errs, feed

        ROWS = """() => [...document.querySelectorAll('#view .list .rowwrap')].map(r => ({
            title: r.querySelector('h3').textContent, t: r.querySelector('.t').childNodes[0].textContent.trim(),
            chips: [...r.querySelectorAll('.tag.wait')].map(x => x.textContent), note: (r.querySelector('.waitnote') || {}).textContent || ''}))"""
        KINDS = "() => Object.fromEntries(DD.PLAN.concat(DD.BONUS).map(i => [i.title, {id: i.id, kind: i.kind, ll: i.ll === true}]))"

        def minutes(t):
            m = re.match(r"(\d+):(\d+) (am|pm)", t)
            h = int(m.group(1)) % 12 + (12 if m.group(3) == "pm" else 0)
            return h * 60 + int(m.group(2))

        def day_rows(page):
            page.evaluate("A.tab('day')")
            page.wait_for_timeout(250)
            return page.evaluate(ROWS)

        # 5a. Baseline plan with an empty feed, and pick the stops to test from it.
        ctx, page, errs, feed = live_page({})
        until(page, "() => true")
        page.wait_for_timeout(500)
        base_rows = day_rows(page)
        kinds = page.evaluate(KINDS)
        rides = [i for i, r in enumerate(base_rows) if kinds.get(r["title"], {}).get("kind") == "ride" and not kinds[r["title"]]["ll"]]
        ll_rides = [i for i, r in enumerate(base_rows) if kinds.get(r["title"], {}).get("ll")]
        check("Empty live feed shows no wait chips and no credit link", not any(r["chips"] for r in base_rows) and page.locator("#view a[href='https://themeparks.wiki']").count() == 0)
        check("A successful empty feed does not say waits are unavailable", page.locator("#waitmiss").count() == 0)
        ctx.close()
        i_r, i_d = rides[0], rides[1]
        R, N, DN = base_rows[i_r], base_rows[i_r + 1], base_rows[i_d]
        rid, did = kinds[R["title"]]["id"], kinds[DN["title"]]["id"]
        lid = kinds[base_rows[ll_rides[0]]["title"]]["id"] if ll_rides else None
        print(f"      (live test uses ride={rid}, next stop={N['title']}, down={did}, lightning={lid})")

        entries = {rid: {"wait": 45}, did: {"status": "DOWN"}}
        if lid:
            entries[lid] = {"wait": 20, "ret": ("2026-11-20T14:40:00-08:00", "2026-11-20T15:40:00-08:00")}
        ctx, page, errs, feed = live_page(entries)
        until(page, "() => !!window.A")
        page.evaluate("A.tab('day')")
        until(page, "() => !!document.querySelector('#view .tag.wait')")
        rows = page.evaluate(ROWS)
        by = {r["title"]: r for r in rows}
        check("A ride shows its live wait as a chip", by[R["title"]]["chips"] == ["45 min wait"], str(by[R["title"]]["chips"]))
        check("A ride that is down shows 'Down right now' and a note about Later or Skip", by[DN["title"]]["chips"] == ["Down right now"] and "Later" in by[DN["title"]]["note"] and "Skip" in by[DN["title"]]["note"], str(by[DN["title"]]))
        if lid:
            check("A Lightning Lane ride shows its next return time", by[base_rows[ll_rides[0]]["title"]]["chips"] == ["Lightning Lane return 2:40 pm"], str(by[base_rows[ll_rides[0]]["title"]]["chips"]))
        n_live = next(r for r in rows if r["title"] == N["title"])
        check("The plan uses the live wait: the next stop starts later than with no live data", minutes(n_live["t"]) > minutes(N["t"]), f"{N['t']} -> {n_live['t']}")
        check("The Day tab credits ThemeParks.wiki with a link", page.locator("#view a[href='https://themeparks.wiki']", has_text="Powered by ThemeParks.wiki").count() == 1)
        page.evaluate("A.tab('settings')")
        page.wait_for_timeout(200)
        check("Settings has the Live wait times switch (on) and the credit link", page.locator("#liveWaits").is_checked() and page.locator("#view a[href='https://themeparks.wiki']").count() == 1)
        if st2["cdn_offline"]:
            print("SKIP  Map pin sheet shows the wait  (no network to the CDN)")
        else:
            page.evaluate("A.tab('map')")
            page.wait_for_timeout(500)
            page.evaluate("id => A.mapSel(id)", rid)
            page.wait_for_timeout(300)
            check("The Map pin sheet shows the wait", "45 min wait" in page.locator("#sheet").inner_text(), page.locator("#sheet").inner_text()[:80])
        page.evaluate("A.tab('now')")
        page.wait_for_timeout(250)
        check("The Now tab shows the wait on the current stop or the ones after it", page.locator("#view .tag.wait").count() >= 1)
        check("The page asked for the feed once, not repeatedly", feed["calls"] == 1, str(feed["calls"]))
        # Switch off: chips, credit and the longer plan all go away. Switch on: they return from what was already fetched.
        page.evaluate("A.tab('settings')")
        page.wait_for_timeout(200)
        page.locator("#liveWaits").uncheck()
        page.wait_for_timeout(250)
        off_rows = day_rows(page)
        off_n = next(r for r in off_rows if r["title"] == N["title"])
        check("Switching live waits off hides every wait, the credit and the live plan", not any(r["chips"] or r["note"] for r in off_rows) and page.locator("#view a[href='https://themeparks.wiki']").count() == 0 and off_n["t"] == N["t"], f"{off_n['t']} vs {N['t']}")
        check("The switch is saved with the other phone settings", page.evaluate("JSON.parse(localStorage.getItem('dd-local')).liveWaits") is False)
        page.evaluate("A.tab('settings')")
        page.wait_for_timeout(200)
        page.locator("#liveWaits").check()
        page.wait_for_timeout(250)
        check("Switching live waits back on shows them again", any(r["chips"] for r in day_rows(page)))
        check("No console or page errors with live waits on", not [e for e in errs if not (st2["cdn_offline"] and "cdnjs" in e)], "; ".join(errs[:3]))
        ctx.close()

        # 5b. Old data counts as missing.
        ctx, page, errs, feed = live_page(entries, updated=STALE)
        page.wait_for_timeout(600)
        check("Data older than 15 minutes is not shown or used", feed["calls"] >= 1 and not any(r["chips"] for r in day_rows(page)) and next(r for r in page.evaluate(ROWS) if r["title"] == N["title"])["t"] == N["t"])
        ctx.close()

        # 5c. The feed failing in each way leaves the app quiet and unchanged.
        for mode in ("garbage", "503", "abort"):
            ctx, page, errs, feed = live_page(entries, mode=mode)
            page.wait_for_timeout(600)
            rows = day_rows(page)
            # The browser itself logs a line for a failed request; that is not an app error, so it is the only thing allowed through.
            real = [e for e in errs if "Failed to load resource" not in e and not (st2["cdn_offline"] and "cdnjs" in e)]
            same = [(r["title"], r["t"]) for r in rows] == [(r["title"], r["t"]) for r in base_rows]
            check(f"Feed failure ({mode}): no wait shown, plan unchanged, no errors", feed["calls"] >= 1 and not any(r["chips"] for r in rows) and same and not real and (mode != "garbage" or not errs) and page.locator("#waitmiss").inner_text().startswith("Waits unavailable"), "; ".join(errs[:3]))
            ctx.close()

        # 5d. Not the visit day: the feed is never asked.
        ctx, page, errs, feed = live_page(entries, on_visit_day=False)
        page.wait_for_timeout(800)
        check("No feed request on a day that is not the visit day", feed["calls"] == 0, str(feed["calls"]))
        ctx.close()

        # 6. California Adventure and park hopping.
        def park_page(profile, entries=None, visit_day=False):
            ctx = browser.new_context(viewport={"width": 375, "height": 812})
            wire(ctx)
            feed = {"urls": []}

            def handler(route):
                feed["urls"].append(route.request.url)
                route.fulfill(status=200, content_type="application/json", body=feed_body(entries or {}))

            ctx.route(FEED_RE, handler)
            page = ctx.new_page()
            errs = watch(page)
            page.add_init_script("localStorage.setItem('dd-profile',%s);localStorage.setItem('dd-intro',String(Date.now()));" % json.dumps(json.dumps(profile)))
            if visit_day:
                page.clock.install(time="2026-11-20T17:00:00Z")
            page.goto(base)
            page.wait_for_selector(".tabs button", timeout=15000)
            until(page, "() => !!window.A")
            page.evaluate("() => { try { document.querySelector('#intro, .intro')?.remove(); } catch (e) {} }")
            return ctx, page, errs, feed

        # Each Day tab row with its stop id, park and start time. Phone to-dos are left out: they happen wherever you stand.
        PARK_ROWS = """() => { const byTitle = {}; DD.PLAN.concat(DD.BONUS).forEach(i => { byTitle[i.title] = i; });
            return [...document.querySelectorAll('#view .list .rowwrap')].map(r => { const it = byTitle[r.querySelector('h3').textContent];
              return { id: it.id, kind: it.kind, park: DD.parkOf(it.land), t: r.querySelector('.t').childNodes[0].textContent.trim(), walk: (r.querySelector('.t small') || {}).textContent || '' }; }); }"""
        OLD_PLAN = ["gate", "ll1", "matterhorn", "smallworld", "carrousel", "dumbo", "royalhall", "lunch", "nap", "mickeyhouse", "runaway", "gadget", "castlewalk", "buzz", "autopia", "ll3", "ll2", "dinner", "lastlook", "exit"]  # PROFILE's plan before park hopping existed (commit c4ddad1)
        HOP = dict(PROFILE, hop={"to": "dca", "at": 780}, mustDo=["matterhorn", "rsr"])
        DCA = dict(PROFILE, park="dca", mustDo=["tsmm"])

        ctx, page, errs, feed = park_page(PROFILE)
        check("A plan saved before park hopping gives the same day as before", page.evaluate("DD.PLAN.map(x => x.id)") == OLD_PLAN, str(page.evaluate("DD.PLAN.map(x => x.id)")))
        check("Saved answers without the hopping fields read as one park all day", page.evaluate("p => DD.SECOND === null && JSON.stringify(DDK.build(p).PLAN.map(x => x.id)) === JSON.stringify(DDK.build(Object.assign({}, p, {hop: {to: '', at: null}})).PLAN.map(x => x.id))", PROFILE))
        bad = page.evaluate("""() => { const out = [];
            const check = p => { try { DDK.checkProfile(p); return 'ok'; } catch (e) { return 'rejected'; } };
            out.push(check(Object.assign({}, DD.PROFILE, {park: 'epcot'})), check(Object.assign({}, DD.PROFILE, {hop: {to: 'disneyland', at: null}})), check(Object.assign({}, DD.PROFILE, {hop: {to: 'dca', at: 'noon'}})), check(Object.assign({}, DD.PROFILE, {park: 'constructor'})), check(Object.assign({}, DD.PROFILE, {hop: {to: '__proto__', at: null}})));
            return out; }""")
        check("Saved answers naming an unknown park, a hop to the same park or a bad hop time are rejected", bad == ["rejected"] * 5, str(bad))
        dca_items = page.evaluate("DDK.CATALOG.filter(c => DDK.parkOf(c.land) === 'dca').map(c => ({id: c.id, kind: c.kind, link: c.link || '', h: c.minInches || 0}))")
        check("California Adventure has 26 or more rides, shows and meets, each linked to its disneyland.com page",
              len([c for c in dca_items if c["kind"] != "break"]) >= 26 and all(c["link"].startswith("https://disneyland.disney.go.com/") and "disney-california-adventure" in c["link"] for c in dca_items), str(len(dca_items)))
        ctx.close()

        # A day hopping from Disneyland to California Adventure at about 1:00 pm.
        ctx, page, errs, feed = park_page(HOP)
        page.evaluate("A.tab('day')")
        page.wait_for_timeout(300)
        rows = page.evaluate(PARK_ROWS)
        ids = [r["id"] for r in rows]
        hop_i = ids.index("hop") if "hop" in ids else -1
        walking = [r for r in rows if r["kind"] != "task"]
        before = [r["park"] for r in walking[:walking.index(rows[hop_i])]] if hop_i >= 0 else []
        after = [r["park"] for r in walking[walking.index(rows[hop_i]) + 1:]] if hop_i >= 0 else []
        check("A hopping day has one hop", ids.count("hop") == 1, str(ids))
        check("Every stop before the hop is in Disneyland and every stop after it is in California Adventure", before and after and set(before) == {"disneyland"} and set(after) == {"dca"}, f"{before} | {after}")
        check("The hop happens near the chosen time (1:00 pm)", hop_i >= 0 and 12 * 60 + 30 <= minutes(rows[hop_i]["t"]) <= 14 * 60, rows[hop_i]["t"] if hop_i >= 0 else "none")
        check("The hop counts the walk across the Esplanade", hop_i >= 0 and "walk" in rows[hop_i]["walk"] and int(rows[hop_i]["walk"].split()[0]) >= 10, rows[hop_i]["walk"] if hop_i >= 0 else "")
        check("Both must-dos are in the plan, one in each park", {"matterhorn", "rsr"} <= set(ids))
        check("The header names both parks and the map title says Disneyland Resort", "Disneyland and California Adventure" in page.locator("#eyebrow").text_content() and page.locator(".maptitle .eyebrow").text_content() == "Disneyland Resort")
        added = page.evaluate("""() => { const pk = id => DD.parkOf(DD.BONUS.concat(DD.PLAN).find(i => i.id === id).land);
            const a = DD.BONUS.find(b => pk(b.id) === 'dca' && !b.minInches), b = DD.BONUS.find(x => pk(x.id) === 'disneyland' && !x.minInches);
            A.add(a.id); A.add(b.id); const st = JSON.parse(localStorage.getItem('dd-state')), h = st.order.indexOf('hop');
            return { dca: st.order.indexOf(a.id) > h, dl: st.order.indexOf(b.id) < h }; }""")
        check("Adding a stop puts it in its own park's part of the day", added == {"dca": True, "dl": True}, str(added))
        page.evaluate("A.swapModal('rsr')")
        page.wait_for_timeout(300)
        swap_parks = page.evaluate("() => { const byTitle = {}; DD.PLAN.concat(DD.BONUS).forEach(i => { byTitle[i.title] = i; }); return [...new Set([...document.querySelectorAll('#modal .cand .ctitle')].map(e => DD.parkOf(byTitle[e.textContent].land)))]; }")
        check("Swap offers stops in the same park first on a hopping day", swap_parks == ["dca"], str(swap_parks))
        chip = page.locator("#modal .fchip", has_text="In Disneyland")
        check("Swap has an optional filter for the other park", chip.count() == 1)
        chip.click(); page.wait_for_timeout(300)
        other = page.evaluate("() => { const byTitle = {}; DD.PLAN.concat(DD.BONUS).forEach(i => { byTitle[i.title] = i; }); const c = [...document.querySelectorAll('#modal .cand:not([disabled]) .ctitle')].map(e => byTitle[e.textContent]); return { parks: [...new Set(c.map(i => DD.parkOf(i.land)))], pick: ([...document.querySelectorAll('#modal .cand.fit .ctitle')].map(e => byTitle[e.textContent]).find(i => !DD.PLAN.some(p => p.id === i.id)) || {}).id }; }")
        check("The other-park filter shows only the other park's stops", other["parks"] == ["disneyland"] and bool(other["pick"]), str(other))
        page.evaluate(f"A.swapTo('rsr', '{other['pick']}')"); page.wait_for_timeout(300)
        crossed = page.evaluate(f"""() => {{ const byTitle = {{}}; DD.PLAN.concat(DD.BONUS).forEach(i => {{ byTitle[i.title] = i; }}); A.tab('day');
            const ids = [...document.querySelectorAll('#view .list .rowwrap h3')].map(h => (byTitle[h.textContent] || {{}}).id), st = JSON.parse(localStorage.getItem('dd-state'));
            return {{ before: ids.indexOf('{other['pick']}') >= 0 && ids.indexOf('{other['pick']}') < ids.indexOf('hop'), skipped: st.statuses.rsr === 'skipped' }}; }}""")
        check("A swap across parks moves the new stop into its own park's part of the day", crossed == {"before": True, "skipped": True}, str(crossed))
        page.evaluate(f"A.undo('rsr'); A.remove('{other['pick']}')")
        moved = page.evaluate("""() => { A.llReturn('monsters', '9:30-10:30'); A.llReturn('smallworld', '4:00-5:00'); A.skip('hop');
            const byTitle = {}; DD.PLAN.concat(DD.BONUS).forEach(i => { byTitle[i.title] = i; }); A.tab('day');
            const ids = [...document.querySelectorAll('#view .list .rowwrap h3')].map(h => byTitle[h.textContent].id), h = ids.indexOf('hop');
            const st = JSON.parse(localStorage.getItem('dd-state'));
            return { smallworld: ids.indexOf('smallworld') > h, hopKept: h >= 0 && st.statuses.hop !== 'skipped' }; }""")
        check("A Disneyland return time after the hop is kept where the window puts it", moved["smallworld"], str(moved))
        cross = page.evaluate("() => { const r = [...document.querySelectorAll('#view .list .rowwrap')].find(x => x.querySelector('h3').textContent.startsWith('Monsters')), s = [...document.querySelectorAll('#view .list .rowwrap')].find(x => x.querySelector('h3').textContent.includes('small world')); return r && s ? { tag: r.textContent.includes('walk across') && s.textContent.includes('In Disneyland, walk across'), t: r.querySelector('.t').childNodes[0].textContent.trim() } : null; }")
        check("Return times in the other park are kept and flagged as a walk across, both ways", cross is not None and cross["tag"] and minutes(cross["t"]) < 11 * 60, str(cross))
        check("The hop cannot be skipped", moved["hopKept"] and page.evaluate("A.openRow('hop'), !document.querySelector('.rowwrap.open .dx').textContent.includes('Skip')"), str(moved))
        ghost = page.evaluate("""() => { const pk = id => DD.parkOf(DD.PLAN.concat(DD.BONUS).find(i => i.id === id).land);
            const order = JSON.parse(localStorage.getItem('dd-state')).order; const g = DD.BONUS.find(b => pk(b.id) === 'dca' && DD.GEO[b.id] && !order.includes(b.id)); A.tab('map'); A.mapSel(g.id); return g.id; }""")
        page.wait_for_timeout(600)
        opts = page.evaluate("id => { const s = document.querySelector('#sheet select.swap'); return s ? [...s.options].slice(1).map(o => (o.parentElement.tagName === 'OPTGROUP' ? 'group:' : '') + DD.parkOf(DD.PLAN.find(i => i.id === o.value).land)) : null; }", ghost)
        check("The map's swap list puts the same park first and the other park in its own group", opts is not None and set(opts) == {"dca", "group:disneyland"} and opts.index("group:disneyland") > max(i for i, x in enumerate(opts) if x == "dca"), str(opts))
        page.evaluate("A.mapSel(null)")
        page.evaluate("A.tab('map')")
        page.wait_for_timeout(1200)
        pins = page.evaluate("() => ({ rsr: !!DD.GEO.rsr, matterhorn: !!DD.GEO.matterhorn, hop: !!DD.GEO.hop, markers: document.querySelectorAll('.leaflet-marker-icon.pinwrap').length })")
        check("The map has pins in both parks and at the hop", pins["rsr"] and pins["matterhorn"] and pins["hop"] and pins["markers"] > 20, str(pins))
        for tab in ("now", "family", "settings"):
            page.evaluate("t => A.tab(t)", tab)
            page.wait_for_timeout(200)
        check("No console or page errors on a hopping day", not [e for e in errs if not (st2["cdn_offline"] and "cdnjs" in e)], "; ".join(errs[:3]))
        ctx.close()

        # Live waits on a hopping visit day: one feed per park, and California Adventure rides show their waits.
        ctx, page, errs, feed = park_page(HOP, entries={"rsr": {"wait": 75}, "matterhorn": {"wait": 20}}, visit_day=True)
        page.evaluate("A.tab('day')")
        page.wait_for_timeout(600)
        chips = page.evaluate("() => Object.fromEntries([...document.querySelectorAll('#view .list .rowwrap')].map(r => [r.querySelector('h3').textContent, [...r.querySelectorAll('.tag.wait')].map(x => x.textContent)]))")
        urls = feed["urls"]
        check("A hopping visit day asks each park's feed once", len(urls) == 2 and any("7340550b" in u for u in urls) and any("832fcd51" in u for u in urls), str(urls))
        check("A California Adventure ride shows its live wait", chips.get("Radiator Springs Racers") == ["75 min wait"], str(chips.get("Radiator Springs Racers")))
        check("A Disneyland ride still shows its live wait on a hopping day", chips.get("Matterhorn Bobsleds") == ["20 min wait"], str(chips.get("Matterhorn Bobsleds")))
        ctx.close()

        # A California Adventure day: nothing from Disneyland, and no Disneyland-only wording.
        ctx, page, errs, feed = park_page(DCA)
        page.evaluate("A.tab('day')")
        page.wait_for_timeout(300)
        lands = page.evaluate("[...new Set(DD.PLAN.concat(DD.BONUS).map(i => DD.parkOf(i.land)))]")
        txt = ""
        for tab in ("now", "day", "family", "settings"):
            page.evaluate("t => A.tab(t)", tab)
            page.wait_for_timeout(200)
            txt += page.locator("#view").inner_text() + "\n"
        txt += page.evaluate("DD.PLAN.map(i => i.title + ' ' + (i.note || '')).join(' ')")
        wrong = [w for w in ("Disneyland Park", "Main Street", "City Hall", "Toontown", "Matterhorn", "Plaza Inn") if w in txt]
        check("A California Adventure day only has California Adventure stops", lands == ["dca"], str(lands))
        check("A California Adventure day never names Disneyland Park or its lands", not wrong and "Disney California Adventure Park" in page.locator("#eyebrow").text_content(), str(wrong))
        page.evaluate("A.tab('map')")
        page.wait_for_timeout(800)
        check("No console or page errors on a California Adventure day", not [e for e in errs if not (st2["cdn_offline"] and "cdnjs" in e)], "; ".join(errs[:3]))
        ctx.close()

        # Setup: start in California Adventure, hop to Disneyland, let the planner choose when.
        ctx = browser.new_context(viewport={"width": 375, "height": 812})
        wire(ctx)
        page = ctx.new_page()
        errs = watch(page)
        page.goto(base + "?setup")
        page.wait_for_selector("[data-k=park]", timeout=15000)
        page.select_option("[data-k=park]", "dca")
        page.locator("[data-hop]").check()
        page.wait_for_timeout(150)
        check("Setup offers a time to switch parks, defaulting to the planner's choice", page.locator("[data-k='hop.at']").count() == 1 and page.input_value("[data-k='hop.at']") == "")
        page.fill("[data-k=date]", "2027-03-15")
        saw_parks = []
        saw_alg = False
        saw_book = False
        for _ in range(8):
            if page.locator("[data-k='people.0.name']").count():
                page.fill("[data-k='people.0.name']", "Ana")
                saw_alg = page.locator("[data-alg='0:egg']").count() == 1 and page.locator("[data-alg='0:dairy']").count() == 1
            if page.locator("[data-k=lunch]").count():
                saw_book = page.locator("[data-book=place]").count() == 1
            saw_parks += page.locator("#setup .grp.park").all_inner_texts()
            if page.locator("[data-nav=finish]").count():
                page.locator("[data-nav=finish]").click()
                break
            page.locator("[data-nav=next]").click()
            page.wait_for_timeout(120)
        page.wait_for_selector(".tabs button", timeout=15000)
        until(page, "() => !!window.DD")
        check("Setup asks about egg and dairy allergies", saw_alg)
        check("Setup can record a dining reservation", saw_book)
        check("The must-do list shows both parks on a hopping day", saw_parks == ["Disney California Adventure Park", "Disneyland Park"], str(saw_parks))
        got = page.evaluate("({ first: DD.FIRST, second: DD.SECOND, hop: DD.PLAN.some(i => i.id === 'hop'), at: DD.HOP_AT })")
        check("Setup saves a California Adventure start with a hop to Disneyland", got["first"] == "dca" and got["second"] == "disneyland" and got["hop"] and got["at"] is not None, str(got))
        check("No console or page errors in the hopping setup", not [e for e in errs if not (st2["cdn_offline"] and "cdnjs" in e)], "; ".join(errs[:3]))
        ctx.close()

        # Photos on a person, and more than one birthday.
        photo_file = tempfile.NamedTemporaryFile(suffix=".png", delete=False)
        photo_file.write(wide_png())
        photo_file.close()
        ctx = browser.new_context(viewport={"width": 375, "height": 812})
        wire(ctx)
        page = ctx.new_page()
        errs = watch(page)
        page.add_init_script(
            "if(!localStorage.getItem('dd-profile')){localStorage.setItem('dd-profile',%s);localStorage.setItem('dd-intro',String(Date.now()));}"
            % json.dumps(json.dumps(PROFILE))
        )
        page.goto(base)
        page.wait_for_selector(".tabs button", timeout=15000)
        until(page, "() => !!window.A")
        page.evaluate("() => { try { document.querySelector('#intro, .intro')?.remove(); } catch (e) {} }")
        words = page.evaluate("""() => {
          const people = [
            {id:'p1', name:'Sam', kid:false},
            {id:'p2', name:'Calvin', kid:true, age:6, inches:48},
          ];
          const day = Object.assign({}, DD.PROFILE, {people: people});
          const one = DDK.build(Object.assign({}, day, {occasion:{type:'birthday', forId:'p1', label:''}}));
          const two = DDK.build(Object.assign({}, day, {occasion:{type:'birthday', forId:'p1', forIds:['p2','p1'], label:''}}));
          const junk = DDK.build(Object.assign({}, day, {people: people.map(p => Object.assign({}, p, p.id === 'p1' ? {photo:'javascript:alert(1)', birthday:'soon'} : {})), occasion:{type:'none', forId:'all', label:''}}));
          const who = junk.PROFILE.people.find(p => p.id === 'p1');
          return { one: one.OCC.tag, two: two.OCC.tag, title: two.PLAN.find(i => i.id === 'occasion').title, ids: two.OCC.ids, photo: who.photo || '', birthday: who.birthday || '', clean: DDK.cleanPhoto('data:image/svg+xml;base64,AAAA') };
        }""")
        check("An older plan with only forId still names that one birthday", words["one"] == "Sam's birthday", str(words))
        check("Two birthdays read as both names", words["two"] == "Sam & Calvin's birthdays" and words["ids"] == ["p1", "p2"] and "Sam & Calvin's birthdays button" in words["title"], str(words))
        check("A photo that is not a small JPEG is dropped", words["photo"] == "" and words["birthday"] == "" and words["clean"] == "", str(words))
        page.evaluate("A.tab('family')")
        page.wait_for_timeout(200)
        hit = page.locator(".avhit").first.bounding_box()
        check("The family photo button is at least 44px", hit and hit["width"] >= 44 and hit["height"] >= 44, str(hit))
        with page.expect_file_chooser() as picked:
            page.locator(".avhit").first.click()
        picked.value.set_files(photo_file.name)
        until(page, "() => { const i = document.querySelector('.person .av img'); return !!(i && i.naturalWidth >= 96); }")
        saved = page.evaluate("""() => {
          const p = JSON.parse(localStorage.getItem('dd-profile')).people.find(x => x.id === 'p1');
          const st = JSON.parse(localStorage.getItem('dd-state')).profile.people.find(x => x.id === 'p1');
          const img = document.querySelector('.person .av img');
          const c = document.createElement('canvas');
          c.width = img.naturalWidth; c.height = img.naturalHeight;
          const g = c.getContext('2d');
          g.drawImage(img, 0, 0);
          const px = g.getImageData(c.width / 2, c.height / 2, 1, 1).data;
          return { prefix: p.photo.slice(0, 23), n: p.photo.length, same: st.photo === p.photo, w: c.width, h: c.height, r: px[0], g: px[1], b: px[2] };
        }""")
        jpeg = page.evaluate("() => JSON.parse(localStorage.getItem('dd-profile')).people.find(x => x.id === 'p1').photo")
        check("Uploading a photo saves a square JPEG under 40KB on the person and in the shared plan",
              saved["prefix"] == "data:image/jpeg;base64," and saved["n"] <= 40 * 1024 and saved["same"] and saved["w"] == saved["h"] and 96 <= saved["w"] <= 256 and saved["g"] > saved["r"] + 40 and saved["g"] > saved["b"] + 40,
              str(saved))
        page.reload()
        page.wait_for_selector(".tabs button", timeout=15000)
        until(page, "() => !!window.A")
        page.evaluate("() => { try { document.querySelector('#intro, .intro')?.remove(); } catch (e) {} }")
        page.evaluate("A.tab('family')")
        until(page, "() => { const i = document.querySelector('.person .av img'); return !!(i && i.naturalWidth >= 96); }")
        kept = page.evaluate("() => { const p = JSON.parse(localStorage.getItem('dd-profile')).people.find(x => x.id === 'p1'); const i = document.querySelector('.person .av img'); return i && i.getAttribute('src') === p.photo; }")
        check("The photo is still there after a reload", kept)
        page.evaluate("A.tab('now')")
        page.wait_for_timeout(200)
        check("The photo shows anywhere an avatar is drawn", page.evaluate("() => !!document.querySelector('.who .av img')"))
        page.evaluate("A.tab('day')")
        page.wait_for_timeout(150)
        page.evaluate("() => { const row = document.querySelector('#view .rowwrap'); if (row) row.click(); }")
        page.wait_for_timeout(150)
        check("The photo shows on a Day tab chip", page.evaluate("() => !!document.querySelector('.who .av img')"))
        page.evaluate("A.tab('family')")
        page.locator(".person .open").first.click()
        page.wait_for_timeout(100)
        page.locator("input[type=date]").first.fill("2019-04-02")
        page.wait_for_timeout(100)
        check("A birthday date typed on Family is saved on that person", page.evaluate("() => JSON.parse(localStorage.getItem('dd-profile')).people.find(x => x.id === 'p1').birthday") == "2019-04-02")
        page.get_by_role("button", name="Remove photo").click()
        page.wait_for_timeout(150)
        gone = page.evaluate("""() => {
          const p = JSON.parse(localStorage.getItem('dd-profile')).people.find(x => x.id === 'p1');
          const card = document.querySelector('.person');
          return { photo: !p.photo, img: !card.querySelector('img'), letter: card.querySelector('.av b').textContent };
        }""")
        check("Remove photo falls back to the colored initial", gone == {"photo": True, "img": True, "letter": "A"}, str(gone))
        check("No console or page errors while editing a photo", not [e for e in errs if not (st2["cdn_offline"] and "cdnjs" in e) and "Failed to load resource" not in e], "; ".join(errs[:3]))
        ctx.close()

        ctx = browser.new_context(viewport={"width": 375, "height": 812})
        wire(ctx)
        page = ctx.new_page()
        errs = watch(page)
        page.goto(base + "?setup")
        page.wait_for_selector("[data-nav=next]", timeout=15000)
        page.fill("[data-k=date]", "2027-06-01")
        page.locator("[data-nav=next]").click()
        page.wait_for_selector("[data-photo='0']", timeout=10000)
        ph = page.locator("[data-photo='0']").bounding_box()
        check("Setup can add a photo from the person's circle", page.locator("#setupPhoto, [data-photo='0']").count() >= 1 and ph and ph["width"] >= 44 and ph["height"] >= 44, str(ph))
        page.fill("[data-k='people.0.name']", "Sam")
        page.fill("[data-k='people.0.birthday']", "2018-06-01")
        page.locator("[data-add]").click()
        page.fill("[data-k='people.1.name']", "Calvin")
        page.locator("[data-kid='1:1']").click()
        page.wait_for_timeout(100)
        page.select_option("[data-k='people.1.age']", "7")
        for _ in range(4):
            if page.locator("[data-occ=birthday]").count():
                break
            page.locator("[data-nav=next]").click()
            page.wait_for_timeout(120)
        page.locator("[data-occ=birthday]").click()
        page.wait_for_timeout(100)
        page.locator("[data-bday=p1]").click()
        page.locator("[data-bday=p2]").click()
        page.locator("[data-nav=finish]").click()
        page.wait_for_selector(".tabs button", timeout=15000)
        until(page, "() => !!window.DD")
        made = page.evaluate("""() => {
          const p = JSON.parse(localStorage.getItem('dd-profile'));
          return { ids: p.occasion.forIds, forId: p.occasion.forId, tag: DD.OCC.tag, bday: p.people[0].birthday };
        }""")
        check("Setup saves two birthday people and still sets forId", made == {"ids": ["p1", "p2"], "forId": "p1", "tag": "Sam & Calvin's birthdays", "bday": "2018-06-01"}, str(made))
        check("No console or page errors in birthday setup", not [e for e in errs if not (st2["cdn_offline"] and "cdnjs" in e)], "; ".join(errs[:3]))
        ctx.close()

        party = dict(PROFILE, groupName="Test", people=[
            {"id": "p1", "name": "Sam", "kid": False, "photo": jpeg},
            {"id": "p2", "name": "Calvin", "kid": True, "age": 6, "inches": 48},
            {"id": "p3", "name": "Ana", "kid": False},
        ], occasion={"type": "birthday", "forId": "p1", "forIds": ["p1", "p2"], "label": ""})
        ctx = browser.new_context(viewport={"width": 375, "height": 812})
        wire(ctx)
        page = ctx.new_page()
        errs = watch(page)
        page.add_init_script("localStorage.setItem('dd-profile',%s);" % json.dumps(json.dumps(party)))
        page.goto(base + "?intro=hold")
        page.wait_for_selector("#ifam figure.star", timeout=15000)
        finale = page.evaluate("""() => {
          const box = f => { const r = f.getBoundingClientRect(); return {l: r.left, r: r.right, t: r.top, b: r.bottom}; };
          const overlap = (a, b) => a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
          const figs = [...document.querySelectorAll('#ifam figure')].map(f => ({
            who: f.getAttribute('data-who'), star: f.classList.contains('star'),
            x: Math.round(parseFloat(f.style.left)), y: Math.round(parseFloat(f.style.top)),
            tag: (f.querySelector('small') || {}).textContent || '',
            mark: (f.querySelector('.ph b') || {}).textContent || '',
            photo: !!f.querySelector('img'), initial: (f.querySelector('.ini') || {}).textContent || '',
            box: box(f),
          }));
          const stars = figs.filter(f => f.star);
          const rest = figs.filter(f => !f.star);
          return { duo: document.querySelector('#intro').classList.contains('duo'), stars, restHit: rest.some(f => stars.some(s => overlap(f.box, s.box))), starHit: stars.length === 2 && overlap(stars[0].box, stars[1].box) };
        }""")
        stars = finale["stars"]
        placed = len(stars) == 2 and stars[0]["who"] == "p1" and stars[0]["x"] == 38 and stars[0]["y"] == 22 and stars[0]["photo"] and stars[0]["tag"] == "birthday" and stars[0]["mark"] == "★" and stars[1]["who"] == "p2" and stars[1]["x"] == 62 and stars[1]["y"] == 22 and not stars[1]["photo"] and stars[1]["initial"] == "C" and stars[1]["tag"] == "birthday" and stars[1]["mark"] == "★"
        check("Both birthday people get finale fireworks near the middle", finale["duo"] and placed and not finale["starHit"] and not finale["restHit"], str(finale))
        check("No console or page errors during the intro", not [e for e in errs if not (st2["cdn_offline"] and "cdnjs" in e)], "; ".join(errs[:3]))
        ctx.close()
        Path(photo_file.name).unlink(missing_ok=True)

        fam = dict(PROFILE, date="2026-12-04", multiPass=True, people=[
            {"id": "p1", "name": "Aaron", "kid": False},
            {"id": "p2", "name": "Paula", "kid": False},
            {"id": "p3", "name": "Sky", "kid": True, "age": 6, "inches": 43},
            {"id": "p4", "name": "Lane", "kid": True, "age": 4, "inches": 39},
            {"id": "p5", "name": "Calvin", "kid": True, "age": 1, "inches": 30, "allergies": ["egg", "dairy"]},
        ])
        ctx = browser.new_context(viewport={"width": 390, "height": 844})
        wire(ctx)
        page = ctx.new_page()
        errs = watch(page)
        page.add_init_script("localStorage.setItem('dd-profile',%s);localStorage.setItem('dd-intro',String(Date.now()));" % json.dumps(json.dumps(fam)))
        page.goto(base)
        page.wait_for_selector(".tabs button", timeout=15000)
        until(page, "() => !!window.A")
        info = page.evaluate("""() => {
          const people = DD.ALL.map(id => Object.assign({ id: id }, DD.PEOPLE[id]));
          const find = id => DD.PLAN.concat(DD.BONUS).find(i => i.id === id);
          const auto = DDParty.ridePlan(find('autopia'), people);
          const indy = DDParty.ridePlan(find('indy'), people);
          const fri = DDK.showsOn('2026-12-04').find(s => s.id === 'h-parade').times;
          const sat = DDK.showsOn('2026-12-05').find(s => s.id === 'h-parade').times;
          const groups = {};
          DD.PLAN.concat(DD.BONUS).forEach(i => { const g = (DD.CHAR_GROUP && DD.CHAR_GROUP[i.id]) || i.group; if (g) groups[g] = true; });
          const places = (DD.PLACES || []).map(p => p.kind);
          const dcaP = Object.assign({}, DD.PROFILE, { park: 'dca', date: '2026-12-05' });
          const dca = DDK.build(dcaP);
          const both = dca.PLAN.concat(dca.BONUS).concat(DD.PLAN).concat(DD.BONUS);
          const has = (day, id) => day.PLAN.concat(day.BONUS).some(b => b.id === id);
          const marvel = (DD.CHARACTERS || []).concat(dca.CHARACTERS || []).some(c => c.group === 'marvel') || both.some(i => i.group === 'marvel');
          const timed = both.some(b => b.character && b.window);
          return { auto: auto.conflict, indy: indy.tooShort.length, fri: fri, sat: sat, groups: Object.keys(groups).sort(),
            care: places.indexOf('care') >= 0, aid: places.indexOf('aid') >= 0, wc: places.filter(k => k === 'restroom').length,
            santa: has(DD, 'ch-santa'), mickey: has(DD, 'ch-mickey'), aurora: has(DD, 'ch-aurora'), woody: has(DD, 'ch-woody'),
            jessie: has(dca, 'ch-jessie'), elsa: has(dca, 'ch-elsa'), olaf: (DD.CHARACTERS || []).some(c => c.id === 'ch-olaf' && !(c.spots || []).length),
            url: DD.CHAR_DAY_URL, timed: timed, marvel: marvel };
        }""")
        check("Autopia tells the two adults to ride one child at a time", "one child at a time" in info["auto"], info["auto"])
        check("Indiana Jones counts every child as too short", info["indy"] == 3, str(info["indy"]))
        check("December 4 parade stays at 3:15 and 5:30", info["fri"] == [15 * 60 + 15, 17 * 60 + 30], str(info["fri"]))
        check("December 5 parade uses the 12:45 and 3:00 times", info["sat"] == [12 * 60 + 45, 15 * 60], str(info["sat"]))
        check("Friday can add Mickey, a princess, Woody, and Santa, Saturday can add Jessie and Elsa, and Marvel is absent", info["mickey"] and info["aurora"] and info["woody"] and info["santa"] and info["jessie"] and info["elsa"] and not info["marvel"], str(info))
        check("Character stops store areas, not clock times, and the day link is dated", info["olaf"] and not info["timed"] and info["url"] == "https://thishappyplace.com/characters?date=2026-12-04", str(info))
        check("Baby care, first aid and restroom pins are in the day", info["care"] and info["aid"] and info["wc"] >= 8, str(info))
        check("Santa can be added on December 4", info["santa"])
        page.evaluate("A.tab('day')")
        page.evaluate("A.openRow('matterhorn')")
        page.wait_for_timeout(150)
        chips = page.evaluate("""() => [...document.querySelectorAll('.rowwrap.open .whochip')].map(b => ({ name: (b.querySelector('span:not(.av)') || {}).textContent || '', no: b.classList.contains('no') }))""")
        by = {c["name"]: c["no"] for c in chips}
        check("Ride cards cross off the children who are too short and keep the one who is tall enough", by.get("Sky") is False and by.get("Lane") is True and by.get("Calvin") is True, str(chips))
        page.evaluate("""() => { const id = 'matterhorn'; document.getElementById('llwin-' + id).value = '2:15-3:15'; document.getElementById('llbook-' + id).value = '9:10 am'; A.llSave(id); }""")
        page.evaluate("A.tab('now')")
        page.wait_for_timeout(150)
        check("A show says when to leave", "Leave by" in page.locator("#view").inner_text() and "3:15 pm" in page.locator("#view").inner_text())
        page.wait_for_timeout(150)
        banner = page.locator("#llbanner").inner_text()
        check("The Lightning Lane banner names when the next booking opens", "Open the Disneyland app to book next" in banner and "11:10 am" in banner, banner[:200])
        page.evaluate("A.tab('tickets')")
        page.wait_for_timeout(200)
        shot = tempfile.NamedTemporaryFile(suffix=".png", delete=False)
        shot.write(PNG)
        shot.close()
        page.locator("#view input[type=file]").first.set_input_files(shot.name)
        until(page, "() => document.body.innerText.indexOf('QR saved') >= 0")
        stored = page.evaluate("""async () => {
          const st = localStorage.getItem('dd-state') || '';
          const rows = await DDTickets.all();
          const raw = await new Promise((ok, fail) => {
            const req = indexedDB.open('dd-tickets');
            req.onsuccess = () => {
              const db = req.result;
              const tx = db.transaction('shots', 'readonly');
              const g = tx.objectStore('shots').get(rows[0].id);
              g.onsuccess = () => { db.close(); ok(g.result); };
              g.onerror = () => fail(g.error);
            };
            req.onerror = () => fail(req.error);
          });
          const city = (DD.PLACES || []).some(p => p.title === 'City Hall Restrooms' && p.osm);
          return { leaked: st.indexOf('image/') >= 0, n: rows.length, size: rows[0] && rows[0].blob ? rows[0].blob.size : 0,
            locked: !!(raw && raw.data && !raw.blob), city: city };
        }""")
        check("A ticket screenshot stays in the on-phone store and out of the shared plan", stored["n"] == 1 and stored["size"] > 20 and not stored["leaked"] and stored["locked"], str(stored))
        check("Restrooms include the OpenStreetMap City Hall pin", stored["city"])
        page.locator("button", has_text="Full screen QR").click()
        page.wait_for_timeout(200)
        check("The ticket opens full screen with a brightness hint", page.locator("#qrfull").is_visible() and "brightness" in page.locator("#qrfull").inner_text())
        page.evaluate("A.ticketClose()")
        page.evaluate("A.tab('family')")
        page.wait_for_timeout(200)
        fam_ui = page.evaluate("""() => {
          const t = document.getElementById('view').innerText;
          return { mickey: t.indexOf('Mickey Mouse') >= 0, elsa: t.indexOf('Elsa') >= 0, santa: t.indexOf('Santa Claus') >= 0,
            sulley: t.indexOf('Sulley') >= 0, olaf: t.indexOf('Olaf') >= 0,
            times: [...document.querySelectorAll('#view a')].some(a => a.textContent === "Today's times"),
            hero: /Spider-Man|Iron Man|Black Panther/.test(t) };
        }""")
        check("Family lists Mickey, Elsa, Santa, Sulley, and Olaf, with no Marvel name and no times before the visit", fam_ui["mickey"] and fam_ui["elsa"] and fam_ui["santa"] and fam_ui["sulley"] and fam_ui["olaf"] and not fam_ui["times"] and not fam_ui["hero"], str(fam_ui))
        page.evaluate("A.tab('eat')")
        page.wait_for_timeout(200)
        eat_ui = page.evaluate("""() => {
          const card = document.querySelector('.eatcard');
          const before = card && !card.classList.contains('open');
          const sub = card ? card.querySelector('.sub').textContent : '';
          card.querySelector('.ehdmain').click();
          const opened = document.querySelector('.eatcard').classList.contains('open');
          const name = document.querySelector('.eatcard.open li b').textContent;
          document.querySelector('.eatcard.open li .btn.icon').click();
          const st = JSON.parse(localStorage.getItem('dd-state'));
          const keys = Object.keys(st.itemFav || {});
          A.eatSet('kind', 'favorites');
          const favText = document.getElementById('view').innerText;
          const placeHeart = !!document.querySelector('.eatcard .ehd .btn.icon');
          return { before, opened, sub, name, keys, favText: favText.indexOf(name) >= 0, placeHeart, n: document.querySelectorAll('.eatcard').length };
        }""")
        check("Eat cards start closed and show the Calvin count", eat_ui["before"] and eat_ui["opened"] and "safe for Calvin" in eat_ui["sub"] and "favorite" in eat_ui["sub"], str(eat_ui))
        check("A menu heart is saved in the plan and the Favorites chip keeps that item", eat_ui["keys"] and eat_ui["favText"] and eat_ui["placeHeart"] and eat_ui["n"] >= 1, str(eat_ui))
        page.evaluate("A.tab('map')")
        page.wait_for_selector("#mapfilt", timeout=10000)
        page.locator("#mapfilt").click()
        page.wait_for_timeout(200)
        map_ui = page.evaluate("""() => {
          const btn = document.getElementById('mapfilt');
          const sheet = document.getElementById('mapsheet');
          const text = sheet ? sheet.innerText : '';
          const svg = btn ? btn.innerHTML : '';
          return { label: btn && btn.getAttribute('aria-label'), plug: svg.indexOf('M8 4h3v6') >= 0,
            rides: text.indexOf('Rides') >= 0, dining: text.indexOf('Dining') >= 0, snacks: text.indexOf('Snacks') >= 0,
            shows: text.indexOf('Shows and characters') >= 0, wc: text.indexOf('Restrooms') >= 0,
            care: text.indexOf('Baby care and first aid') >= 0, calvin: text.indexOf('Safe for Calvin') >= 0,
            fav: text.indexOf('Favorites') >= 0, near: text.toLowerCase().indexOf('near me') >= 0, walk: text.indexOf('walking minutes') >= 0 };
        }""")
        check("The map filter is a filter icon and lists every layer plus Near me", map_ui["label"] == "Filter the map" and not map_ui["plug"] and map_ui["rides"] and map_ui["dining"] and map_ui["snacks"] and map_ui["shows"] and map_ui["wc"] and map_ui["care"] and map_ui["calvin"] and map_ui["fav"] and map_ui["near"] and map_ui["walk"], str(map_ui))
        check("No console or page errors on the new park-day tools", not [e for e in errs if "Failed to load resource" not in e and "cdnjs" not in e], "; ".join(errs[:3]))
        Path(shot.name).unlink(missing_ok=True)
        ctx.close()

        browser.close()
    srv.shutdown()

    check("No supabase.co requests were made", len(DB_CALLS) == 0, f"{len(DB_CALLS)} calls: {DB_CALLS[:3]}")
    elapsed = time.time() - START
    check("Finished under 90 seconds", elapsed < 90, f"{elapsed:.1f}s")
    failed = RESULTS.count(False)
    print(f"\n{len(RESULTS) - failed}/{len(RESULTS)} checks passed in {elapsed:.1f}s")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
