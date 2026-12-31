import test from "node:test";
import assert from "node:assert/strict";
import {
  buildItineraryOptions,
  createOutingCombinations,
  getPlacePrice,
  isClosedAt,
  locationAliasCandidates,
  createSelectedVenueAnchor,
  transformPlaces,
  walkingRadius,
} from "./placeService.js";

const origin = { lat: 19, lon: 72.8, name: "Concert Hall", osmType: "node", osmId: 1 };
const planner = { location: "Concert Hall", activity: "Concert", date: "2026-11-30", time: "20:00", travelTime: "30 min" };
const feature = (id, name, category, extra = {}) => ({
  properties: { place_id: id, name, lat: 19.001, lon: 72.801, categories: [category], ...extra },
});

test("walking radius follows the selected preference", () => {
  assert.equal(walkingRadius("15 min"), 1250);
  assert.equal(walkingRadius("60 min"), 5000);
});

test("Phoenix typo aliases resolve to the canonical Phoenix Market City Kurla query", () => {
  assert.deepEqual(
    locationAliasCandidates("peonix mall kurla"),
    ["phoenix market city kurla", "peonix mall kurla"],
  );
  assert.deepEqual(
    locationAliasCandidates("Pheonix Mall"),
    ["phoenix market city kurla", "Pheonix Mall", "phoenix market city"],
  );
});

test("R City Mall Ghatkopar creates a verified selected shopping anchor", () => {
  const anchor = createSelectedVenueAnchor(
    { location: "R City Mall Ghatkopar", activity: "Shopping" },
    {
      name: "R City Mall",
      displayName: "R City Mall, Ghatkopar, Mumbai",
      category: "shop",
      type: "mall",
      lat: 19.0997411,
      lon: 72.915661,
    },
  );
  assert.equal(anchor.title, "R City Mall Ghatkopar");
  assert.equal(anchor.selectedVenueAnchor, true);
  assert.equal(anchor.lat, 19.0997411);
  assert.equal(anchor.lon, 72.915661);
});

test("Pheonix Mall creates a verified selected venue anchor", () => {
  const anchor = createSelectedVenueAnchor(
    { location: "Pheonix Mall", activity: "Shopping" },
    {
      name: "Phoenix Market City Kurla",
      displayName: "Phoenix Market City Kurla, Mumbai",
      category: "shop",
      type: "mall",
      lat: 19.0862777,
      lon: 72.8892153,
    },
  );
  assert.equal(anchor.title, "Pheonix Mall");
  assert.equal(anchor.selectedVenueAnchor, true);
  assert.equal(anchor.lat, 19.0862777);
  assert.equal(anchor.lon, 72.8892153);
});

test("Pheonix Mall remains the selected Movie anchor", () => {
  const anchor = createSelectedVenueAnchor(
    { location: "Pheonix Mall", activity: "Movie" },
    {
      name: "Phoenix Market City Kurla",
      displayName: "Phoenix Market City Kurla, Mumbai",
      category: "shop",
      type: "mall",
      lat: 19.0862777,
      lon: 72.8892153,
    },
  );
  assert.equal(anchor.title, "Pheonix Mall");
  assert.equal(anchor.selectedVenueAnchor, true);
  assert.equal(anchor.category, "selected venue");
});

test("weekly hours handle selected dates and overnight periods without guessing complex rules", () => {
  assert.equal(isClosedAt("Mo-Fr 09:00-17:00", "2026-11-30", "20:00"), true);
  assert.equal(isClosedAt("Mo-Fr 09:00-17:00", "2026-11-30", "10:00"), false);
  assert.equal(isClosedAt("Mo 20:00-02:00", "2026-12-01", "01:00"), false);
  assert.equal(isClosedAt("Mo 20:00-02:00", "2026-12-01", "03:00"), true);
  assert.equal(isClosedAt("Mo-Fr 09:00-17:00; PH off", "2026-11-30", "20:00"), false);
  assert.equal(isClosedAt("24/7", "2026-11-30", "20:00"), false);
});

test("live results exclude the starting venue, duplicates, distant and closed places", () => {
  const places = transformPlaces([
    feature("venue", "Concert Hall", "entertainment", { lat: 19, lon: 72.8 }),
    feature("cafe", "Cafe", "catering.cafe"),
    feature("duplicate", "Cafe", "catering.cafe"),
    feature("closed", "Closed Cafe", "catering.cafe", { opening_hours: "Mo-Fr 09:00-17:00" }),
    feature("far", "Far Cafe", "catering.cafe", { lat: 20 }),
    feature("park", "Park", "leisure.park"),
  ], origin, planner);
  assert.deepEqual(places.map((place) => place.title), ["Cafe", "Park"]);
  assert.deepEqual(places[0].vibe, ["Aesthetic", "Chill", "Romantic"]);
  assert.match(places[0].description, /Hours unverified/);
  assert.equal(places[0].source, "live");
});

test("category prices prioritize specific categories over parent categories", () => {
  assert.equal(getPlacePrice(["catering", "catering.restaurant"]).symbol, "₹₹₹");
  assert.equal(getPlacePrice(["tourism.sights"]).symbol, "Free");
});

test("fun and adventurous places are classified from categories and names", () => {
  const places = transformPlaces([
    feature("gaming", "Gaming Zone", "entertainment.amusement_arcade"),
    feature("turf", "Turf", "sport.pitch"),
    feature("cycling", "Night Cycling", "activity.sport_club"),
    feature("trek", "Trekking Trail", "natural.mountain.peak"),
    feature("bowling", "Bowling Alley", "entertainment.bowling_alley"),
    feature("garden", "City Garden", "leisure.park.garden"),
    feature("lake", "Lakeside View", "natural.water.inland"),
  ], origin, { ...planner, activity: "Other" });
  const byTitle = Object.fromEntries(places.map((place) => [place.title, place]));
  assert.deepEqual(byTitle["Gaming Zone"].vibe, ["Fun"]);
  assert.deepEqual(byTitle.Turf.vibe, ["Fun", "Adventurous"]);
  assert.deepEqual(byTitle["Night Cycling"].vibe, ["Fun", "Adventurous"]);
  assert.deepEqual(byTitle["Trekking Trail"].vibe, ["Aesthetic", "Romantic", "Adventurous"]);
  assert.deepEqual(byTitle["Bowling Alley"].vibe, ["Fun"]);
  assert.deepEqual(byTitle["City Garden"].vibe, ["Chill"]);
  assert.deepEqual(byTitle["Lakeside View"].vibe, ["Aesthetic", "Romantic"]);
});

test("poor venue names are excluded and useful venues retain source information", () => {
  const places = transformPlaces([
    feature("cross", "Villagers Cross", "tourism.sights"),
    feature("junction", "Holy Cross Chowk", "tourism.sights"),
    feature("ground", "Holy Cross Grounds", "sport.pitch"),
    feature("cinema", "PVR Phoenix", "entertainment.cinema", {
      formatted: "Phoenix Marketcity, Kurla",
      datasource: { raw: { osm_id: 123, osm_type: "node", source: "openstreetmap" } },
    }),
  ], origin, { ...planner, activity: "Movie" });
  assert.deepEqual(places.map((place) => place.title), ["PVR Phoenix", "Holy Cross Grounds"]);
  assert.equal(places[0].sourceInfo.rawName, "PVR Phoenix");
  assert.equal(places[0].sourceInfo.address, "Phoenix Marketcity, Kurla");
  assert.equal(places[0].verificationStatus, "osm_place_record");
});

test("direct OSM image URLs are preserved as venue photos", () => {
  const places = transformPlaces([
    feature("photo", "Photo Cafe", "catering.cafe", {
      datasource: {
        raw: {
          image: "https://example.com/photo-cafe.jpg",
        },
      },
    }),
  ], origin, { ...planner, activity: "Restaurant" });
  assert.equal(places[0].image, "https://example.com/photo-cafe.jpg");
});

test("optional Google photo lookup is disabled without a Google key", async () => {
  const { getGooglePlacePhoto } = await import("./placeService.js");
  assert.equal(await getGooglePlacePhoto("PVR Kurla", "Kurla"), null);
});

test("combinations use live nearby places and respect estimated total budget", () => {
  const places = transformPlaces([
    feature("cafe", "Cafe", "catering.cafe"),
    feature("park", "Park", "leisure.park"),
  ], origin, planner);
  assert.equal(createOutingCombinations(places, { ...planner, budget: "₹" }).length, 0);
  const combinations = createOutingCombinations(places, { ...planner, budget: "₹₹₹" });
  assert.equal(combinations.length, 1);
  assert.deepEqual(combinations[0].places.map((place) => place.name), ["Cafe", "Park"]);
  assert.equal(combinations[0].source, "live");
});

test("one-hour itinerary allows a single main activity that fits", () => {
  const selectedAnchor = {
    id: "selected:cafe",
    source: "selected-venue",
    selectedVenueAnchor: true,
    title: "Selected Cafe",
    isMainActivity: true,
    category: "selected venue",
    planner: { activity: "Café" },
    qualityScore: 10,
    distance: 0,
    lat: 19,
    lon: 72.8,
  };
  const alternative = {
    id: "cafe:alternative",
    source: "live",
    title: "Alternative Cafe",
    isMainActivity: true,
    category: "café or restaurant",
    categories: ["catering.cafe"],
    planner: { activity: "Café" },
    qualityScore: 8,
    distance: 1000,
    lat: 19.001,
    lon: 72.801,
  };
  const options = buildItineraryOptions([selectedAnchor, alternative], {
    activity: "Café",
    selectedVibes: ["Aesthetic"],
    outingDuration: "1 hour",
    company: "Duo",
  });
  assert.equal(options.length > 0, true);
  assert.equal(options[0].stops.length, 1);
  assert.equal(options[0].stops[0].title, "Selected Cafe");
  assert.equal(options[0].estimatedDurationMinutes <= 60, true);
});

test("one-hour movie itinerary does not force a 150-minute movie into 60 minutes", () => {
  const selectedAnchor = {
    id: "selected:movie",
    source: "selected-venue",
    selectedVenueAnchor: true,
    title: "Selected Cinema",
    isMainActivity: true,
    category: "selected venue",
    planner: { activity: "Movie" },
    qualityScore: 10,
    distance: 0,
    lat: 19,
    lon: 72.8,
  };
  const options = buildItineraryOptions([selectedAnchor], {
    activity: "Movie",
    selectedVibes: ["Fun"],
    outingDuration: "1 hour",
    company: "Duo",
  });
  assert.equal(options.length, 0);
});

test("movie itinerary options keep cinema as anchor and add ordered complementary stops", () => {
  const places = transformPlaces([
    feature("cinema", "PVR Phoenix", "entertainment.cinema"),
    feature("restaurant", "Trio Spice", "catering.restaurant"),
    feature("arcade", "Gaming Zone", "entertainment.amusement_arcade"),
    feature("cafe", "Dessert Cafe", "catering.cafe"),
  ], origin, { ...planner, activity: "Movie", outingDuration: "4 hours", company: "Friends" });
  const options = buildItineraryOptions(places, {
    activity: "Movie",
    selectedVibes: ["Fun"],
    outingDuration: "4 hours",
    company: "Friends",
  });

  test("selected cinema venue remains the main anchor", () => {
    const selectedOrigin = {
      lat: 19,
      lon: 72.8,
      name: "PVR Kurla",
      osmType: "node",
      osmId: 1,
    };
    const places = transformPlaces([
      feature("selected", "PVR Kurla", "entertainment.cinema", {
        lat: 19,
        lon: 72.8,
        datasource: { raw: { osm_id: 1, osm_type: "node" } },
      }),
      feature("other", "Other Cinema", "entertainment.cinema"),
      feature("restaurant", "Trio Spice", "catering.restaurant"),
      feature("arcade", "Gaming Zone", "entertainment.amusement_arcade"),
    ], selectedOrigin, { ...planner, location: "PVR Kurla", activity: "Movie" });
    const options = buildItineraryOptions(places, {
      activity: "Movie",
      selectedVibes: ["Fun"],
      outingDuration: "4 hours",
      company: "Friends",
    });

    test("unverified selected venue remains the main anchor instead of being replaced", () => {
      const selectedAnchor = {
        id: "selected-unverified:pvrkurla",
        source: "selected-unverified",
        selectedVenueUnverified: true,
        title: "PVR Kurla",
        isMainActivity: true,
        category: "selected venue",
        planner: { activity: "Movie" },
        qualityScore: 0,
        distance: 0,
      };
      const cinema = feature("cinema", "Other Cinema", "entertainment.cinema");
      const arcade = feature("arcade", "Gaming Zone", "entertainment.amusement_arcade");
      const places = transformPlaces([cinema, arcade], origin, {
        ...planner,
        activity: "Movie",
      });
      const options = buildItineraryOptions([selectedAnchor, ...places], {
        activity: "Movie",
        selectedVibes: ["Fun"],
        outingDuration: "4 hours",
        company: "Friends",
      });
      assert.equal(options.length > 0, true);
      assert.equal(options[0].mainActivity, "Movie at PVR Kurla");
      assert.equal(options[0].stops[0].selectedVenueUnverified, true);
    });
    assert.equal(places[0].title, "PVR Kurla");
    assert.equal(options.length > 0, true);
    assert.equal(options[0].mainActivity, "Movie at PVR Kurla");
  });

  test("all moods generate itinerary options with relevant complementary stops", () => {
    const places = transformPlaces([
      feature("cinema", "PVR Phoenix", "entertainment.cinema"),
      feature("arcade", "Gaming Zone", "entertainment.amusement_arcade"),
      feature("turf", "Sports Turf", "sport.pitch"),
      feature("park", "City Park", "leisure.park"),
      feature("cafe", "Beautiful Cafe", "catering.cafe"),
      feature("gallery", "Art Gallery", "entertainment.culture.gallery"),
      feature("restaurant", "Romantic Restaurant", "catering.restaurant"),
      feature("lake", "Lakeside View", "natural.water.inland"),
    ], origin, { ...planner, activity: "Movie" });
    const moodExpected = {
      Fun: "Gaming Zone",
      Adventurous: "Sports Turf",
      Chill: "City Park",
      Aesthetic: "Beautiful Cafe",
      Romantic: "Romantic Restaurant",
    };
    Object.entries(moodExpected).forEach(([mood, expectedTitle]) => {
      const options = buildItineraryOptions(places, {
        activity: "Movie",
        selectedVibes: [mood],
        outingDuration: "4 hours",
        company: "Friends",
      });

      test("selected mood options use different complementary places", () => {
        const places = transformPlaces([
          feature("cinema", "PVR Phoenix", "entertainment.cinema"),
          feature("arcade1", "Gaming Zone One", "entertainment.amusement_arcade"),
          feature("arcade2", "Gaming Zone Two", "entertainment.amusement_arcade"),
          feature("arcade3", "Gaming Zone Three", "entertainment.amusement_arcade"),
        ], origin, { ...planner, activity: "Movie" });
        const options = buildItineraryOptions(places, {
          activity: "Movie",
          selectedVibes: ["Fun"],
          outingDuration: "4 hours",
          company: "Friends",
        });
        const optionTitles = options.map((option) =>
          option.stops.map((place) => place.title).join("|"),
        );
        assert.equal(new Set(optionTitles).size, optionTitles.length);
        assert.equal(options[0].stops.some((place) => place.title === "Gaming Zone One"), true);
        assert.equal(options[1].stops.some((place) => place.title === "Gaming Zone Two"), true);
        assert.equal(options[2].stops.some((place) => place.title === "Gaming Zone Three"), true);
      });

      test("practical anchor distance excludes distant neighbourhoods", () => {
        const selectedAnchor = {
          id: "selected:pvr",
          source: "selected-unverified",
          selectedVenueUnverified: true,
          title: "PVR Kurla",
          isMainActivity: true,
          category: "selected venue",
          planner: { activity: "Movie" },
          qualityScore: 0,
          distance: 0,
          lat: 19,
          lon: 72.8,
        };
        const nearby = {
          id: "nearby",
          title: "Nearby Cafe",
          category: "café or restaurant",
          vibe: ["Chill"],
          isMainActivity: false,
          lat: 19.03,
          lon: 72.81,
          distance: 4000,
          qualityScore: 30,
          estimatedPriceSymbol: "₹₹",
          price: "₹₹",
        };
        const distant = {
          id: "distant",
          title: "Lower Parel Venue",
          category: "café or restaurant",
          vibe: ["Chill"],
          isMainActivity: false,
          lat: 19.1,
          lon: 72.9,
          distance: 14000,
          qualityScore: 30,
          estimatedPriceSymbol: "₹₹",
          price: "₹₹",
        };
        const places = [nearby, distant];
        const options = buildItineraryOptions([selectedAnchor, ...places], {
          activity: "Movie",
          selectedVibes: ["Chill"],
          outingDuration: "4 hours",
          company: "Friends",
        });
        assert.equal(options.length > 0, true);
        options.forEach((option) => {
          assert.equal(
            option.stops.some((place) => place.title === "Lower Parel Venue"),
            false,
          );
        });
      });
      assert.equal(options.length > 0, true);
      assert.equal(
        options.some((option) =>
          option.stops.some((place) => place.title === expectedTitle)),
        true,
        `${mood} should include ${expectedTitle}`,
      );
    });
  });
  assert.equal(options.length > 0, true);
  options.forEach((option) => {
    assert.equal(option.stops.some((place) => place.title === "PVR Phoenix"), true);
    assert.equal(option.stops.some((place) => place.estimatedStopMinutes > 0), true);
    assert.equal(option.exactScheduleUnavailable, true);
  });
});
