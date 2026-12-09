import { apiCache, apiClientWithRetry } from "../utils/apiclients.js";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org";
const GEOAPIFY_URL = "https://api.geoapify.com/v2/places";
const GEOAPIFY_API_KEY = import.meta.env?.VITE_GEOAPIFY_API_KEY;
const CATEGORIES = [
  "catering.cafe", "catering.restaurant", "catering.fast_food",
  "catering.ice_cream", "catering.bar", "leisure", "tourism",
  "entertainment", "sport", "beach",
].join(",");

export const getLocationCoordinates = async (location) => {
  if (!location?.trim()) throw new Error("Please enter a location.");
  const cacheKey = `location:${location.trim().toLowerCase()}`;
  const cached = apiCache.get(cacheKey);
  if (cached) return cached;

  const url = `${NOMINATIM_URL}/search?format=jsonv2&limit=1&q=${encodeURIComponent(location)}`;
  let data;
  try {
    data = await apiClientWithRetry(url, { maxRetries: 1 });
  } catch (error) {
    throw new Error("Location lookup is unavailable. Please try again shortly.", { cause: error });
  }
  if (!Array.isArray(data)) throw new Error("Location lookup returned an invalid response.");
  if (!data.length) throw new Error("Location not found.");
  if (data[0].lat == null || data[0].lon == null || String(data[0].lat).trim() === "" || String(data[0].lon).trim() === "") {
    throw new Error("Location lookup returned invalid coordinates.");
  }
  const lat = Number(data[0].lat);
  const lon = Number(data[0].lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    throw new Error("Location lookup returned invalid coordinates.");
  }
  const coordinates = { lat, lon, name: data[0].name, osmType: data[0].osm_type, osmId: data[0].osm_id };
  apiCache.set(cacheKey, coordinates);
  return coordinates;
};

export const walkingRadius = (travelTime) => {
  const match = /^(15|30|45|60)\s*mins?$/.exec(travelTime || "");
  return match ? Number(match[1]) * 1000 / 12 : 3000;
};

export const getNearbyPlaces = async (lat, lon, radius = 3000) => {
  if (!GEOAPIFY_API_KEY) throw new Error("Geoapify API key is missing.");
  const cacheKey = `places:${lat}:${lon}:${radius}`;
  const cached = apiCache.get(cacheKey);
  if (cached) return cached;
  const params = new URLSearchParams({
    categories: CATEGORIES,
    filter: `circle:${lon},${lat},${radius}`,
    bias: `proximity:${lon},${lat}`,
    limit: "50",
    apiKey: GEOAPIFY_API_KEY,
  });
  const data = await apiClientWithRetry(`${GEOAPIFY_URL}?${params}`, {
    timeout: 20000,
    maxRetries: 1,
  });
  if (!Array.isArray(data.features)) throw new Error("Places service returned an invalid response.");
  apiCache.set(cacheKey, data.features);
  return data.features;
};

const hasCategory = (categories, value) =>
  categories.some((category) => category === value || category.startsWith(`${value}.`));

export const getPlacePrice = (categories = []) => {
  const prices = [
    ["catering.restaurant", "₹₹₹", "₹1,200–₹2,500"],
    ["catering.fast_food", "₹", "₹100–₹500"],
    ["catering.cafe", "₹₹", "₹500–₹1,200"],
    ["tourism.sights", "Free", "Free"],
    ["beach", "Free", "Free"],
    ["tourism", "₹", "₹100–₹500"],
    ["catering", "₹₹", "₹500–₹1,200"],
    ["entertainment", "₹₹", "₹500–₹1,200"],
    ["leisure", "₹₹", "₹500–₹1,200"],
    ["sport", "₹₹", "₹500–₹1,200"],
  ];
  const match = prices.find(([category]) => hasCategory(categories, category));
  return match ? { symbol: match[1], range: match[2] } : { symbol: "₹₹", range: "₹500–₹1,200" };
};

const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

// Only interpret simple weekly OSM hours; complex rules, holidays and exceptions remain unverified.
export const isClosedAt = (hours, date, time) => {
  if (!hours || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time || "")) return false;
  if (hours.trim() === "24/7") return false;
  const rules = hours.split(";").map((rule) => rule.trim().match(
    /^(Mo|Tu|We|Th|Fr|Sa|Su)(?:-(Mo|Tu|We|Th|Fr|Sa|Su))? (\d{2}):(\d{2})-(\d{2}):(\d{2})$/,
  ));
  if (rules.some((rule) => !rule)) return false;
  const dateValue = new Date(`${date}T00:00:00Z`);
  const [hour, minute] = time.split(":").map(Number);
  if (Number.isNaN(dateValue.getTime()) || dateValue.toISOString().slice(0, 10) !== date || hour > 23 || minute > 59) return false;
  const currentDay = dateValue.getUTCDay();
  const currentTime = hour * 60 + minute;
  const periods = [];
  for (const [, startDay, endDay, startHour, startMinute, endHour, endMinute] of rules) {
    const start = Number(startHour) * 60 + Number(startMinute);
    const end = Number(endHour) * 60 + Number(endMinute);
    if (Number(startHour) > 23 || Number(endHour) > 24 || Number(startMinute) > 59 ||
        Number(endMinute) > 59 || (Number(endHour) === 24 && Number(endMinute) !== 0) || start === end) return false;
    const startIndex = days.indexOf(startDay);
    const endIndex = days.indexOf(endDay || startDay);
    for (let day = startIndex; ; day = (day + 1) % 7) {
      periods.push({ day, start, end });
      if (day === endIndex) break;
    }
  }
  return !periods.some(({ day, start, end }) =>
    (day === currentDay && currentTime >= start && (end > start ? currentTime < end : true)) ||
    (end < start && (day + 1) % 7 === currentDay && currentTime < end));
};

const distanceMeters = (lat1, lon1, lat2, lon2) => {
  const radians = (value) => value * Math.PI / 180;
  const dLat = radians(lat2 - lat1);
  const dLon = radians(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(a)));
};

const normalized = (value) => (value || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export const transformPlaces = (rawPlaces, origin, planner = {}) => {
  const seenIds = new Set();
  const seenPlaces = new Set();
  const radius = walkingRadius(planner.travelTime);
  const startingNames = [planner.location?.split(",")[0], origin.name].map(normalized).filter(Boolean);

  return rawPlaces.flatMap((place) => {
    const p = place.properties || {};
    const categories = Array.isArray(p.categories) ? p.categories : [];
    const lat = Number(p.lat ?? place.geometry?.coordinates?.[1]);
    const lon = Number(p.lon ?? place.geometry?.coordinates?.[0]);
    if (!p.name || !p.place_id || !Number.isFinite(lat) || !Number.isFinite(lon)) return [];
    const distance = distanceMeters(origin.lat, origin.lon, lat, lon);
    if (distance > radius) return [];
    const raw = p.datasource?.raw || {};
    const sameOsm = origin.osmId != null && raw.osm_id != null &&
      String(origin.osmId) === String(raw.osm_id) && origin.osmType === raw.osm_type;
    if (sameOsm || (distance < 150 && startingNames.includes(normalized(p.name)))) return [];
    const duplicateKey = `${normalized(p.name)}:${lat.toFixed(4)}:${lon.toFixed(4)}`;
    if (seenIds.has(p.place_id) || seenPlaces.has(duplicateKey)) return [];
    seenIds.add(p.place_id);
    seenPlaces.add(duplicateKey);
    const hours = p.opening_hours || raw.opening_hours;
    if (typeof hours === "string" && isClosedAt(hours, planner.date, planner.time)) return [];

    const has = (category) => hasCategory(categories, category);
    const vibe = [];
    if (has("catering") || has("tourism") || has("entertainment")) vibe.push("Aesthetic");
    if (has("leisure") || has("catering")) vibe.push("Chill");
    if (has("entertainment") || has("beach")) vibe.push("Fun");
    if (has("catering") || has("tourism") || has("beach")) vibe.push("Romantic");
    if (has("sport") || has("beach") || has("tourism") || has("leisure")) vibe.push("Adventurous");
    if (!vibe.length) vibe.push("Chill");
    const category = has("catering") ? "café or restaurant" : has("leisure") ? "leisure spot" :
      has("tourism") ? "attraction" : has("entertainment") ? "entertainment venue" : "place";
    const price = getPlacePrice(categories);
    const hour = Number(planner.time?.split(":")[0]);
    const evening = Number.isFinite(hour) && (hour >= 18 || hour < 5);
    let score = 0;
    if (has("catering")) score += 2;
    if (evening && (has("catering.restaurant") || has("catering.bar"))) score += 2;
    if (planner.activity === "Concert" && (has("catering.cafe") || has("catering.restaurant"))) score += 2;
    if (planner.activity === "Movie" && (has("catering.ice_cream") || has("leisure"))) score += 2;
    if (planner.activity === "Restaurant" && (has("leisure") || has("tourism"))) score += 2;
    return [{
      id: `geoapify:${p.place_id}`,
      source: "live",
      title: p.name,
      description: `Nearby ${category}. Hours unverified; check before visiting.`,
      address: p.formatted,
      image: null,
      vibe,
      places: [{ id: p.place_id, name: p.name }],
      duration: "Flexible",
      travelTime: `${(distance / 1000).toFixed(1)} km straight-line`,
      budget: price.range,
      price: price.symbol,
      stops: 1,
      planner,
      score,
      distance,
      lat,
      lon,
      category,
    }];
  }).sort((a, b) => b.score - a.score || a.distance - b.distance);
};

export const createOutingCombinations = (places, planner) => {
  const maximum = { "₹": 500, "₹₹": 1200, "₹₹₹": 2500, "₹₹₹₹": Infinity };
  const estimatedCost = { Free: 0, "₹": 500, "₹₹": 1200, "₹₹₹": 2500, "₹₹₹₹": 2500 };
  const radius = walkingRadius(planner.travelTime);
  const combinations = [];
  for (let first = 0; first < places.length && combinations.length < 3; first++) {
    for (let second = first + 1; second < places.length && combinations.length < 3; second++) {
      const a = places[first];
      const b = places[second];
      if (a.category === b.category || distanceMeters(a.lat, a.lon, b.lat, b.lon) > radius) continue;
      if (planner.budget && estimatedCost[a.price] + estimatedCost[b.price] > maximum[planner.budget]) continue;
      combinations.push({
        id: `combination:${a.id}:${b.id}`,
        source: "live",
        title: `${a.title} + ${b.title}`,
        description: "Suggested stops after your activity. Check opening hours and travel between stops.",
        image: null,
        vibe: a.vibe.filter((vibe) => b.vibe.includes(vibe)),
        places: [a, b].map((place) => ({ id: place.id, name: place.title, address: place.address })),
        duration: "Flexible",
        travelTime: "Route not calculated",
        price: `${a.price} + ${b.price}`,
        budget: `${a.budget} + ${b.budget}`,
        stops: 2,
        planner,
      });
    }
  }
  return combinations;
};

export const searchPlaces = async (planner) => {
  const origin = await getLocationCoordinates(planner.location);
  const rawPlaces = await getNearbyPlaces(origin.lat, origin.lon, walkingRadius(planner.travelTime));
  return transformPlaces(rawPlaces, origin, planner);
};
