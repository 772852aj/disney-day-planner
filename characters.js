(function (K) {
  const FAQ = "https://disneyland.disney.go.com/faq/parks/disney-character-visit/";
  const LIST = "https://disneyland.disney.go.com/o/character-experiences-at-disneyland-park.html";
  const APP = "https://disneyland.disney.go.com/guest-services/download-disneyland-mobile-app/";
  const FAN = "https://thishappyplace.com/characters";
  const IQ = "https://www.themeparkiq.com/disneyland/character/schedule";

  K.charDayUrl = date => FAN + "?date=" + date;
  K.CHAR_SOURCES = [
    { name: "This Happy Place, the day's schedule", url: FAN },
    { name: "Disneyland app", url: APP },
    { name: "Disneyland character FAQ", url: FAQ },
    { name: "Character experiences", url: LIST },
    { name: "Theme Park IQ, a fan schedule", url: IQ },
  ];

  const S = (park, land, place) => ({ park, land, place });
  const seen = "Usual areas come from This Happy Place on the dates named here. No clock time is stored.";

  K.CHARACTERS = [
    { id: "ch-mickey", group: "classics", title: "Mickey Mouse",
      spots: [S("disneyland", "tt", "Mickey's House"), S("disneyland", "ms", "Town Square"), S("dca", "bvs", "Carthay Circle")],
      link: K.att("mickeys-house"),
      source: "Mickey's House is the official Disneyland meet. Town Square and Carthay Circle were listed on Nov 28, Dec 1, and Dec 2, 2026. " + seen },
    { id: "ch-minnie", group: "classics", title: "Minnie Mouse",
      spots: [S("disneyland", "tt", "Minnie's House"), S("disneyland", "ms", "Town Square"), S("dca", "bvs", "Carthay Circle")],
      link: K.att("minnies-house"),
      source: "Minnie's House is the official Disneyland meet. Town Square and Carthay Circle were listed on those same three days. " + seen },
    { id: "ch-goofy", group: "classics", title: "Goofy",
      spots: [S("disneyland", "ms", "Town Square"), S("disneyland", "tt", "Near CenTOONial Park"), S("dca", "bvs", "Carthay Circle")],
      link: LIST, source: "Listed at these three spots on Nov 28, Dec 1, and Dec 2, 2026. " + seen },
    { id: "ch-donald", group: "classics", title: "Donald Duck",
      spots: [S("disneyland", "ms", "Town Square"), S("disneyland", "tt", "Near CenTOONial Park"), S("dca", "bvs", "Carthay Circle")],
      link: LIST, source: "Each of these spots was listed on at least two of Nov 28, Dec 1, and Dec 2, 2026. " + seen },
    { id: "ch-daisy", group: "classics", title: "Daisy Duck",
      spots: [S("dca", "bvs", "Carthay Circle"), S("disneyland", "ms", "Town Square"), S("disneyland", "tt", "Near CenTOONial Park")],
      link: LIST, source: "Carthay Circle and CenTOONial Park were listed on all three days. Town Square was listed on two. " + seen },
    { id: "ch-pluto", group: "classics", title: "Pluto",
      spots: [S("disneyland", "ms", "Town Square"), S("disneyland", "tt", "Near CenTOONial Park"), S("dca", "gp", "Grizzly Peak Airfield")],
      link: LIST, source: "Each of these spots was listed on two of the three days. " + seen },
    { id: "ch-chip", group: "classics", title: "Chip",
      spots: [S("disneyland", "ms", "Town Square"), S("dca", "gp", "Redwood Creek Challenge Trail")],
      link: LIST, source: "Both spots were listed on Nov 28 and Dec 2, 2026. " + seen },
    { id: "ch-dale", group: "classics", title: "Dale",
      spots: [S("disneyland", "ms", "Town Square"), S("dca", "gp", "Redwood Creek Challenge Trail")],
      link: LIST, source: "Both spots were listed on Nov 28 and Dec 2, 2026. " + seen },
    { id: "ch-clarabelle", group: "classics", title: "Clarabelle Cow",
      spots: [S("disneyland", "ms", "Town Square")],
      link: LIST, source: "Listed at Town Square on Nov 28 and Dec 2, 2026. " + seen },

    { id: "ch-woody", group: "pixar", title: "Woody",
      spots: [S("disneyland", "fr", "Big Thunder Falls"), S("dca", "pp", "Toy Story Boardwalk")],
      link: FAN, source: "Big Thunder Falls was listed on all three days. The boardwalk was listed on two. " + seen },
    { id: "ch-jessie", group: "pixar", title: "Jessie",
      spots: [S("disneyland", "fr", "Big Thunder Falls"), S("dca", "pp", "Toy Story Boardwalk")],
      link: FAN, source: "Big Thunder Falls was listed on Nov 28 and Dec 1. The boardwalk was listed on Nov 28 and Dec 2. " + seen },
    { id: "ch-buzz", group: "pixar", title: "Buzz Lightyear",
      spots: [S("dca", "pp", "Toy Story Boardwalk")],
      link: FAN, source: "Listed on the boardwalk on Nov 28 and Dec 2, 2026. " + seen },
    { id: "ch-bopeep", group: "pixar", title: "Bo Peep",
      spots: [S("dca", "pp", "Toy Story Boardwalk")],
      link: FAN, source: "Listed on the boardwalk on Nov 28 and Dec 2, 2026. " + seen },
    { id: "ch-rex", group: "pixar", title: "Rex",
      spots: [S("dca", "pp", "Pixar Pier Band Shell")],
      link: FAN, source: "Listed at the band shell on Nov 28 and Dec 2, 2026. " + seen },
    { id: "ch-sulley", group: "pixar", title: "Sulley", spots: [],
      link: FAN, source: "This Happy Place did not list Sulley on Nov 28, Dec 1, or Dec 2, 2026. No area and no time are stored." },
    { id: "ch-mike", group: "pixar", title: "Mike Wazowski", spots: [],
      link: FAN, source: "This Happy Place did not list Mike on Nov 28, Dec 1, or Dec 2, 2026. No area and no time are stored." },
    { id: "ch-joy", group: "pixar", title: "Joy",
      spots: [S("dca", "pp", "Pixar Pier Band Shell")],
      link: FAN, source: "Listed at the band shell on Nov 28 and Dec 2, 2026. " + seen },
    { id: "ch-sadness", group: "pixar", title: "Sadness",
      spots: [S("dca", "pp", "Pixar Pier Band Shell")],
      link: FAN, source: "Listed at the band shell on Nov 28 and Dec 2, 2026. " + seen },
    { id: "ch-mrincredible", group: "pixar", title: "Mr. Incredible",
      spots: [S("dca", "pp", "Incredibles Park")],
      link: FAN, source: "Listed once, on Dec 2, 2026, roaming Incredibles Park. " + seen },
    { id: "ch-mcqueen", group: "pixar", title: "Lightning McQueen",
      spots: [S("dca", "cl", "Radiator Springs")],
      link: FAN, source: "Listed cruising Radiator Springs on Nov 28 and Dec 2, 2026. " + seen },
    { id: "ch-mater", group: "pixar", title: "Mater",
      spots: [S("dca", "cl", "Radiator Springs")],
      link: FAN, source: "Listed cruising Radiator Springs on Nov 28 and Dec 2, 2026. " + seen },

    { id: "ch-aurora", group: "princess", title: "Princess Aurora",
      spots: [S("disneyland", "ff", "Fantasy Faire Courtyard")],
      link: K.ent("character-meet-princesses-royal-hall"),
      source: "Listed in the courtyard on Nov 28, Dec 1, and Dec 2, 2026. Royal Hall is the posted princess meet nearby. " + seen },
    { id: "ch-belle", group: "princess", title: "Belle",
      spots: [S("disneyland", "ff", "Fantasy Faire Courtyard")],
      link: K.ent("character-meet-princesses-royal-hall"),
      source: "Listed in the courtyard on Nov 28, 2026. " + seen },
    { id: "ch-cinderella", group: "princess", title: "Cinderella",
      spots: [S("disneyland", "ff", "Royal Hall")],
      link: K.ent("character-meet-princesses-royal-hall"),
      source: "Listed at Royal Hall on Nov 28, 2026. " + seen },
    { id: "ch-rapunzel", group: "princess", title: "Rapunzel",
      spots: [S("disneyland", "ff", "Fantasy Faire Courtyard")],
      link: K.ent("character-meet-princesses-royal-hall"),
      source: "Listed in the courtyard on Nov 28, Dec 1, and Dec 2, 2026. " + seen },
    { id: "ch-snow", group: "princess", title: "Snow White",
      spots: [S("disneyland", "ff", "Fantasy Faire Courtyard")],
      link: K.ent("character-meet-princesses-royal-hall"),
      source: "Listed in the courtyard on Nov 28, Dec 1, and Dec 2, 2026. " + seen },
    { id: "ch-tiana", group: "princess", title: "Princess Tiana",
      spots: [S("disneyland", "nos", "Orleans Street")],
      link: LIST, source: "Listed on Orleans Street on Nov 28 and Dec 2, 2026. " + seen },
    { id: "ch-moana", group: "princess", title: "Moana",
      spots: [S("disneyland", "fl", "small world Promenade")],
      link: LIST, source: "Listed on the promenade on Nov 28 and Dec 2, 2026. " + seen },
    { id: "ch-merida", group: "princess", title: "Merida",
      spots: [S("disneyland", "fl", "small world Promenade")],
      link: LIST, source: "Listed on the promenade on Dec 2, 2026. " + seen },
    { id: "ch-pocahontas", group: "princess", title: "Pocahontas",
      spots: [S("disneyland", "fr", "Near the Petrified Tree")],
      link: LIST, source: "Listed near the Petrified Tree on Nov 28, Dec 1, and Dec 2, 2026. " + seen },

    { id: "ch-anna", group: "frozen", title: "Anna",
      spots: [S("dca", "hw", "Disney Animation Building")],
      link: K.cent("character-meet-anna-and-elsa-frozen"),
      source: "Listed at the Animation Building on Nov 28, Dec 1, and Dec 2, 2026. Dec 2 also listed Fantasy Faire once, and that one day is not saved as a usual area. " + seen },
    { id: "ch-elsa", group: "frozen", title: "Elsa",
      spots: [S("dca", "hw", "Disney Animation Building")],
      link: K.cent("character-meet-anna-and-elsa-frozen"),
      source: "Listed at the Animation Building on Nov 28, Dec 1, and Dec 2, 2026. Anna and Elsa's Royal Welcome is the official meet. " + seen },
    { id: "ch-olaf", group: "frozen", title: "Olaf", spots: [],
      link: K.cent("character-meet-anna-and-elsa-frozen"),
      source: "This Happy Place did not list Olaf on Nov 28, Dec 1, or Dec 2, 2026. No area and no time are stored. Anna and Elsa's page is linked because that is the posted Frozen meet." },

    { id: "ch-santa", group: "santa", title: "Santa Claus",
      from: "2026-11-13", to: "2026-12-24",
      spots: [S("disneyland", "tt", "Mickey's Toontown Trolley Barn"), S("dca", "gp", "Ahwahnee Camp Circle")],
      link: "https://disneyland.disney.go.com/entertainment/disneyland/toontown-trolley-barn-santa/",
      source: "This Happy Place's holiday note on Dec 2, 2026 names the Trolley Barn through December 24 and Ahwahnee Camp Circle. That note says to check the Disneyland app for the day's hours. No clock time is stored." },
  ];

  K.charInParks = (c, parks, first) => {
    const spots = (c.spots || []).filter(s => parks.indexOf(s.park) >= 0);
    const home = spots.filter(s => s.park === first)[0] || spots[0] || null;
    return { spots, home };
  };
  K.charAreas = spots => (spots || []).map(s => (s.park === "dca" ? "California Adventure" : "Disneyland") + ", " + s.place).join(". ");

  K.CHAR_GROUP = {
    mickeyhouse: "classics", minniehouse: "classics", dcapals: "classics",
    royalhall: "princess", annaelsa: "frozen",
  };
  K.CHAR_LABEL = { classics: "Mickey and friends", pixar: "Pixar", princess: "Princesses", frozen: "Frozen", santa: "Santa" };

  const MICKEY_PAGE = "https://disneyland.disney.go.com/attractions/disneyland/mickeys-house/";
  const MINNIE_PAGE = "https://disneyland.disney.go.com/attractions/disneyland/minnies-house/";
  const JESSIE_PAGE = "https://disneyland.disney.go.com/attractions/disney-california-adventure/jessies-critter-carousel/";
  K.CHAR_FACE = {
    "ch-mickey": { src: "assets/characters/mickey.jpg", page: MICKEY_PAGE },
    "ch-minnie": { src: "assets/characters/minnie.jpg", page: MINNIE_PAGE },
    "ch-jessie": { src: "assets/characters/jessie.jpg", page: JESSIE_PAGE },
  };
})(window.DDK);
