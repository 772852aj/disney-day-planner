/*
  Rider Switch and height splits for one group. Heights and the under-7 rule come from Disney's pages.
  This does not invent a "sit between two adults" list. No official page found for that seating rule is cited here.
*/
window.DDParty = (function () {
  const HEIGHT = "https://disneyland.disney.go.com/faq/parks/height-requirements/";
  const RULES = "https://disneyland.disney.go.com/guest-services/park-rules/";
  const SWITCH = "https://disneyland.disney.go.com/guest-services/rider-switch/";
  // Inches a shorter rider must be accompanied by. Official height FAQ, read 2026-12-02.
  const ACCOMPANY = { autopia: 54, sillyswings: 48 };

  const names = list => list.map(p => p.name).filter(Boolean).reduce((a, n, i, arr) => a + (i === 0 ? "" : i === arr.length - 1 ? " and " : ", ") + n, "");

  function ridePlan(item, people) {
    const all = (people || []).filter(p => p && p.id);
    const adults = all.filter(p => p.role !== "kid");
    const kids = all.filter(p => p.role === "kid");
    const limit = item && item.minInches ? item.minInches : 0;
    const tooShort = kids.filter(k => limit && (k.inches || 0) < limit);
    const can = kids.filter(k => !limit || (k.inches || 0) >= limit);
    const young = kids.filter(k => k.age == null || k.age < 7);
    const withInches = item && ACCOMPANY[item.id] ? ACCOMPANY[item.id] : 0;
    const needCompanion = can.filter(k => withInches && (k.inches || 0) < withInches);
    const tallAdults = adults.filter(a => !withInches || (a.inches || 0) >= withInches);
    const offers = !!(item && /Rider Switch/i.test(item.note || ""));
    const lines = [];
    let conflict = "";

    if (!kids.length) return { offers, conflict: "", lines: [], tooShort: [], can: can.map(k => k.id), sources: [HEIGHT, RULES, SWITCH] };

    if (tooShort.length && adults.length >= 2) {
      lines.push("One adult rides first. The other waits with " + names(tooShort) + ", then they swap.");
      lines.push("The waiting adult has " + tooShort.length + (tooShort.length === 1 ? " child" : " children") + ".");
    } else if (tooShort.length && adults.length < 2) {
      conflict = "Someone is too short, and Rider Switch needs a second adult to wait with them.";
    }

    if (needCompanion.length && withInches && !tallAdults.length) {
      conflict = "Riders under " + withInches + " inches need a companion who is " + withInches + " inches or taller, and nobody in the group is that tall.";
    } else if (needCompanion.length > 1 && tooShort.length && adults.length < needCompanion.length + 1) {
      conflict = "Riders under " + withInches + " inches need a companion who is " + withInches + " inches or taller. One adult stays with " + names(tooShort) + ", so only one companion is free for " + names(needCompanion) + ". Ride one child at a time, then swap.";
    } else if (needCompanion.length && adults.length) {
      lines.push("Under " + withInches + " inches, " + names(needCompanion) + " must ride with someone who is " + withInches + " inches or taller.");
    }

    const ridingYoung = can.filter(k => k.age == null || k.age < 7);
    if (!conflict && tooShort.length && adults.length === 2 && ridingYoung.length > 1) {
      conflict = "One adult waits with " + names(tooShort) + ". The other would ride with " + names(ridingYoung) + ". Disney says each child under 7 must be with someone 14 or older, and does not say whether one adult may ride with two children. Ask at the entrance before you split.";
    }

    if (tooShort.length === kids.length && kids.length && adults.length >= 2) {
      lines.push("No child is tall enough. The adults take turns. The second turn is one adult, because the children stay with the adult who is not riding.");
    }

    if (!tooShort.length && young.length && adults.length) {
      lines.push("Children under 7 ride with someone 14 or older. Ask if one adult may ride with more than one child.");
    }

    if (offers) lines.push("This ride's note says Rider Switch is offered. At the entrance, the whole group checks in. At most two people from the waiting group ride next.");
    else if (tooShort.length || limit) lines.push("Disney says Rider Switch is at most attractions. Ask at the entrance. This planner does not have a full official list.");

    const guess = kids.filter(k => k.estimated && limit && Math.abs((k.inches || 0) - limit) <= 2);
    if (guess.length) lines.push("Measure " + names(guess) + " before you trust this. The height on file is estimated from age.");

    return {
      offers, conflict, lines, withInches,
      tooShort: tooShort.map(k => k.id),
      can: can.map(k => k.id),
      sources: [HEIGHT, RULES, SWITCH],
    };
  }

  return { ridePlan, ACCOMPANY, HEIGHT, RULES, SWITCH };
})();
