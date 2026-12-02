/*
  Character meets the family can add. Times are included only when a page states them.
  Marvel characters are left out on purpose.
  Photos are crops from official Disneyland pages. Guests and cast members' faces are not in the saved files.
*/
(function (K) {
  const FAQ = "https://disneyland.disney.go.com/faq/parks/disney-character-visit/";
  const LIST = "https://disneyland.disney.go.com/o/character-experiences-at-disneyland-park.html";
  const FAN = "https://thishappyplace.com/characters";
  const APP = "https://disneyland.disney.go.com/guest-services/download-disneyland-mobile-app/";

  K.CHAR_SOURCES = [
    { name: "Disneyland character FAQ", url: FAQ },
    { name: "Character experiences", url: LIST },
    { name: "Disneyland app", url: APP },
    { name: "This Happy Place, a fan schedule", url: FAN },
  ];

  /* group: classics | princess | frozen | pixar. No marvel. */
  K.CHARACTERS = [
    { id: "ch-santa", group: "classics", title: "Santa Claus", park: "disneyland", land: "tt", dur: 25,
      from: "2026-11-13", to: "2026-12-24", window: [10 * 60 + 30, 16 * 60],
      note: "The official page lists Mickey's Toontown from 10:30 AM to 4:00 PM through December 24, 2026. Confirm that morning. Outdoor greeting can stop for rain.",
      link: "https://disneyland.disney.go.com/entertainment/disneyland/toontown-trolley-barn-santa/",
      source: "disneyland.com, Toontown Santa page" },
    { id: "ch-pixar", group: "pixar", title: "Pixar characters", park: "dca", land: "pp", dur: 20,
      note: "No single posted time. Toy Story friends and other Pixar characters move, and rain can cancel an outdoor meet. Check the source links.",
      link: FAN, source: "No day-specific time copied" },
  ];

  K.CHAR_GROUP = {
    mickeyhouse: "classics", minniehouse: "classics", dcapals: "classics",
    royalhall: "princess", annaelsa: "frozen",
  };
  K.CHAR_LABEL = { classics: "Mickey and friends", princess: "Princesses", frozen: "Frozen", pixar: "Pixar" };
  const MICKEY_PAGE = "https://disneyland.disney.go.com/attractions/disneyland/mickeys-house/";
  const MINNIE_PAGE = "https://disneyland.disney.go.com/attractions/disneyland/minnies-house/";
  const JESSIE_PAGE = "https://disneyland.disney.go.com/attractions/disney-california-adventure/jessies-critter-carousel/";
  K.CHAR_FACE = {
    mickeyhouse: { src: "assets/characters/mickey.jpg", page: MICKEY_PAGE },
    dcapals: { src: "assets/characters/mickey.jpg", page: MICKEY_PAGE },
    minniehouse: { src: "assets/characters/minnie.jpg", page: MINNIE_PAGE },
    "ch-pixar": { src: "assets/characters/jessie.jpg", page: JESSIE_PAGE },
  };
})(window.DDK);
