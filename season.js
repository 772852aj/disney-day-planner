/*
  Food, drinks, and holiday shows transcribed from the family's screenshot notes (December 2026).
  Nothing in this file is an official allergen list. "free" is allowed only when an official Disney
  page says so, and none of these posts do, so no item is marked free.
  Prices, names, and times are copied from the posts. A missing price stays missing.
  Showtimes are from fall 2026 posts and can change. The Disneyland app wins on the day.
*/
(function (K) {
  const dine = K.dine, cdine = K.cdine;
  const CONFIRM = "Confirm this with the cast member at the counter before you order.";

  const FOOD = [
    {
      id: "f-pym", place: "Pym Test Kitchen", park: "dca", land: "ac",
      kinds: ["food", "coffee"], rain: false,
      items: [
        { name: "Kid's Buttered Noodles", price: "$9.99", kid: true,
          desc: "Campanelli Pasta tossed in Melted Butter, served with a Cuties Mandarin Orange and choice of Small DASANI Bottled Water or Small Lowfat Milk",
          egg: "unknown", dairy: "contains" },
        { name: "Bite-sized Grilled Cheese", price: "$8.99", kid: true,
          desc: "Melted Cheddar on Toasted Sourdough, served with a Cuties Mandarin, Yogurt and choice of small DASANI Water or small Lowfat Milk",
          egg: "unknown", dairy: "contains" },
        { name: "Cookies & Cream Cold Brew", price: null, coffee: true,
          desc: "Ranked first in one fan tasting. The post called it almost like a dessert. No price was shown.",
          egg: "unknown", dairy: "likely" },
      ],
      note: "The post calls this a go-to for a picky eater and mentions the tiny forks. Cookie topping on the cold brew is why dairy is marked likely.",
      source: "@chelseaunpacked, screenshots 60 and 22",
      link: cdine("pym-test-kitchen"),
    },
    {
      id: "f-boardwalk", place: "Boardwalk Pizza & Pasta", park: "dca", land: "pp",
      kinds: ["food", "snack"], rain: false,
      items: [
        { name: "Spaghetti with Turkey Meatballs", price: "$8.99", kid: true,
          desc: "Served with a Cuties Mandarin Orange and an Applesauce with choice of small Lowfat Milk or small DASANI Water. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          egg: "unknown", dairy: "unknown" },
        { name: "Cheese and pepperoni pizza by the slice", price: null, kid: true, snack: true,
          desc: "The post says with or without meat and with or without sauce. The price was not in the photo.",
          egg: "unknown", dairy: "contains" },
      ],
      note: "A toddler-day post also names cheese pizza or kids' spaghetti here, and says to mobile order while you are on Pixar Pier. Allergens for the meatballs were not stated.",
      source: "@chelseaunpacked, screenshots 61 and 4",
      link: cdine("boardwalk-pizza-pasta"),
    },
    {
      id: "f-flos", place: "Flo's V8 Cafe", park: "dca", land: "cl",
      kinds: ["food"], rain: false,
      items: [
        { name: "Mack's Mac & Cheese", price: null, kid: true,
          desc: "Listed as a kids' pick. No price was shown.",
          egg: "unknown", dairy: "contains" },
        { name: "Micro Burger", price: null, kid: true,
          desc: "Listed as a kids' pick. The bun was not described. No price was shown.",
          egg: "unknown", dairy: "unknown" },
        { name: "Chicken Strips", price: null, kid: true,
          desc: "Listed as a kids' pick. The breading was not described. No price was shown.",
          egg: "unknown", dairy: "unknown" },
      ],
      note: "Kids' picks from a Cars Land stop on a toddler-day post. No prices were in the photo.",
      source: "@chelseaunpacked, screenshot 5",
      link: cdine("flos-v8-cafe"),
    },
    {
      id: "f-smoke", place: "Smokejumpers Grill", park: "dca", land: "gp",
      kinds: ["food", "coffee"], rain: false,
      items: [
        { name: "French Toast Sticks", price: "$9.99", kid: true,
          desc: "with Powdered Sugar, Berries and Maple Syrup",
          egg: "likely", dairy: "likely" },
        { name: "Chicken Tenders", price: "$8.99", kid: true,
          desc: "served with Cuties Mandarin Orange, Applesauce and choice of small Lowfat Milk or small DASANI Water",
          egg: "unknown", dairy: "unknown" },
        { name: "BearPaw Basin Cold Brew", price: null, coffee: true,
          desc: "Ranked fifth in one fan tasting. The post called it bitter. The photo shows whipped topping and caramel. No price was shown.",
          egg: "unknown", dairy: "likely" },
      ],
      note: "The post says this counter covers breakfast and lunch or dinner. French toast was not given an ingredient list, so egg and dairy are likely rather than confirmed. The tender breading was not described.",
      source: "@chelseaunpacked, screenshots 62 and 18",
      link: cdine("smokejumpers-grill"),
    },
    {
      id: "f-redrose", place: "Red Rose Taverne", park: "disneyland", land: "fl",
      kinds: ["food", "coffee"], rain: false,
      items: [
        { name: "Mickey-shaped Pancake", price: "$9.49", kid: true,
          desc: "with choice of Bacon, Sausage or Hash Browns",
          egg: "likely", dairy: "likely" },
        { name: "French Toast Cold Brew", price: null, coffee: true,
          desc: "Ranked third in one fan tasting. The post said the cereal makes this one. Cream foam is visible. The holiday coffee list also names it here. No price was shown.",
          egg: "unknown", dairy: "likely" },
      ],
      note: "The post calls the pancake a great breakfast. The photo also shows TruMoo chocolate lowfat milk, with no separate price. Pancakes were not given an ingredient list, so egg and dairy are likely rather than confirmed.",
      source: "@chelseaunpacked and @disneyatthezoo and @strawberryyland, screenshots 57, 20, and 25",
      link: dine("red-rose-taverne"),
    },
    {
      id: "f-rancho", place: "Rancho del Zocalo", park: "disneyland", land: "fr",
      kinds: ["food", "snack"], rain: true,
      items: [
        { name: "Cheese Quesadilla", price: "$8.99", kid: true,
          desc: "Whole Wheat Tortilla filled with Jack and Cheddar, served with a Cuties Mandarin Orange, Applesauce and choice of small DASANI Water or small Lowfat Milk. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          egg: "unknown", dairy: "contains" },
        { name: "Hot Chocolate", price: null, kid: true, snack: true,
          desc: "The holiday coffee list puts a Hot Chocolate Cafe here and calls hot chocolate a kid option. No price was shown.",
          egg: "unknown", dairy: "likely" },
      ],
      note: "The post praises the seating and says it is a good place to bring food and to wait out rain. The mandarin and applesauce were not described as containing dairy. Hot chocolate was not given an ingredient list.",
      source: "@chelseaunpacked and @strawberryyland, screenshots 58 and 25",
      link: dine("rancho-del-zocalo-restaurante"),
    },
    {
      id: "f-plaza", place: "Plaza Inn", park: "disneyland", land: "ms",
      kinds: ["food"], rain: false,
      items: [
        { name: "Penne Pasta", price: "$8.49", kid: true,
          desc: "Kid's Pasta and Marinara Sauce with Applesauce and Carrots with choice of Small Lowfat Milk or Small DASANI Water. Meets Disney Nutrition Guidelines for Complete Meals without substitutions",
          egg: "unknown", dairy: "unknown" },
      ],
      note: "This is the regular counter menu from the post. A character breakfast booking may not include this plate. The post says you can request buttered noodles and that they have chicken strips. Buttered noodles would contain dairy. No price was shown for those.",
      source: "@chelseaunpacked, screenshot 59",
      link: dine("plaza-inn"),
    },
    {
      id: "f-jolly", place: "Jolly Holiday Bakery", park: "disneyland", land: "ms",
      kinds: ["coffee"], rain: false,
      items: [
        { name: "Peppermint Mocha Cold Brew", price: null, coffee: true,
          desc: "Named on a 2026 holiday coffee list. No price and no ingredients were shown.",
          egg: "unknown", dairy: "unknown" },
      ],
      note: "Main Street, from the holiday coffee crawl. No price was shown.",
      source: "@strawberryyland, screenshot 24",
      link: dine("jolly-holiday-bakery-cafe"),
    },
    {
      id: "f-bengal", place: "Bengal Barbecue", park: "disneyland", land: "al",
      kinds: ["coffee"], rain: false,
      items: [
        { name: "Vietnamese Iced Coffee", price: null, coffee: true,
          desc: "Named on a 2026 holiday coffee list. No price and no ingredients were shown.",
          egg: "unknown", dairy: "unknown" },
      ],
      note: "Adventureland, from the holiday coffee crawl. No price was shown.",
      source: "@strawberryyland, screenshot 24",
      link: dine("bengal-barbecue"),
    },
    {
      id: "f-harbour", place: "Harbour Galley", park: "disneyland", land: "nos",
      kinds: ["coffee"], rain: false,
      items: [
        { name: "Brown Butter Maple Cold Brew", price: null, coffee: true,
          desc: "Named on a 2026 holiday coffee list. A comment called it so good. No price and no ingredient list were shown. The name includes butter.",
          egg: "unknown", dairy: "likely" },
      ],
      note: "New Orleans Square, from the holiday coffee crawl.",
      source: "@strawberryyland, screenshot 24",
      link: dine("harbour-galley"),
    },
    {
      id: "f-hungry", place: "Hungry Bear Barbecue", park: "disneyland", land: "cc",
      kinds: ["coffee"], rain: false,
      items: [
        { name: "Grizzly Pumpkin Cold Brew", price: null, coffee: true,
          desc: "Ranked second in one fan tasting, which called it rich and creamy and shows whipped topping. The holiday coffee list calls it a Grizzly Pumpkin Cold Brew Latte. No price was shown.",
          egg: "unknown", dairy: "likely" },
      ],
      note: "Bayou Country. A fall ranking and a holiday coffee list both name this drink. Ask if it is still on the menu.",
      source: "@disneyatthezoo and @strawberryyland, screenshots 21 and 25",
      link: dine("hungry-bear-restaurant"),
    },
    {
      id: "f-troubadour", place: "Troubadour Tavern", park: "disneyland", land: "fl",
      kinds: ["coffee"], rain: false,
      items: [
        { name: "Mud Cake Cold Brew", price: null, coffee: true,
          desc: "Ranked fourth in one fan tasting, which called it good but very sweet. Cookie crumbs and sprinkles are visible. Dairy was not clear. No price was shown.",
          egg: "unknown", dairy: "unknown" },
      ],
      note: "Fantasyland. No price was shown.",
      source: "@disneyatthezoo, screenshot 19",
      link: dine("troubadour-tavern"),
    },
  ];

  const ENT_DL = K.DL + "/entertainment/disneyland/";
  const ENT_DCA = K.DL + "/entertainment/disney-california-adventure/";
  const SEASON = { from: "2026-11-13", to: "2027-01-06" };
  const run = (days, times) => [Object.assign({ days: days, times: times }, SEASON)];

  const SEASON_SHOWS = [
    { id: "h-toydrum", title: "Holiday Toy Drummers", park: "dca", land: "bvs", spot: "",
      planDur: 15, arriveEarly: 10, icon: "🥁",
      runs: run("daily", ["10:00 AM", "10:55 AM", "11:55 AM", "1:40 PM", "2:40 PM", "3:40 PM"]),
      source: "@themeparkmomlife and @getawaytoday, screenshots 37 and 29",
      note: "The posts did not name the spot. The pin is Buena Vista Street so the plan has a place to start. Ask a cast member where to stand.",
      link: ENT_DCA },
    { id: "h-cavalcade", title: "Mickey's Happy Holidays Cavalcade", park: "dca", land: "bvs", spot: "Buena Vista Street",
      planDur: 20, arriveEarly: 15, icon: "🎄",
      runs: run("daily", ["11:15 AM", "12:50 PM", "3:00 PM"]),
      source: "@themeparkmomlife and @getawaytoday, screenshots 38 and 29",
      note: "The post places it on Buena Vista Street and Hollywood Land. The summary slide calls it Mickey's Happy Holidays.",
      link: ENT_DCA },
    { id: "h-mirabel", title: "Mirabel's Gifts of the Season", park: "dca", land: "bvs", spot: "",
      planDur: 15, arriveEarly: 10, icon: "🎁",
      runs: run("mon-fri", ["10:30 AM", "11:40 AM", "1:20 PM", "2:30 PM", "3:40 PM"]),
      source: "@themeparkmomlife, screenshot 39",
      note: "Monday through Friday only. The post did not name the spot. The pin is Buena Vista Street. Ask a cast member where to stand.",
      link: ENT_DCA },
    { id: "h-viva", title: "Disney ¡Viva Navidad! Street Party", park: "dca", land: "bvs", spot: "",
      planDur: 25, arriveEarly: 15, icon: "🎊",
      runs: run("sat-sun", ["2:30 PM", "3:35 PM", "5:20 PM", "6:30 PM", "7:35 PM"]),
      source: "@themeparkmomlife and @getawaytoday, screenshots 40 and 29",
      note: "Saturday and Sunday only. The summary says select weekends. It stays off the plan until you add it. The post did not name the spot. The pin is Buena Vista Street.",
      link: ENT_DCA },
    { id: "h-bvstree", title: "Buena Vista Street Tree Lighting", park: "dca", land: "bvs", spot: "Buena Vista Street",
      planDur: 15, arriveEarly: 15, icon: "✨",
      runs: run("daily", ["4:50 PM"]),
      source: "@themeparkmomlife and @getawaytoday, screenshots 41 and 29",
      note: "One lighting in the late afternoon.",
      link: ENT_DCA },
    { id: "h-mariachi", title: "A Musical Christmas with Mariachi Alegria de Disneyland & Miguel", park: "dca", land: "bvs", spot: "",
      planDur: 20, arriveEarly: 10, icon: "🎺",
      runs: run("mon-fri", ["5:15 PM", "6:45 PM", "7:45 PM", "8:45 PM"]),
      source: "@themeparkmomlife, screenshot 42",
      note: "Monday through Friday. The same post also shows 4:15 PM and 9:45 PM in parentheses and does not say what that means, so those two times are left off. The post did not name the spot. The pin is Buena Vista Street.",
      link: ENT_DCA },
    { id: "h-woc", title: "World of Color: Season of Light", park: "dca", land: "pg", spot: "Paradise Gardens",
      planDur: 30, arriveEarly: 30, icon: "🌈",
      runs: run("daily", ["9:00 PM", "10:15 PM"]),
      source: "@themeparkmomlife and @getawaytoday, screenshots 43 and 29",
      note: "Evening show at Paradise Gardens. The summary post says times are subject to change.",
      link: ENT_DCA },
    { id: "h-parade", title: "A Christmas Fantasy Parade", park: "disneyland", land: "ms", spot: "Main Street",
      planDur: 30, arriveEarly: 20, icon: "🎅",
      runs: run("daily", ["3:15 PM", "5:30 PM"]).concat([
        { days: "daily", times: ["12:45 PM", "3:00 PM"], from: "2026-12-05", to: "2026-12-05",
          source: "Theme Park IQ daily calendar for 2026-12-05, fetched 2026-12-02. The official calendar page showed December 2 when asked for a later date, so this day is not copied from disneyland.com." },
      ]),
      source: "@themeparkmomlife and @getawaytoday and @happilyeverafterhardcastles, screenshots 30, 16, and 29",
      note: "December 4 keeps the 3:15 and 5:30 times from the season posts. December 5 uses a different pair from Theme Park IQ. Confirm in the Disneyland app that morning.",
      link: ENT_DL },
    { id: "h-mstree", title: "Main Street USA Holiday Tree Lighting", park: "disneyland", land: "ms", spot: "Main Street",
      planDur: 15, arriveEarly: 15, icon: "🌟",
      runs: run("daily", ["5:00 PM"]),
      source: "@themeparkmomlife and @happilyeverafterhardcastles, screenshots 31 and 12",
      note: "The post says the time moves as the season goes on, and that it is before full sunset. Confirm it that afternoon.",
      link: ENT_DL },
    { id: "h-smlight", title: "it's a small world Holiday Lighting", park: "disneyland", land: "fl", spot: "Fantasyland",
      planDur: 15, arriveEarly: 10, icon: "💡",
      runs: run("daily", ["5:00 PM"]),
      source: "@themeparkmomlife and @happilyeverafterhardcastles, screenshots 33 and 13",
      note: "The post says the time fluctuates. Confirm it that afternoon.",
      link: ENT_DL },
    { id: "h-dance", title: "Disney Holiday Dance Party", park: "disneyland", land: "ms", spot: "",
      planDur: 30, arriveEarly: 10, icon: "💃",
      runs: run("daily", ["5:30 PM"]),
      source: "@themeparkmomlife and @getawaytoday, screenshots 32 and 29",
      note: "The posts list one block from 5:30 PM to 9:30 PM, not separate start times. Adding it uses 5:30 PM. The post did not name the spot. The pin is Main Street.",
      link: ENT_DL },
    { id: "h-smproj", title: "\"it's a small world\" Holiday Clock Parade and Projection Show", park: "disneyland", land: "fl", spot: "Fantasyland",
      planDur: 15, arriveEarly: 10, icon: "🕰️",
      runs: run("daily", ["6:15 PM", "7:00 PM", "8:00 PM", "10:00 PM", "10:45 PM"]).concat([
        { days: "daily", times: ["6:30 PM", "7:00 PM", "8:00 PM", "10:00 PM", "11:00 PM", "11:45 PM"], from: "2026-12-04", to: "2026-12-04",
          source: "Theme Park IQ daily calendar for 2026-12-04, fetched 2026-12-02" },
        { days: "daily", times: ["6:00 PM", "7:00 PM", "8:00 PM", "10:00 PM", "11:00 PM", "11:45 PM"], from: "2026-12-05", to: "2026-12-05",
          source: "Theme Park IQ daily calendar for 2026-12-05, fetched 2026-12-02" },
      ]),
      source: "@themeparkmomlife and @happilyeverafterhardcastles, screenshots 35, 11, and 29",
      note: "The season list is from fan posts. December 4 and December 5 use Theme Park IQ instead, because those days differ. The official calendar on December 2, 2026 listed 6:30, 7:00, 8:00, 10:00 and 10:45. Confirm the day of.",
      link: ENT_DL },
    { id: "h-fantasmic", title: "Fantasmic!", park: "disneyland", land: "fr", spot: "Rivers of America",
      planDur: 30, arriveEarly: 30, icon: "🐉",
      runs: [{ days: "daily", times: ["9:00 PM", "10:30 PM"], from: "2026-12-04", to: "2026-12-05",
        source: "Theme Park IQ daily calendars for 2026-12-04 and 2026-12-05, fetched 2026-12-02. Not copied from the official calendar, which did not return those dates." }],
      source: "Theme Park IQ",
      note: "Listed for December 4 and December 5 only. Other dates are not filled in here. Confirm in the Disneyland app. The pin is Frontierland, by the river.",
      link: ENT_DL + "fantasmic/" },
    { id: "h-snow", title: "Wintertime Enchantment of Sleeping Beauty Castle", park: "disneyland", land: "hub", spot: "Castle Hub",
      planDur: 15, arriveEarly: 15, icon: "❄️",
      runs: run("daily", ["7:30 PM", "8:30 PM"]),
      source: "@themeparkmomlife and @happilyeverafterhardcastles and @chelseaunpacked, screenshots 34, 14, and 23",
      note: "Castle lights and snowfall along Main Street. A separate Downtown Disney snowfall was described as last year's pattern, so it is not listed here.",
      link: ENT_DL },
    { id: "h-fireworks", title: "\"Believe... In Holiday Magic\" Fireworks Spectacular", park: "disneyland", land: "hub", spot: "Castle Hub",
      planDur: 20, arriveEarly: 25, icon: "🎆",
      runs: run("daily", ["9:30 PM"]),
      source: "@themeparkmomlife and @happilyeverafterhardcastles, screenshots 36, 15, and 29",
      note: "One fireworks time in the evening. The posts also write the name as Believe in Holiday Magic.",
      link: ENT_DL },
  ];

  function parseClock(s) {
    const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(s).trim());
    if (!m) return null;
    let h = +m[1] % 12;
    if (m[3].toUpperCase() === "PM") h += 12;
    return h * 60 + +m[2];
  }
  function daysOk(days, dow) {
    if (days === "daily") return true;
    if (days === "mon-fri") return dow >= 1 && dow <= 5;
    if (days === "sat-sun") return dow === 0 || dow === 6;
    return false;
  }
  function spanDays(r) {
    const a = Date.parse(r.from + "T00:00:00Z"), b = Date.parse(r.to + "T00:00:00Z");
    return isFinite(a) && isFinite(b) ? (b - a) / 86400000 : 9999;
  }

  /* Shows that run on a calendar date, with times converted to minutes from midnight. Never inserts them into a plan.
     When two runs cover the same date, the shorter range wins, so a one-day list beats the season list. */
  K.showsOn = function (dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr || "")) return [];
    const dow = new Date(dateStr + "T12:00:00").getDay();
    const out = [];
    SEASON_SHOWS.forEach(show => {
      const matches = (show.runs || []).filter(r => dateStr >= r.from && dateStr <= r.to && daysOk(r.days, dow));
      matches.sort((a, b) => spanDays(a) - spanDays(b));
      const found = matches[0];
      if (!found) return;
      const note = found.note ? ((show.note ? show.note + " " : "") + found.note) : show.note;
      out.push(Object.assign({}, show, { times: (found.times || []).map(parseClock).filter(t => t != null), days: found.days, source: found.source || show.source, note }));
    });
    return out;
  };

  const WORD = { egg: "Egg", dairy: "Dairy" };
  K.allergenLine = function (item) {
    return ["egg", "dairy"].map(k => {
      const v = item[k];
      if (v === "contains") return WORD[k] + " is named in the menu text.";
      if (v === "likely") return WORD[k] + " is likely, and the post does not confirm it.";
      if (v === "free") return WORD[k] + " is listed as free on an official Disney page.";
      return WORD[k] + " is not stated.";
    }).join(" ");
  };

  K.FOOD_CONFIRM = CONFIRM;
  K.FOOD = FOOD;
  K.SEASON_SHOWS = SEASON_SHOWS;
  K.FOOD_BY_ID = Object.create(null);
  FOOD.forEach(f => { K.FOOD_BY_ID[f.id] = f; });
})(window.DDK);
