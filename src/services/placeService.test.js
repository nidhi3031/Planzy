import test from "node:test";
import assert from "node:assert/strict";
import { createOutingCombinations, getPlacePrice, isClosedAt, transformPlaces, walkingRadius } from "./placeService.js";

const origin = { lat: 19, lon: 72.8, name: "Concert Hall", osmType: "node", osmId: 1 };
const planner = { location: "Concert Hall", activity: "Concert", date: "2026-11-30", time: "20:00", travelTime: "30 min" };
const feature = (id, name, category, extra = {}) => ({
  properties: { place_id: id, name, lat: 19.001, lon: 72.801, categories: [category], ...extra },
});

test("walking radius follows the selected preference", () => {
  assert.equal(walkingRadius("15 min"), 1250);
  assert.equal(walkingRadius("60 min"), 5000);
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
