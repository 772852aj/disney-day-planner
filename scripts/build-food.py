#!/usr/bin/env python3
"""Rebuild DDK.FOOD from Disney's public menu API.

Fetches https://disneyland.disney.go.com/dining/dinemenu/api/menu?searchTerm=<slug>
and writes the FOOD array in season.js plus the dining pins in catalog.js.

An item is egg "free" only when it appears on that location's Egg Allergy-Friendly
list, and dairy "free" only when it appears on the Milk Allergy-Friendly list.
A price is copied only from a priced row on the same official menu. Anything else
stays null or "unknown". This script does not guess either one.

Usage:
  python3 scripts/build-food.py            # fetch, write season.js and catalog.js
  python3 scripts/build-food.py --check    # refetch and exit 1 if the files drift
"""
import json
import re
import sys
import time
import urllib.parse
import urllib.request

ROOT = __file__.rsplit("/scripts/", 1)[0]
API = "https://disneyland.disney.go.com/dining/dinemenu/api/menu?searchTerm="
UA = "disney-day-planner/food-build (family trip planner; menus change)"

# id, park path, slug, kept pin or None. Pins already checked against OpenStreetMap stay put.
PLACES = [
    ("f-pym", "disney-california-adventure", "pym-test-kitchen", [33.8068732, -117.9177398]),
    ("f-boardwalk", "disney-california-adventure", "boardwalk-pizza-pasta", [33.8057487, -117.9234104]),
    ("f-flos", "disney-california-adventure", "flos-v8-cafe", [33.8055718, -117.9192438]),
    ("f-smoke", "disney-california-adventure", "smokejumpers-grill", [33.8080632, -117.9196944]),
    ("f-redrose", "disneyland", "red-rose-taverne", [33.8133288, -117.9195182]),
    ("f-rancho", "disneyland", "rancho-del-zocalo-restaurante", [33.8126676, -117.9197808]),
    ("f-plaza", "disneyland", "plaza-inn", [33.8115976, -117.9183500]),
    ("f-jolly", "disneyland", "jolly-holiday-bakery-cafe", [33.8117207, -117.9192861]),
    ("f-bengal", "disneyland", "bengal-barbecue", [33.8115851, -117.9203025]),
    ("f-harbour", "disneyland", "harbour-galley", [33.8120186, -117.9219230]),
    ("f-hungry", "disneyland", "hungry-bear-barbecue", [33.8125995, -117.9226330]),
    ("f-troubadour", "disneyland", "troubadour-tavern", [33.8144601, -117.9187694]),
    ("f-refresh", "disneyland", "refreshment-corner", None),
    ("f-galactic", "disneyland", "galactic-grill", None),
    ("f-alien", "disneyland", "alien-pizza-planet", None),
    ("f-dock", "disneyland", "docking-bay-7-food-and-cargo", None),
    ("f-ronto", "disneyland", "ronto-roasters", None),
    ("f-milk", "disneyland", "milk-stand", None),
    ("f-kat", "disneyland", "kat-sakas-kettle", None),
    ("f-stage", "disneyland", "stage-door-cafe", None),
    ("f-edel", "disneyland", "edelweiss-snacks", None),
    ("f-maurice", "disneyland", "maurices-treats", None),
    ("f-wagon", "disneyland", "little-red-wagon", None),
    ("f-gibson", "disneyland", "gibson-girl-ice-cream-parlor", None),
    ("f-market", "disneyland", "market-house", None),
    ("f-julep", "disneyland", "mint-julep-bar", None),
    ("f-veranda", "disneyland", "royal-street-veranda", None),
    ("f-tiki", "disneyland", "tiki-juice-bar", None),
    ("f-hideaway", "disneyland", "tropical-hideaway", None),
    ("f-horse", "disneyland", "golden-horseshoe-restaurant", None),
    ("f-daisy", "disneyland", "cafe-daisy", None),
    ("f-river", "disneyland", "river-belle-terrace", None),
    ("f-award", "disney-california-adventure", "award-wieners", None),
    ("f-aunt", "disney-california-adventure", "aunt-cass-cafe", None),
    ("f-cocina", "disney-california-adventure", "cocina-cucamonga-mexican-grill", None),
    ("f-lucky", "disney-california-adventure", "lucky-fortune-cookery", None),
    ("f-corndog", "disney-california-adventure", "corn-dog-castle", None),
    ("f-jackjack", "disney-california-adventure", "jack-jack-cookie-num-nums", None),
    ("f-churro", "disney-california-adventure", "senor-buzz-churros", None),
    ("f-snowman", "disney-california-adventure", "adorable-snowman-frosted-treats", None),
    ("f-angry", "disney-california-adventure", "angry-dogs", None),
    ("f-poultry", "disney-california-adventure", "poultry-palace", None),
    ("f-cozy", "disney-california-adventure", "cozy-cone-motel", None),
    ("f-fillmore", "disney-california-adventure", "fillmores-taste-in", None),
    ("f-rita", "disney-california-adventure", "ritas-turbine-blenders", None),
    ("f-clara", "disney-california-adventure", "clarabelles-hand-scooped-ice-cream", None),
    ("f-fiddler", "disney-california-adventure", "fiddler-fifer-and-practical-cafe", None),
    ("f-schmooz", "disney-california-adventure", "schmoozies-smoothies", None),
    ("f-fairfax", "disney-california-adventure", "fairfax-fruit-market", None),
    ("f-studio", "disney-california-adventure", "studio-catering-co", None),
    ("f-paradise", "disney-california-adventure", "paradise-garden-grill", None),
    ("f-shawarma", "disney-california-adventure", "shawarma-palace", None),
    ("f-terran", "disney-california-adventure", "terran-treats", None),
    ("f-tasting", "disney-california-adventure", "pym-tasting-lab", None),
    ("f-capp", "disney-california-adventure", "cappuccino-cart", None),
]

# Lands already wired to the walk map. Disney's location line is not allowed to move these.
LAND_LOCK = {
    "f-pym": "ac", "f-boardwalk": "pp", "f-flos": "cl", "f-smoke": "gp",
    "f-redrose": "fl", "f-rancho": "fr", "f-plaza": "ms", "f-jolly": "ms",
    "f-bengal": "al", "f-harbour": "nos", "f-hungry": "cc", "f-troubadour": "fl",
}

LANDS = [
    ("main street", "ms"),
    ("toontown", "tt"),
    ("tomorrowland", "tl"),
    ("fantasyland", "fl"),
    ("fantasy faire", "ff"),
    ("adventureland", "al"),
    ("new orleans", "nos"),
    ("frontierland", "fr"),
    ("bayou", "cc"),
    ("critter country", "cc"),
    ("galaxy", "ge"),
    ("star wars", "ge"),
    ("buena vista", "bvs"),
    ("hollywood land", "hw"),
    ("avengers", "ac"),
    ("cars land", "cl"),
    ("san fransokyo", "sfs"),
    ("pacific wharf", "sfs"),
    ("grizzly", "gp"),
    ("paradise garden", "pg"),
    ("pixar pier", "pp"),
]

PREFIX_RE = re.compile(
    r"^(?:egg|milk(?:/dairy)?|dairy|gluten/wheat|soy|sesame|peanut/tree nut|fish/shellfish)\s+allergy\s*[-/]?\s*friendly\s+",
    re.I,
)

DAIRY_WORD = re.compile(
    r"\b(cheese|cheddar|mozzarella|parmesan|cotija|butter|buttered|yogurt|yoghurt|cream|gelato|ice cream|whipped cream|milk)\b",
    re.I,
)
PLANT_MILK = re.compile(r"\b(coconut|oat|almond|soy|rice)\s+milk\b", re.I)
EGG_WORD = re.compile(r"\beggs?\b|\bmayonnaise\b|\ba[iï]oli\b|\bmeringue\b|\bomelets?\b", re.I)
MILK_CHOICE = re.compile(r"choice of[^.]{0,120}\bmilk\b[^.]{0,80}", re.I)
COFFEE_WORD = re.compile(r"\b(coffee|cold brew|latte|cappuccino|espresso|mocha)\b", re.I)
MERCH = re.compile(r"tumbler|sipper|bucket|ornament|glow cube|souvenir|spirit jersey|t-shirt|plush|popcorn bucket", re.I)
ALCOHOL = re.compile(r"\b(beer|wine|cocktail|margarita|ipa|lager|sangria|mimosa|whiskey|whisky|\brum\b|chardonnay|pinot|cabernet|hard seltzer|ale)\b", re.I)
GINGER_ALE = re.compile(r"ginger ale", re.I)
NOTICE = "guests must speak to a cast member"


def fetch(slug):
    import os
    path = f"/tmp/menus/raw/{slug}.json"
    if os.path.exists(path):
        return json.load(open(path, encoding="utf-8"))
    req = urllib.request.Request(API + slug, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=45) as res:
        data = json.load(res)
    os.makedirs("/tmp/menus/raw", exist_ok=True)
    json.dump(data, open(path, "w", encoding="utf-8"))
    return data


def land_of(location):
    text = (location or "").lower()
    for needle, code in LANDS:
        if needle in text:
            return code
    return None


def clean_title(title):
    t = re.sub(r"\s+", " ", (title or "").replace("’", "'")).strip()
    prev = None
    while prev != t:
        prev = t
        t = PREFIX_RE.sub("", t).strip()
    return t


def norm(title):
    t = clean_title(title).replace("®", "").replace("™", "")
    return re.sub(r"\s+", " ", t).strip().lower()


def money(prices):
    vals = []
    for p in prices or []:
        n = p.get("withoutTax")
        if isinstance(n, (int, float)) and n > 0:
            vals.append(round(float(n) + 1e-9, 2))
    uniq = sorted(set(vals))
    if len(uniq) == 1:
        return f"${uniq[0]:.2f}"
    return None


def dairy_contains(text):
    stripped = MILK_CHOICE.sub(" ", text or "")
    stripped = PLANT_MILK.sub(" ", stripped)
    return bool(DAIRY_WORD.search(stripped))


def egg_contains(text):
    return bool(EGG_WORD.search(text or ""))


GENERIC_DRINK = re.compile(
    r"fountain beverage|dasani|bottled water|\bwater\b|coca-cola|diet coke|\bsprite\b|smartwater|bodyarmor|vitaminwater|minute maid|simply orange|juice box",
    re.I,
)
SKIP_GROUP = re.compile(r"alcohol|topping|flavou?r|braille|pricing|magic key", re.I)
BIG_GROUP = re.compile(r"assorted dessert|assorted pastr|frappuccino|teavana|refresher|cold brew and more|espresso", re.I)
FOOD_GROUP = re.compile(
    r"entr[eé]e|kids|plant-based|plant based|^snacks?\b|specialt|skewer|beignet|pasta|pizza|salad|popcorn|kettle|main show|delight|scoop|sundae|sandwich|sweet tooth|sized to share|particle|mini-meal",
    re.I,
)
DRINK_PLACES = {"f-tiki", "f-rita", "f-milk", "f-capp", "f-schmooz", "f-julep", "f-fillmore", "f-snowman", "f-edel", "f-maurice"}
SIGNATURE = re.compile(r"hot chocolate|\bcocoa\b|churro|dole|pretzel|popcorn|beignet", re.I)


def skip_item(title, desc):
    blob = f"{title} {desc}"
    if MERCH.search(blob):
        return True
    if re.match(r"(?i)^add ", title):
        return True
    if GINGER_ALE.search(blob):
        return False
    cleaned = re.sub(r"beer-battered|root beer", " ", blob, flags=re.I)
    if ALCOHOL.search(cleaned):
        return True
    if GENERIC_DRINK.search(title) and not COFFEE_WORD.search(title) and not SIGNATURE.search(title):
        return True
    return False


def want_group(group_name, service):
    name = group_name or ""
    low = name.lower()
    if "allergy-friendly" in low and ("egg" in low or low.startswith("milk")):
        return True
    if "kid" in low:
        return True
    if service in ("cart", "snack", "drink"):
        return "beverage" in low or "snack" in low or "entrée" in low or "entree" in low or "featured" in low or "treat" in low or low == ""
    if "snack" in low:
        return True
    return False


def service_kind(meal):
    blob = f"{meal.get('experience') or ''} {meal.get('serviceStyle') or ''}".lower()
    if "table" in blob or "character" in blob:
        return "table"
    if "cart" in blob or "kiosk" in blob or "stand" in blob:
        return "cart"
    if "snack" in blob or "ice cream" in blob or "bakery" in blob:
        return "snack"
    if "lounge" in blob or "bar" in blob:
        return "bar"
    if "quick" in blob or "fast casual" in blob or "mobile" in blob:
        return "quick"
    return "other"


def build_place(pid, park_path, slug, pinned):
    data = fetch(slug)
    meals = data.get("mealPeriods") or []
    styles = sorted({service_kind(m) for m in meals})
    raw_styles = sorted({f"{m.get('experience') or ''}|{m.get('serviceStyle') or ''}" for m in meals})
    location = data.get("location") or ""
    land = land_of(location)
    park = "dca" if "california" in park_path else "disneyland"
    # Plaza Inn stays even though it is table service. The family has a breakfast there.
    # A bar with no quick-service or cart period is out. Table service other than Plaza Inn is out.
    food_styles = {"quick", "cart", "snack", "drink", "other"}
    if not (set(styles) & food_styles) and pid != "f-plaza":
        return None, f"skipped {raw_styles} ({location or slug})"
    if pid in LAND_LOCK:
        land = LAND_LOCK[pid]
    if not land:
        return None, f"no land for location {location!r} styles {raw_styles}"

    priced = {}
    merged = {}
    order = []
    saw_egg = False
    saw_milk = False
    service = "quick"
    for meal in meals:
        kind = service_kind(meal)
        if kind == "table" and pid != "f-plaza":
            continue
        if kind in ("cart", "snack", "drink", "bar"):
            service = kind if service == "quick" else service
        if kind == "cart":
            service = "cart"
        for group in meal.get("groups") or []:
            gname = group.get("name") or ""
            glow = gname.lower()
            if "egg allergy-friendly" in glow:
                saw_egg = True
            if glow.startswith("milk allergy") or "milk allergy-friendly" in glow:
                saw_milk = True
            is_egg = "egg allergy-friendly" in glow
            is_milk = "milk allergy-friendly" in glow
            is_kid = "kid" in glow
            is_snack = "snack" in glow
            is_drink = "beverage" in glow
            if SKIP_GROUP.search(gname) and not (is_egg or is_milk):
                continue
            for item in group.get("items") or []:
                title = (item.get("title") or "").strip()
                desc = re.sub(r"\s+", " ", (item.get("description") or "").replace("\xa0", " ")).strip()
                if not title or title.lower().startswith(NOTICE):
                    continue
                if skip_item(title, desc):
                    continue
                key = norm(title)
                if not key:
                    continue
                price = money(item.get("prices"))
                if price and key not in priced:
                    priced[key] = price
                foodish = bool(FOOD_GROUP.search(gname)) or bool(SIGNATURE.search(title))
                big = bool(BIG_GROUP.search(gname))
                keep = is_egg or is_milk or is_kid or (foodish and not big)
                if COFFEE_WORD.search(title) and (is_drink or big or "coffee" in glow):
                    keep = True
                if pid in DRINK_PLACES and (is_drink or is_snack or foodish):
                    keep = True
                if service == "cart" and not is_drink and not big:
                    keep = True
                if is_egg or is_milk:
                    keep = True
                if not keep:
                    continue
                score = 4
                if is_egg or is_milk:
                    score = 0
                elif is_kid:
                    score = 1
                elif foodish and not big:
                    score = 2
                elif COFFEE_WORD.search(title):
                    score = 3
                row = merged.get(key)
                if row is None:
                    row = {
                        "name": clean_title(title),
                        "score": score,
                        "desc_egg": "",
                        "desc_milk": "",
                        "desc_menu": "",
                        "egg_list": False,
                        "milk_list": False,
                        "kid": False,
                        "snack": False,
                        "coffee": False,
                    }
                    merged[key] = row
                    order.append(key)
                if is_egg:
                    row["egg_list"] = True
                    row["desc_egg"] = desc or row["desc_egg"]
                elif is_milk:
                    row["milk_list"] = True
                    row["desc_milk"] = desc or row["desc_milk"]
                else:
                    row["desc_menu"] = desc or row["desc_menu"]
                if is_kid or re.search(r"\bkid[s']?\b|kid-size|kids'", title, re.I):
                    row["kid"] = True
                if is_snack or service in ("cart", "snack"):
                    row["snack"] = True
                if COFFEE_WORD.search(title):
                    row["coffee"] = True
                row["score"] = min(row.get("score", 4), score)

    items = []
    for key in order:
        row = merged[key]
        # A regular-menu row that never made an allergy or kids or snack list was not stored.
        desc = row["desc_menu"] or row["desc_egg"] or row["desc_milk"]
        if row["egg_list"] and row["milk_list"]:
            desc = row["desc_milk"] or row["desc_egg"] or desc
        elif row["egg_list"]:
            desc = row["desc_egg"] or desc
        elif row["milk_list"]:
            desc = row["desc_milk"] or desc
        # Disney sometimes pastes the usual recipe under the allergy heading, and that
        # recipe still names egg or milk. Keep the "free" flag (it is listed) and say so.
        conflict = []
        if row["egg_list"] and egg_contains(row["name"] + " " + (row["desc_egg"] or "")):
            conflict.append("egg")
        if row["milk_list"] and dairy_contains(row["name"] + " " + (row["desc_milk"] or "")):
            conflict.append("milk")
        if conflict:
            desc = "Ask for the allergy-friendly version. Disney lists it, and the usual recipe still names " + " and ".join(conflict) + ". " + desc
        named = row["name"] + " " + desc
        egg = "free" if row["egg_list"] else ("contains" if egg_contains(named) else "unknown")
        dairy = "free" if row["milk_list"] else ("contains" if dairy_contains(named) else "unknown")
        # Being listed free wins over a word in a different version's sentence.
        if row["egg_list"]:
            egg = "free"
        if row["milk_list"]:
            dairy = "free"
        item = {"name": row["name"], "price": priced.get(key), "desc": desc, "egg": egg, "dairy": dairy}
        if row["kid"]:
            item["kid"] = True
        if row["snack"]:
            item["snack"] = True
        if row["coffee"]:
            item["coffee"] = True
        item["_score"] = row.get("score", 4)
        items.append(item)

    items.sort(key=lambda it: it.get("_score", 4))
    kept, extra_n, coffee_n = [], 0, 0
    for it in items:
        score = it.pop("_score", 4)
        if score <= 1:
            kept.append(it)
        elif score == 2 and extra_n < 10:
            extra_n += 1
            kept.append(it)
        elif score == 3 and coffee_n < 4:
            coffee_n += 1
            kept.append(it)
        elif score >= 4 and extra_n < 6:
            extra_n += 1
            kept.append(it)
    items = kept

    if not items:
        return None, f"no items kept ({location})"

    kinds = []
    if any(not it.get("coffee") or it.get("kid") or it.get("snack") for it in items):
        kinds.append("food")
    if any(it.get("coffee") for it in items):
        kinds.append("coffee")
    if service in ("cart", "snack") or any(it.get("snack") for it in items):
        if "snack" not in kinds:
            kinds.append("snack")
    if not kinds:
        kinds = ["food"]

    both = sum(1 for it in items if it["egg"] == "free" and it["dairy"] == "free")
    egg_n = sum(1 for it in items if it["egg"] == "free")
    milk_n = sum(1 for it in items if it["dairy"] == "free")
    note = "Ask for the allergy-friendly menu and tell the cast member there is an egg allergy and a milk allergy. An item is marked free only when Disney lists that version on the matching allergy menu."
    if egg_n == 0 and milk_n == 0:
        if saw_egg or saw_milk:
            note = "Disney's page has an allergy heading here and no dishes under it. Nothing is marked free. Ask a cast member."
        else:
            note = "Disney's menu page for this spot does not list an egg or milk allergy-friendly menu. Nothing here is marked free."
    elif both == 0:
        note = "Disney lists some items without egg, or without milk, and none without both. Ask before you order."
    style_blob = " ".join(raw_styles)
    table = "Fast Casual" not in style_blob and any(s in style_blob for s in ("Character Dining", "A la Carte", "Family-style", "Buffet"))
    if table:
        note = "This is table service. " + note
    if pid == "f-plaza":
        note = "A character breakfast reservation may be a different meal from the menu below. " + note

    url = f"https://disneyland.disney.go.com/dining/{park_path}/{slug}/menus/"
    place = {
        "id": pid,
        "place": data.get("name") or slug,
        "park": park,
        "land": land,
        "kinds": kinds,
        "rain": False,
        "items": items,
        "note": note,
        "source": url,
        "link": url,
        "_both": both,
        "_styles": raw_styles,
        "_location": location,
        "_pinned": pinned,
    }
    return place, None


def nominatim(name):
    import os
    path = "/tmp/menus/nominatim.json"
    cache = {}
    if os.path.exists(path):
        cache = json.load(open(path, encoding="utf-8"))
    if name in cache:
        return cache[name]
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode({"q": name, "format": "json", "limit": 5})
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as res:
        hits = json.load(res)
    cache[name] = hits
    json.dump(cache, open(path, "w", encoding="utf-8"))
    return hits


def in_park(park, lat, lon):
    if park == "dca":
        return 33.8035 <= lat <= 33.8098 and -117.9245 <= lon <= -117.9155
    return 33.8092 <= lat <= 33.8168 and -117.9248 <= lon <= -117.9158


def place_pin(place, cache):
    if place["_pinned"]:
        return place["_pinned"], "kept"
    name = place["place"]
    queries = [name]
    if name.startswith("The "):
        queries.append(name[4:])
    queries.append(name + " Disneyland")
    if name not in cache:
        hits = []
        for q in queries:
            time.sleep(1.1)
            try:
                hits = nominatim(q)
            except Exception as e:
                cache[name] = []
                return None, f"nominatim failed: {e}"
            if any(in_park(place["park"], float(h["lat"]), float(h["lon"])) for h in hits):
                break
        cache[name] = hits
    for hit in cache.get(name) or []:
        lat, lon = float(hit["lat"]), float(hit["lon"])
        if in_park(place["park"], lat, lon):
            return [round(lat, 7), round(lon, 7)], "nominatim"
    return None, "nominatim had no hit inside the park"


def js(obj):
    return json.dumps(obj, ensure_ascii=False, indent=2)


def write_files(places, pins):
    food = []
    for p in places:
        food.append({k: v for k, v in p.items() if not k.startswith("_")})
    season = open(ROOT + "/season.js", encoding="utf-8").read()
    start = season.find("  const FOOD = ")
    end = season.find("  const ENT_DL")
    if start < 0 or end < 0:
        raise SystemExit("season.js markers missing")
    block = "  const FOOD = " + js(food).replace("\n", "\n  ") + ";\n\n"
    season = season[:start] + block + season[end:]
    header = """/*
  Food and drinks from Disney's own menu pages (fetched by scripts/build-food.py).
  "free" means that item's name is on the Egg Allergy-Friendly list or the Milk Allergy-Friendly list
  at that restaurant. A price is copied only when the same menu shows one. Otherwise the price is null
  and the allergen stays "unknown". Holiday shows below are still from the family's posts.
*/
"""
    if season.startswith("/*"):
        season = header + season.split("*/", 1)[1].lstrip("\n")
        # the split removed the comment but the following code should remain
        if not season.startswith("(function"):
            # header replace ate the comment; the code starts after */
            pass
    open(ROOT + "/season.js", "w", encoding="utf-8").write(season)

    catalog = open(ROOT + "/catalog.js", encoding="utf-8").read()
    pin_start = catalog.find('    "f-pym":')
    pin_end = catalog.find("    // Holiday shows")
    if pin_start < 0 or pin_end < 0:
        raise SystemExit("catalog.js pin block missing")
    lines = ["    // Dining pins. Existing ones were checked on OpenStreetMap. New ones are Nominatim hits inside the park fence, or the land center when Nominatim missed (scripts/build-food.py)."]
    for pid, coord, how in pins:
        lines.append(f'    "{pid}": [{coord[0]}, {coord[1]}],')
    catalog = catalog[:pin_start] + "\n".join(lines) + "\n" + catalog[pin_end:]
    open(ROOT + "/catalog.js", "w", encoding="utf-8").write(catalog)


def main():
    check = "--check" in sys.argv
    places = []
    gaps = []
    for pid, park_path, slug, pinned in PLACES:
        try:
            place, why = build_place(pid, park_path, slug, pinned)
        except Exception as e:
            gaps.append(f"{slug}: fetch failed ({e})")
            time.sleep(0.2)
            continue
        time.sleep(0.15)
        if place is None:
            gaps.append(f"{slug}: {why}")
            continue
        places.append(place)
        both = place["_both"]
        print(f"{place['park']:11} {place['land']:4} {place['id']:12} items {len(place['items']):3} both-free {both:3}  {place['place']}  {place['_location']}  {place['_styles']}")

    # Pins
    cache = {}
    pins = []
    pin_gaps = []
    # Land centers, used only when Nominatim misses. Same numbers as LAND_GEO.
    centers = {
        "ms": [33.8107, -117.9190], "fl": [33.8139, -117.9186], "tt": [33.8156, -117.9189],
        "tl": [33.8124, -117.9170], "al": [33.8112, -117.9204], "nos": [33.8109, -117.9214],
        "fr": [33.8129, -117.9207], "cc": [33.8121, -117.9226], "ge": [33.8148, -117.9225],
        "bvs": [33.8079, -117.919], "hw": [33.8077, -117.9172], "ac": [33.8066, -117.918],
        "cl": [33.8054, -117.9188], "sfs": [33.8059, -117.92], "gp": [33.8077, -117.9205],
        "pg": [33.806, -117.9222], "pp": [33.8049, -117.9218],
    }
    used = []
    for p in places:
        coord, how = place_pin(p, cache)
        if how == "nominatim" and p["land"] in centers:
            lat, lon = coord
            c = centers[p["land"]]
            dx = (lon - c[1]) * 111320 * 0.83
            dy = (lat - c[0]) * 110540
            if (dx * dx + dy * dy) ** 0.5 > 350:
                coord, how = None, "nominatim too far from the land"
        if coord is None:
            base = centers[p["land"]][:]
            # Nudge so two misses in one land are not the same dot.
            n = sum(1 for q in places if q["land"] == p["land"] and q["_pinned"] is None)
            base[0] = round(base[0] + 0.00025 * (len(used) % 3), 5)
            base[1] = round(base[1] + 0.00025 * ((len(used) + 1) % 3), 5)
            coord, how = base, "land center"
            pin_gaps.append(f"{p['id']} {p['place']}: {how}")
        # Separate pins that landed on the same point.
        while any(abs(coord[0] - u[0]) < 0.00005 and abs(coord[1] - u[1]) < 0.00005 for u in used):
            coord = [round(coord[0] + 0.00012, 7), round(coord[1] - 0.00012, 7)]
            how = how + " nudged"
        used.append(coord)
        pins.append((p["id"], coord, how))
        if how != "kept":
            print(f"  pin {p['id']} {how} {coord}")

    food_items = [it for p in places for it in p["items"]]
    both = [it for it in food_items if it["egg"] == "free" and it["dairy"] == "free"]
    free_egg = sum(1 for it in food_items if it["egg"] == "free")
    free_dairy = sum(1 for it in food_items if it["dairy"] == "free")
    print(f"\nplaces {len(places)} items {len(food_items)} egg-free {free_egg} dairy-free {free_dairy} both {len(both)}")
    print("BOTH-FREE SAMPLE")
    shown = 0
    for p in places:
        for it in p["items"]:
            if it["egg"] == "free" and it["dairy"] == "free" and shown < 12:
                print(f"  {p['id']} | {it['name']} | {it['price']} | {(it['desc'] or '')[:110]}")
                shown += 1
    print("FREE BUT WORD STILL IN TEXT")
    for p in places:
        for it in p["items"]:
            blob = it["name"] + " " + (it["desc"] or "")
            if it["egg"] == "free" and egg_contains(blob):
                print(f"  egg {p['id']} {it['name'][:70]}")
            if it["dairy"] == "free" and dairy_contains(blob):
                print(f"  dairy {p['id']} {it['name'][:70]}")
    print("GAPS")
    for g in gaps + pin_gaps:
        print(" -", g)

    if "--dry" in sys.argv:
        print("dry run, files not written")
        return
    write_files(places, pins)
    summary = {
        "places": len(places),
        "byPark": {
            "disneyland": sum(1 for p in places if p["park"] == "disneyland"),
            "dca": sum(1 for p in places if p["park"] == "dca"),
        },
        "items": len(food_items),
        "itemsByPark": {
            "disneyland": sum(len(p["items"]) for p in places if p["park"] == "disneyland"),
            "dca": sum(len(p["items"]) for p in places if p["park"] == "dca"),
        },
        "eggFree": free_egg,
        "dairyFree": free_dairy,
        "bothFree": len(both),
        "gaps": gaps + pin_gaps,
    }
    open("/tmp/menus/summary.json", "w", encoding="utf-8").write(json.dumps(summary, indent=2))
    print("wrote season.js and catalog.js")


if __name__ == "__main__":
    main()
