import { apiCache, apiClientWithRetry } from "../utils/apiclients.js";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org";
const GEOAPIFY_URL = "https://api.geoapify.com/v2/places";
const GEOAPIFY_DETAILS_URL = "https://api.geoapify.com/v2/place-details";
const GEOAPIFY_ROUTING_URL = "https://api.geoapify.com/v1/routing";
const GEOAPIFY_API_KEY = import.meta.env?.VITE_GEOAPIFY_API_KEY;
const GOOGLE_PLACES_API_KEY = import.meta.env?.VITE_GOOGLE_PLACES_API_KEY;
const GOOGLE_PLACES_URL = "https://places.googleapis.com/v1/places:searchText";
const CATEGORIES = [
  "entertainment",
  "entertainment.cinema",
  "entertainment.activity_park",
  "entertainment.activity_park.climbing",
  "entertainment.activity_park.trampoline",
  "entertainment.amusement_arcade",
  "entertainment.bowling_alley",
  "entertainment.culture",
  "entertainment.escape_game",
  "entertainment.flying_fox",
  "entertainment.miniature_golf",
  "entertainment.museum",
  "entertainment.planetarium",
  "entertainment.theme_park",
  "entertainment.water_park",
  "entertainment.zoo",
  "sport",
  "sport.dive_centre",
  "sport.fishing",
  "sport.golf_course",
  "sport.horse_riding",
  "sport.ice_rink",
  "sport.pitch",
  "sport.shooting",
  "sport.skateboard",
  "sport.sports_centre",
  "sport.sports_hall",
  "sport.stadium",
  "sport.swimming_pool",
  "sport.track",
  "activity",
  "activity.sport_club",
  "activity.events_venue",
  "leisure",
  "leisure.park",
  "leisure.park.garden",
  "leisure.park.nature_reserve",
  "leisure.picnic",
  "leisure.playground",
  "natural",
  "natural.mountain",
  "natural.water",
  "natural.protected_area",
  "national_park",
  "camping",
  "camping.camp_site",
  "tourism",
  "tourism.attraction",
  "tourism.attraction.viewpoint",
  "tourism.sights",
  "beach",
  "rental.bicycle",
  "rental.boat",
  "commercial.outdoor_and_sport",
  "commercial.outdoor_and_sport.bicycle",
  "commercial.outdoor_and_sport.water_sports",
  "commercial.hobby.games",
  "commercial.toy_and_game",
  "commercial.video_and_music",
  "highway.cycleway",
  "highway.path",
  "highway.track",
  "commercial.shopping_mall",
  "commercial.marketplace",
  "catering.cafe",
  "catering.coffee_shop",
  "catering.restaurant",
  "catering.fast_food",
  "catering.ice_cream",
  "entertainment.bowling_alley",
  "entertainment.escape_game",
  "entertainment.amusement_arcade",
  "entertainment.museum",
  "entertainment.culture.gallery",
  "leisure.park",
].join(",");
const TEXT_CATEGORIES = [
  "entertainment",
  "sport",
  "activity",
  "leisure",
  "natural",
  "tourism",
  "camping",
  "rental",
  "commercial.outdoor_and_sport",
  "commercial.hobby.games",
  "commercial.toy_and_game",
  "highway.cycleway",
  "highway.path",
  "highway.track",
].join(",");
const TEXT_DISCOVERY_TERMS = [
  "gaming",
  "video game",
  "go kart",
  "paintball",
  "laser tag",
  "cycling",
  "night cycling",
  "trekking",
  "hiking",
  "kayaking",
  "rock climbing",
  "adventure park",
  "camping",
  "water sports",
  "turf",
  "vr gaming",
];
const MOOD_DISCOVERY_CATEGORIES = {
  Fun: [
    "entertainment",
    "sport",
    "activity",
    "commercial.hobby.games",
    "commercial.toy_and_game",
  ],
  Adventurous: [
    "sport",
    "natural",
    "camping",
    "rental.bicycle",
    "rental.boat",
    "highway.path",
    "highway.track",
  ],
  Chill: [
    "leisure",
    "catering.cafe",
    "catering.restaurant",
    "natural",
    "tourism",
  ],
  Aesthetic: [
    "tourism",
    "natural",
    "entertainment.culture",
    "entertainment.museum",
    "catering.cafe",
  ],
  Romantic: [
    "catering.cafe",
    "catering.restaurant",
    "tourism",
    "natural",
    "beach",
  ],
};
const ACTIVITY_CATEGORY_SEARCHES = {
  Movie: ["entertainment.cinema"],
  Shopping: ["commercial.shopping_mall", "commercial.marketplace"],
  Restaurant: ["catering.cafe", "catering.restaurant", "catering.fast_food", "catering.ice_cream"],
  Concert: ["entertainment.culture.theatre"],
  Café: ["catering.cafe", "catering.coffee_shop", "catering.fast_food"],
  Adventure: ["sport", "natural", "entertainment.activity_park"],
  Dining: ["catering.restaurant", "catering.cafe", "catering.fast_food"],
  Explore: ["tourism", "natural", "leisure"],
  Event: ["entertainment.culture.theatre", "activity.events_venue"],
};
const GENERIC_NAME_PARTS = [
  "cross",
  "chowk",
  "junction",
  "road",
  "street",
  "lane",
  "highway",
  "flyover",
  "bridge",
  "circle",
  "naka",
  "junction point",
];
const GENERIC_NAMES = new Set([
  "cross",
  "junction",
  "road",
  "street",
  "lane",
  "highway",
  "flyover",
  "bridge",
  "circle",
  "naka",
  "place",
  "point",
  "area",
  "location",
  "landmark",
  "station",
  "bus stop",
]);

const aliasLocationText = (value) =>
  (value || "")
    .toLowerCase()
    .replace(/\b(peonix|phenix|pheonix|ponix)\b/g, "phoenix")
    .replace(/\bncpa\b/g, "national centre for the performing arts")
    .replace(/\bmarketcity\b/g, "market city")
    .replace(/\bphoenix\s+mall\b/g, "phoenix market city")
    .replace(/\s+/g, " ")
    .trim();

export const locationAliasCandidates = (location) => {
  const alias = aliasLocationText(location);
  const candidates = [alias, location.trim()];
  const original = (location || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
  const phoenixMall =
    /\b(peonix|phenix|pheonix|ponix|phoenix)\b/.test(original) &&
    /\bmall\b/.test(original);
  if (phoenixMall) {
    candidates.splice(
      0,
      candidates.length,
      "phoenix market city kurla",
      location.trim(),
      alias,
    );
  }
  return [...new Set(candidates.filter(Boolean))];
};

const selectedVenueCategoryMatches = (activity, origin) => {
  const type = (origin.type || "").toLowerCase();
  const category = (origin.category || "").toLowerCase();
  if (activity === "Movie") {
    return type === "cinema" ||
      type === "theatre" ||
      type === "mall";
  }
  if (activity === "Shopping") return type === "mall" || type === "marketplace";
  if (activity === "Restaurant") {
    return category === "amenity" ||
      category === "catering" ||
      type === "restaurant" ||
      type === "cafe" ||
      type === "fast_food";
  }
  if (activity === "Concert") return type === "theatre" || type === "concert_hall";
  if (activity === "Café") {
    return category === "amenity" ||
      category === "catering" ||
      type === "cafe" ||
      type === "coffee_shop" ||
      type === "fast_food" ||
      type === "restaurant";
  }
  if (activity === "Adventure") {
    return category === "sport" ||
      category === "natural" ||
      type === "activity_park" ||
      type === "climbing" ||
      type === "camp_site";
  }
  if (activity === "Dining") {
    return type === "restaurant" ||
      type === "cafe" ||
      type === "fast_food";
  }
  if (activity === "Explore") {
    return category === "tourism" ||
      category === "natural" ||
      category === "leisure";
  }
  if (activity === "Event") return type === "theatre" || type === "events_venue";
  return false;
};

export const createSelectedVenueAnchor = (planner, origin) => {
  if (!planner?.location || !origin?.name) return null;
  const selectedLocation = compactNormalized(
    aliasLocationText(planner.location),
  );
  const originName = compactNormalized(aliasLocationText(origin.name));
  const nameMatches =
    selectedLocation &&
    originName &&
    (originName.includes(selectedLocation) ||
      selectedLocation.includes(originName));
  if (!nameMatches || !selectedVenueCategoryMatches(planner.activity, origin)) {
    return null;
  }
  return {
    id: `selected-venue:${compactNormalized(planner.location)}`,
    source: "selected-venue",
    sourceInfo: {
      source: "Nominatim selected venue",
      verificationStatus: "nominatim_place_record",
      rawName: planner.location,
      address: origin.displayName || null,
    },
    verificationStatus: "nominatim_place_record",
    selectedVenueAnchor: true,
    selectedVenueNeedsConfirmation: Boolean(origin.ambiguous),
    title: planner.location,
    description:
      "The venue selected by the user was resolved to a verified Nominatim place record.",
    address: origin.displayName || null,
    image: null,
    vibe: [],
    places: [{ id: "selected-venue", name: planner.location }],
    duration: "Flexible",
    travelTime: "Venue coordinates resolved",
    budget: "Check live price",
    price: "Check live price",
    estimatedBudget: "Unavailable",
    estimatedPriceSymbol: "₹₹",
    livePriceUrl: `https://www.google.com/search?q=${encodeURIComponent(planner.location)}`,
    livePriceUrls: [
      `https://www.google.com/search?q=${encodeURIComponent(planner.location)}`,
    ],
    stops: 1,
    planner,
    score: 100,
    qualityScore: 0,
    isMainActivity: true,
    distance: 0,
    lat: origin.lat,
    lon: origin.lon,
    category: "selected venue",
    openingHours: null,
  };
};

export const getLocationCoordinates = async (location, signal) => {
  if (!location?.trim()) throw new Error("Please enter a location.");
  const cacheKey = `location:${location.trim().toLowerCase()}`;
  const cached = apiCache.get(cacheKey);
  if (cached) return cached;

  let data;
  const candidates = locationAliasCandidates(location);
  for (const candidate of candidates) {
    const workerUrl = `/api/geocode?q=${encodeURIComponent(candidate)}`;
    const directUrl = `${NOMINATIM_URL}/search?format=jsonv2&limit=5&addressdetails=1&q=${encodeURIComponent(candidate)}`;
    try {
      let candidateData;
      try {
        candidateData = await apiClientWithRetry(workerUrl, {
          maxRetries: 0,
          signal,
        });
      } catch (workerError) {
        candidateData = await apiClientWithRetry(directUrl, {
          maxRetries: 1,
          signal,
        });
      }
      if (Array.isArray(candidateData) && candidateData.length) {
        const query = compactNormalized(aliasLocationText(location));
        const exactNameMatches = candidateData.filter((item) => {
          const name = compactNormalized(aliasLocationText(item.name));
          return name && (name.includes(query) || query.includes(name));
        });
        const exactNormalizedMatches = exactNameMatches.filter(
          (item) =>
            compactNormalized(aliasLocationText(item.name)) === query,
        );
        const exactLocalities = new Set(
          exactNormalizedMatches
            .map((item) => compactNormalized(
              aliasLocationText(item.display_name || item.name || ""),
            ))
            .filter(Boolean),
        );
        const preferredType = /mall/.test(query)
          ? "mall"
          : /cinema|pvr|inox|theatre/.test(query)
            ? "cinema"
            : /restaurant|cafe|food/.test(query)
              ? "restaurant"
              : "";
        const preferred = exactNameMatches.find((item) =>
          preferredType && item.type === preferredType,
        ) || exactNameMatches.find((item) =>
          preferredType === "mall" && item.category === "shop",
        ) || exactNameMatches[0] || candidateData[0];
        data = [preferred];
        data.ambiguous =
          exactNormalizedMatches.length > 1 &&
          exactLocalities.size > 1;
        break;
      }
    } catch (error) {
      if (candidate === candidates[candidates.length - 1]) {
        throw new Error("Location lookup is unavailable. Please try again shortly.", { cause: error });
      }
    }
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
  const address = data[0].address || {};
  const city = address.city || address.town || address.village || address.state_district || address.county || "";
  const coordinates = {
    lat,
    lon,
    name: data[0].name,
    osmType: data[0].osm_type,
    osmId: data[0].osm_id,
    city,
    state: address.state || "",
    country: address.country || "",
    boundingbox: data[0].boundingbox || [],
    displayName: data[0].display_name || data[0].name || "",
    category: data[0].category || "",
    type: data[0].type || "",
    addresstype: data[0].addresstype || "",
    ambiguous: Boolean(data.ambiguous),
  };
  apiCache.set(cacheKey, coordinates);
  return coordinates;
};

export const walkingRadius = (travelTime) => {
  const match = /^(15|30|45|60)\s*mins?$/.exec(travelTime || "");
  return match ? Number(match[1]) * 1000 / 12 : 3000;
};

export const getNearbyPlaces = async (lat, lon, radius = 3000, activity = "", signal) => {
  if (!GEOAPIFY_API_KEY) throw new Error("Geoapify API key is missing.");
  const cacheKey = `places:${lat}:${lon}:${radius}:${activity || "all"}`;
  const cached = apiCache.get(cacheKey);
  if (cached) return cached;
  const categoryParams = new URLSearchParams({
    categories: CATEGORIES,
    filter: `circle:${lon},${lat},${radius}`,
    bias: `proximity:${lon},${lat}`,
    limit: "50",
    apiKey: GEOAPIFY_API_KEY,
  });
  const data = await apiClientWithRetry(`${GEOAPIFY_URL}?${categoryParams}`, {
    timeout: 20000,
    maxRetries: 1,
    signal,
  });
  if (!Array.isArray(data.features)) throw new Error("Places service returned an invalid response.");
  const merged = new Map();
  data.features.forEach((feature) => {
    const id = feature?.properties?.place_id;
    if (id) merged.set(String(id), feature);
  });
  const activityCategories = ACTIVITY_CATEGORY_SEARCHES[activity];
  if (activityCategories?.length) {
    const activityParams = new URLSearchParams({
      categories: activityCategories.join(","),
      filter: `circle:${lon},${lat},${radius}`,
      bias: `proximity:${lon},${lat}`,
      limit: "50",
      apiKey: GEOAPIFY_API_KEY,
    });
    try {
      const activityResponse = await apiClientWithRetry(`${GEOAPIFY_URL}?${activityParams}`, {
        timeout: 20000,
        maxRetries: 1,
        signal,
      });
      if (Array.isArray(activityResponse.features)) {
        activityResponse.features.forEach((feature) => {
          const id = feature?.properties?.place_id;
          if (id && !merged.has(String(id))) merged.set(String(id), feature);
        });
      }
    } catch (error) {
      console.warn(`[API] Activity place search "${activity}" failed:`, error.message);
    }
  }
  const textSearches = TEXT_DISCOVERY_TERMS.map(async (term) => {
    const params = new URLSearchParams({
      categories: TEXT_CATEGORIES,
      filter: `circle:${lon},${lat},${radius}`,
      bias: `proximity:${lon},${lat}`,
      limit: "50",
      name: term,
      apiKey: GEOAPIFY_API_KEY,
    });
    try {
      const response = await apiClientWithRetry(`${GEOAPIFY_URL}?${params}`, {
        timeout: 20000,
        maxRetries: 1,
        signal,
      });
      if (!Array.isArray(response.features)) {
        console.warn(`[API] Text place search "${term}" returned an invalid response.`);
        return [];
      }
      return response.features;
    } catch (error) {
      console.warn(`[API] Text place search "${term}" failed:`, error.message);
      return [];
    }
  });
  const textResults = await Promise.all(textSearches);
  textResults.flat().forEach((feature) => {
    const id = feature?.properties?.place_id;
    if (id && !merged.has(String(id))) merged.set(String(id), feature);
  });
  const features = [...merged.values()];
  apiCache.set(cacheKey, features);
  return features;
};

export const getCityPlaces = async (
  cityName,
  boundingbox = [],
  activity = "",
  cityCoordinates = null,
  exactName = "",
  selectedMood = "",
  selectedAnchorCoordinates = null,
  signal,
) => {
  if (!GEOAPIFY_API_KEY) throw new Error("Geoapify API key is missing.");
  if (!cityName?.trim()) throw new Error("City name is missing.");
  const cacheKey =
    `city:${cityName.toLowerCase()}:${activity || "all"}:${exactName.trim().toLowerCase() || "all"}:${selectedMood || "all"}:${selectedAnchorCoordinates?.lat || ""},${selectedAnchorCoordinates?.lon || ""}`;
  const cached = apiCache.get(cacheKey);
  if (cached) return cached;
  let rect;
  if (Array.isArray(boundingbox) && boundingbox.length === 4) {
    const [south, north, west, east] = boundingbox.map(Number);
    if ([south, north, west, east].every(Number.isFinite)) {
      rect = `rect:${west},${south},${east},${north}`;
    }
  }
  const merged = new Map();
  if (!MOOD_DISCOVERY_CATEGORIES[selectedMood]) {
    const categoryParams = new URLSearchParams({
      categories: CATEGORIES,
      limit: "500",
      apiKey: GEOAPIFY_API_KEY,
    });
    if (rect) categoryParams.set("filter", rect);
    else if (cityCoordinates?.lat != null && cityCoordinates?.lon != null) {
      categoryParams.set("bias", `proximity:${cityCoordinates.lon},${cityCoordinates.lat}`);
    }
    const categoryResponse = await apiClientWithRetry(`${GEOAPIFY_URL}?${categoryParams}`, {
      timeout: 30000,
      maxRetries: 1,
      signal,
    });
    if (!Array.isArray(categoryResponse.features)) {
      throw new Error("City places service returned an invalid response.");
    }
    categoryResponse.features.forEach((feature) => {
      const id = feature?.properties?.place_id;
      if (id) merged.set(String(id), feature);
    });
  }
  const moodCategories = MOOD_DISCOVERY_CATEGORIES[selectedMood];
  if (moodCategories?.length) {
    const moodParams = new URLSearchParams({
      categories: moodCategories.join(","),
      limit: "500",
      apiKey: GEOAPIFY_API_KEY,
    });
    if (rect) moodParams.set("filter", rect);
    if (selectedAnchorCoordinates?.lat != null && selectedAnchorCoordinates?.lon != null) {
      moodParams.set(
        "bias",
        `proximity:${selectedAnchorCoordinates.lon},${selectedAnchorCoordinates.lat}`,
      );
    }
    else if (cityCoordinates?.lat != null && cityCoordinates?.lon != null) {
      moodParams.set("bias", `proximity:${cityCoordinates.lon},${cityCoordinates.lat}`);
    }
    try {
      const moodResponse = await apiClientWithRetry(`${GEOAPIFY_URL}?${moodParams}`, {
        timeout: 30000,
        maxRetries: 1,
        signal,
      });
      if (Array.isArray(moodResponse.features)) {
        moodResponse.features.forEach((feature) => {
          const id = feature?.properties?.place_id;
          if (id && !merged.has(String(id))) merged.set(String(id), feature);
        });
      }
    } catch (error) {
      console.warn(`[API] Mood place search "${selectedMood}" failed:`, error.message);
    }
  }
  const activityCategories = ACTIVITY_CATEGORY_SEARCHES[activity];
  if (activityCategories?.length) {
    const params = new URLSearchParams({
      categories: activityCategories.join(","),
      limit: "500",
      apiKey: GEOAPIFY_API_KEY,
    });
    if (rect) params.set("filter", rect);
    else if (cityCoordinates?.lat != null && cityCoordinates?.lon != null) {
      params.set("bias", `proximity:${cityCoordinates.lon},${cityCoordinates.lat}`);
    }
    try {
      const response = await apiClientWithRetry(`${GEOAPIFY_URL}?${params}`, {
        timeout: 30000,
        maxRetries: 1,
        signal,
        signal,
      });
      if (Array.isArray(response.features)) {
        response.features.forEach((feature) => {
          const id = feature?.properties?.place_id;
          if (id && !merged.has(String(id))) merged.set(String(id), feature);
        });
      }
    } catch (error) {
      console.warn(`[API] City activity search "${activity}" failed:`, error.message);
    }
  }
  const textTerms =
    selectedMood === "Fun"
      ? ["gaming", "video game", "go kart"]
      : selectedMood === "Adventurous"
        ? ["trekking", "cycling", "adventure park"]
        : selectedMood === "Chill"
          ? ["cafe", "park", "garden"]
          : selectedMood === "Aesthetic"
            ? ["gallery", "viewpoint", "beautiful cafe"]
            : selectedMood === "Romantic"
              ? ["romantic restaurant", "scenic", "lake"]
              : TEXT_DISCOVERY_TERMS.slice(0, 3);
  const textSearches = textTerms.map(async (term) => {
    const params = new URLSearchParams({
      categories: TEXT_CATEGORIES,
      limit: "50",
      name: term,
      apiKey: GEOAPIFY_API_KEY,
    });
    if (rect) params.set("filter", rect);
    else if (cityCoordinates?.lat != null && cityCoordinates?.lon != null) {
      params.set("bias", `proximity:${cityCoordinates.lon},${cityCoordinates.lat}`);
    }
    try {
      const response = await apiClientWithRetry(`${GEOAPIFY_URL}?${params}`, {
        timeout: 30000,
        maxRetries: 1,
        signal,
        signal,
      });
      return Array.isArray(response.features) ? response.features : [];
    } catch (error) {
      console.warn(`[API] City text search "${term}" failed:`, error.message);
      return [];
    }
  });
  const textResults = await Promise.all(textSearches);
  textResults.flat().forEach((feature) => {
    const id = feature?.properties?.place_id;
    if (id && !merged.has(String(id))) merged.set(String(id), feature);
  });
  if (exactName?.trim()) {
    const exactParams = new URLSearchParams({
      categories: CATEGORIES,
      limit: "50",
      name: exactName.trim(),
      apiKey: GEOAPIFY_API_KEY,
    });
    if (rect) exactParams.set("filter", rect);
    else if (cityCoordinates?.lat != null && cityCoordinates?.lon != null) {
      exactParams.set("bias", `proximity:${cityCoordinates.lon},${cityCoordinates.lat}`);
    }
    try {
      const exactResponse = await apiClientWithRetry(`${GEOAPIFY_URL}?${exactParams}`, {
        timeout: 30000,
        maxRetries: 1,
        signal,
        signal,
      });
      if (Array.isArray(exactResponse.features)) {
        exactResponse.features.forEach((feature) => {
          const id = feature?.properties?.place_id;
          if (id && !merged.has(String(id))) merged.set(String(id), feature);
        });
      }
    } catch (error) {
      console.warn(`[API] Exact venue search "${exactName}" failed:`, error.message);
    }
  }
  const features = [...merged.values()];
  apiCache.set(cacheKey, features);
  return features;
};

const directCommonsImage = (value) => {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^File:/i.test(trimmed)) {
    return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(
      trimmed.replace(/^File:/i, "").trim(),
    )}`;
  }
  return null;
};

const directPlaceImage = (properties, raw) =>
  properties?.image ||
  raw?.image ||
  raw?.["image:0"] ||
  directCommonsImage(raw?.wikimedia_commons) ||
  directCommonsImage(properties?.wikimedia_commons) ||
  null;

export const getFallbackPlaceImage = (category = "", title = "", activity = "", mood = "") => {
  const normalizedCategory = category.toLowerCase();
  const normalizedTitle = title.toLowerCase();
  const normalizedActivity = activity.toLowerCase();
  const normalizedMood = mood.toLowerCase();
  const moodPhotoIds = {
    aesthetic: "photo-1519608487953-e999c86e7455",
    chill: "photo-1470252649378-9c29740c9fa8",
    fun: "photo-1511512578047-dfb367046420",
    romantic: "photo-1514362545857-3bc16c4c7d1b",
    adventurous: "photo-1448375240586-882707db888b",
  };
  if (moodPhotoIds[normalizedMood]) {
    return `https://images.unsplash.com/${moodPhotoIds[normalizedMood]}?auto=format&fit=crop&w=1200&q=85`;
  }
  let photoId = "photo-1517248135467-4c7edcad34c4";
  const isCafe = /cafe|café|coffee/.test(normalizedTitle);
  const isRestaurant = /restaurant|dining|food|canteen|bistro/.test(normalizedTitle);
  const isMovie = /movie|cinema|theatre|theater/.test(normalizedTitle);
  const isShopping = /shopping|mall|market/.test(normalizedTitle);
  const isConcert = /concert|event|music|live/.test(normalizedTitle);
  const isPark = /park|garden|beach|view|trail|natural|leisure/.test(normalizedTitle);
  const isMuseum = /museum|gallery|culture|arts|art/.test(normalizedTitle);
  const isAdventure = /adventure|sport|activity|arcade|game|climb|trampoline/.test(normalizedTitle);

  if (normalizedCategory === "café or restaurant") {
    photoId = isCafe ? "photo-1554118811-1e0d58224f24" : "photo-1414235077428-338989a2e8c0";
  } else if (normalizedCategory === "leisure spot") {
    photoId = "photo-1470252649378-9c29740c9fa8";
  } else if (normalizedCategory === "attraction") {
    photoId = isMuseum ? "photo-1564399579883-451a5d44ec08" : "photo-1470252649378-9c29740c9fa8";
  } else if (normalizedCategory === "entertainment venue") {
    photoId = isMovie || /movie/.test(normalizedActivity)
      ? "photo-1489599849927-2ee91cede3ba"
      : isConcert || /concert/.test(normalizedActivity)
        ? "photo-1516280440614-37939bbacd81"
        : "photo-1511512578047-dfb367046420";
  } else if (normalizedCategory === "selected venue") {
    photoId = /movie/.test(normalizedActivity)
      ? "photo-1489599849927-2ee91cede3ba"
      : /shopping/.test(normalizedActivity)
        ? "photo-1441986300917-64674bd600d8"
        : /restaurant|dining/.test(normalizedActivity)
          ? "photo-1414235077428-338989a2e8c0"
          : /café|cafe/.test(normalizedActivity)
            ? "photo-1554118811-1e0d58224f24"
            : /concert/.test(normalizedActivity)
              ? "photo-1516280440614-37939bbacd81"
              : /adventure/.test(normalizedActivity)
                ? "photo-1511512578047-dfb367046420"
                : "photo-1517248135467-4c7edcad34c4";
  } else if (normalizedCategory === "place") {
    if (isCafe) photoId = "photo-1554118811-1e0d58224f24";
    else if (isRestaurant) photoId = "photo-1414235077428-338989a2e8c0";
    else if (isMovie) photoId = "photo-1489599849927-2ee91cede3ba";
    else if (isShopping) photoId = "photo-1441986300917-64674bd600d8";
    else if (isConcert) photoId = "photo-1516280440614-37939bbacd81";
    else if (isMuseum) photoId = "photo-1564399579883-451a5d44ec08";
    else if (isPark) photoId = "photo-1470252649378-9c29740c9fa8";
    else if (isAdventure) photoId = "photo-1511512578047-dfb367046420";
  } else if (/cafe|café|coffee/.test(normalizedTitle)) {
    photoId = "photo-1554118811-1e0d58224f24";
  } else if (/restaurant|dining|food/.test(normalizedTitle)) {
    photoId = "photo-1414235077428-338989a2e8c0";
  } else if (/movie|cinema|theatre|theater/.test(normalizedTitle)) {
    photoId = "photo-1489599849927-2ee91cede3ba";
  } else if (/shopping|mall|market/.test(normalizedTitle)) {
    photoId = "photo-1441986300917-64674bd600d8";
  } else if (/concert|event|music/.test(normalizedTitle)) {
    photoId = "photo-1516280440614-37939bbacd81";
  } else if (/museum|gallery|culture|arts|art/.test(normalizedTitle)) {
    photoId = "photo-1564399579883-451a5d44ec08";
  } else if (/park|garden|beach|view|trail|natural|leisure/.test(normalizedTitle)) {
    photoId = "photo-1470252649378-9c29740c9fa8";
  } else if (/entertainment|activity|sport|fun|adventure/.test(normalizedTitle)) {
    photoId = "photo-1511512578047-dfb367046420";
  }
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1200&q=85`;
};

export const getPlaceDetails = async (placeId) => {
  if (!GEOAPIFY_API_KEY) throw new Error("Geoapify API key is missing.");
  if (!placeId) throw new Error("Place id is missing.");
  const cacheKey = `place-details:${placeId}`;
  const cached = apiCache.get(cacheKey);
  if (cached) return cached;
  const params = new URLSearchParams({
    id: placeId,
    features: "details",
    apiKey: GEOAPIFY_API_KEY,
  });
  const data = await apiClientWithRetry(`${GEOAPIFY_DETAILS_URL}?${params}`, {
    timeout: 20000,
    maxRetries: 1,
  });
  const feature = data?.features?.[0];
  if (!feature) throw new Error("Place details are unavailable.");
  const details = {
    name: feature.properties?.name,
    address: feature.properties?.formatted,
    openingHours:
      feature.properties?.opening_hours ||
      feature.properties?.datasource?.raw?.opening_hours ||
      null,
    website:
      feature.properties?.website ||
      feature.properties?.datasource?.raw?.website ||
      null,
    phone:
      feature.properties?.phone ||
      feature.properties?.datasource?.raw?.phone ||
      null,
    imageUrl:
      feature.properties?.image ||
      feature.properties?.datasource?.raw?.image ||
      directCommonsImage(
        feature.properties?.datasource?.raw?.wikimedia_commons,
      ),
    categories: feature.properties?.categories || [],
  };

  apiCache.set(cacheKey, details);
  return details;
};

export const getGooglePlacePhoto = async (name, address = "") => {
  if (!GOOGLE_PLACES_API_KEY) return null;
  if (!name?.trim()) return null;
  const cacheKey = `google-photo:${name.toLowerCase()}:${address.toLowerCase()}`;
  const cached = apiCache.get(cacheKey);
  if (cached !== null) return cached;
  try {
    const search = await apiClientWithRetry(GOOGLE_PLACES_URL, {
      method: "POST",
      headers: {
        "X-Goog-Api-Key": GOOGLE_PLACES_API_KEY,
        "X-Goog-FieldMask": "places.id,places.displayName,places.photos",
      },
      body: JSON.stringify({
        textQuery: `${name} ${address}`.trim(),
        maxResultCount: 1,
      }),
      timeout: 20000,
      maxRetries: 1,
    });
    const photoName = search?.places?.[0]?.photos?.[0]?.name;
    if (!photoName) {
      apiCache.set(cacheKey, null);
      return null;
    }
    const media = await apiClientWithRetry(
      `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=1200&skipHttpRedirect=true&key=${GOOGLE_PLACES_API_KEY}`,
      { timeout: 20000, maxRetries: 1 },
    );
    const photoUri = media?.photoUri || null;
    apiCache.set(cacheKey, photoUri);
    return photoUri;
  } catch (error) {
    console.warn(`[API] Google place photo unavailable for "${name}":`, error.message);
    apiCache.set(cacheKey, null);
    return null;
  }
};

export const getRouteLegs = async (waypoints, mode = "walk", signal) => {
  if (!GEOAPIFY_API_KEY) throw new Error("Geoapify API key is missing.");
  if (!Array.isArray(waypoints) || waypoints.length < 2) {
    throw new Error("At least two route waypoints are required.");
  }
  const waypointString = waypoints
    .map(({ lat, lon }) => `${lat},${lon}`)
    .join("|");
  const params = new URLSearchParams({
    waypoints: waypointString,
    mode,
    format: "json",
    intermediate_waypoint_mode: "through_stop",
    apiKey: GEOAPIFY_API_KEY,
  });
  const data = await apiClientWithRetry(`${GEOAPIFY_ROUTING_URL}?${params}`, {
    timeout: 20000,
    maxRetries: 1,
    signal,
  });
  const result =
    data?.results?.[0] ||
    data?.features?.[0]?.properties ||
    data?.properties ||
    data;
  const legs = result?.legs;
  return {
    totalSeconds: Number(result?.time) || null,
    totalDistanceMeters: Number(result?.distance) || null,
    legs: Array.isArray(legs)
      ? legs.map((leg) => ({
          seconds: Number(leg.time) || null,
          distanceMeters: Number(leg.distance) || null,
        }))
      : [],
  };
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
const compactNormalized = (value) => normalized(value).replace(/\s+/g, "");

const poorVenueName = (name) => {
  const normalizedName = normalized(name);
  if (!normalizedName || normalizedName.length < 3) return true;
  if (GENERIC_NAMES.has(normalizedName)) return true;
  if (/^\d+$/.test(normalizedName)) return true;
  if (GENERIC_NAME_PARTS.some((part) =>
    normalizedName === part ||
    normalizedName.startsWith(`${part} `) ||
    normalizedName.endsWith(` ${part}`) ||
    (part !== "cross" && normalizedName.includes(` ${part} `)))) {
    return true;
  }
  return false;
};

const venueQualityScore = (name, categories, address, raw) => {
  let score = 0;
  const has = (category) => hasCategory(categories, category);
  if (has("catering.restaurant") || has("catering.cafe")) score += 25;
  if (has("entertainment.cinema") || has("entertainment.bowling_alley") ||
      has("entertainment.escape_game") || has("entertainment.amusement_arcade") ||
      has("entertainment.activity_park") || has("entertainment.theme_park") ||
      has("entertainment.water_park")) score += 30;
  if (has("sport") || has("activity.sport_club")) score += 20;
  if (has("commercial.shopping_mall")) score += 12;
  if (has("tourism") || has("entertainment.culture")) score += 8;
  if (address?.trim()) score += 8;
  if (raw?.osm_id) score += 5;
  if (raw?.website || raw?.phone) score += 5;
  if (name && !poorVenueName(name)) score += 8;
  if (poorVenueName(name)) score -= 35;
  return score;
};

export const transformPlaces = (rawPlaces, origin, planner = {}, options = {}) => {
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
    if (poorVenueName(p.name)) return [];
    const allowedCategories = [
      "entertainment",
      "sport",
      "activity",
      "leisure",
      "natural",
      "national_park",
      "camping",
      "tourism",
      "beach",
      "rental.bicycle",
      "rental.boat",
      "commercial.outdoor_and_sport",
      "commercial.hobby.games",
      "commercial.toy_and_game",
      "commercial.video_and_music",
      "highway.cycleway",
      "highway.path",
      "highway.track",
      "commercial.shopping_mall",
      "commercial.marketplace",
      "catering",
    ];

const activityCategories = {
  Movie: ["entertainment.cinema"],
  Shopping: [
    "commercial.shopping_mall",
    "commercial.marketplace",
  ],
  Restaurant: [
    "catering.cafe",
    "catering.restaurant",
    "catering.fast_food",
    "catering.ice_cream",
  ],
  Concert: ["entertainment.culture.theatre"],
  Café: ["catering.cafe", "catering.coffee_shop", "catering.fast_food"],
  Adventure: [
    "sport",
    "natural",
    "entertainment.activity_park",
    "entertainment.flying_fox",
  ],
  Dining: [
    "catering.restaurant",
    "catering.cafe",
    "catering.fast_food",
    "catering.ice_cream",
  ],
  Explore: ["tourism", "natural", "leisure"],
  Event: ["entertainment.culture.theatre", "activity.events_venue"],
  Other: [
    "entertainment.bowling_alley",
    "entertainment.escape_game",
    "entertainment.amusement_arcade",
    "entertainment.museum",
    "entertainment.culture.gallery",
    "leisure.park",
  ],
};

// Keep all valid nearby places for the complete itinerary.
// Activity-specific filtering will happen when creating itinerary stops.
if (
  !categories.some((cat) =>
    allowedCategories.some(
      (allowed) => cat === allowed || cat.startsWith(`${allowed}.`)
    )
  )
) return [];

const mainCategories =
  activityCategories[planner.activity] || activityCategories.Other;

const isMainActivity = categories.some((cat) =>
  mainCategories.some(
    (allowed) => cat === allowed || cat.startsWith(`${allowed}.`)
  )
);


    const distance = distanceMeters(origin.lat, origin.lon, lat, lon);
    if (options.limitDistance !== false && distance > radius) return [];
    const raw = p.datasource?.raw || {};
    const sourceName =
      raw.source ||
      p.datasource?.sourcetag ||
      p.datasource?.source ||
      "Geoapify";
    const sourceInfo = {
      source: sourceName,
      placeId: p.place_id,
      osmType: raw.osm_type || null,
      osmId: raw.osm_id || null,
      rawName: p.name,
      address: p.formatted || null,
      verificationStatus: raw.osm_id ? "osm_place_record" : "geoapify_place_record",
    };
    const sameOsm = origin.osmId != null && raw.osm_id != null &&
      String(origin.osmId) === String(raw.osm_id) && origin.osmType === raw.osm_type;
    const normalizedPlaceName = normalized(p.name);
    const compactPlaceName = compactNormalized(p.name);
    const selectedLocationCompact = compactNormalized(
      aliasLocationText(planner.location?.split(",")[0]),
    );
    const originCompact = compactNormalized(
      aliasLocationText(origin.name),
    );
    const selectedLocationTokens = normalized(
      aliasLocationText(planner.location?.split(",")[0]),
    ).split(" ").filter(Boolean);
    const placeNameTokens = normalized(
      aliasLocationText(p.name),
    ).split(" ").filter(Boolean);
    const aliasNameMatches =
      selectedLocationTokens.length > 0 &&
      selectedLocationTokens.every((token) => placeNameTokens.includes(token));
    const locationMatchesOrigin =
      selectedLocationCompact &&
      originCompact &&
      (originCompact.includes(selectedLocationCompact) ||
        selectedLocationCompact.includes(originCompact));
    const selectedVenueMatchesActivity = isMainActivity &&
      (
        (selectedLocationCompact &&
          (compactPlaceName.includes(selectedLocationCompact) ||
            selectedLocationCompact.includes(compactPlaceName) ||
            aliasNameMatches)) ||
        (locationMatchesOrigin && sameOsm)
      );
    if (
      !selectedVenueMatchesActivity &&
      (sameOsm ||
        (distance < 150 && startingNames.includes(normalizedPlaceName))
      )
    ) return [];
    const duplicateKey = `${normalized(p.name)}:${lat.toFixed(4)}:${lon.toFixed(4)}`;
    if (seenIds.has(p.place_id) || seenPlaces.has(duplicateKey)) return [];
    seenIds.add(p.place_id);
    seenPlaces.add(duplicateKey);
    const hours = p.opening_hours || raw.opening_hours;
    if (typeof hours === "string" && isClosedAt(hours, planner.date, planner.time)) return [];

    const has = (category) => hasCategory(categories, category);

    const nameText = normalized(p.name);
    const nameHas = (term) => nameText.includes(normalized(term));
    const nameHasAny = (terms) => terms.some(nameHas);

    const isCafe = has("catering.cafe");
    const isRestaurant = has("catering.restaurant");
    const isIceCream = has("catering.ice_cream");
    const isPark = has("leisure.park");
    const isGarden = has("leisure.park.garden");
    const isBeach = has("beach");
    const isCinema = has("entertainment.cinema");
    const isBowling = has("entertainment.bowling_alley");
    const isEscapeRoom = has("entertainment.escape_game");
    const isArcade = has("entertainment.amusement_arcade");
    const isMuseum = has("entertainment.museum");
    const isGallery = has("entertainment.culture.gallery");
    const isEntertainment = has("entertainment");
    const isActivityPark = has("entertainment.activity_park");
    const isClimbingPark = has("entertainment.activity_park.climbing");
    const isTrampolinePark = has("entertainment.activity_park.trampoline");
    const isFlyingFox = has("entertainment.flying_fox");
    const isThemePark = has("entertainment.theme_park");
    const isWaterPark = has("entertainment.water_park");
    const isMiniatureGolf = has("entertainment.miniature_golf");
    const isSportsPitch = has("sport.pitch");
    const isSportsCentre = has("sport.sports_centre") || has("sport.sports_hall");
    const isSportsPool = has("sport.swimming_pool");
    const isSportsIceRink = has("sport.ice_rink");
    const isSportsGolf = has("sport.golf_course");
    const isSportsStadium = has("sport.stadium");
    const isSportsTrack = has("sport.track");
    const isSportsSkateboard = has("sport.skateboard");
    const isSportsShooting = has("sport.shooting");
    const isSportsHorseRiding = has("sport.horse_riding");
    const isSportsDive = has("sport.dive_centre");
    const isSportsFishing = has("sport.fishing");
    const isBicycleRental = has("rental.bicycle");
    const isBoatRental = has("rental.boat");
    const isOutdoorShop = has("commercial.outdoor_and_sport");
    const isGameShop = has("commercial.hobby.games") || has("commercial.toy_and_game");
    const isCycleway = has("highway.cycleway");
    const isTrail = has("highway.path") || has("highway.track");
    const isCamping = has("camping");
    const isNatural = has("natural");
    const isScenic =
      has("tourism.attraction") ||
      has("tourism.sights") ||
      isNatural ||
      isBeach;
    const isCultural =
      has("entertainment.culture") ||
      isMuseum ||
      has("tourism.sights");

    const gamingName = nameHasAny(["gaming", "video game", "vr gaming", "virtual reality", "game zone"]);
    const arcadeName = nameHasAny(["arcade", "amusement arcade"]);
    const bowlingName = nameHas("bowling");
    const escapeName = nameHas("escape room");
    const cinemaName = nameHasAny(["cinema", "movie"]);
    const trampolineName = nameHas("trampoline");
    const goKartName = nameHasAny(["go kart", "go-kart", "karting"]);
    const paintballName = nameHas("paintball");
    const laserTagName = nameHas("laser tag");
    const cyclingName = nameHasAny(["cycling", "cycle", "bicycle"]);
    const nightCyclingName = nameHas("night cycling");
    const trekkingName = nameHasAny(["trekking", "hiking", "trail"]);
    const kayakingName = nameHasAny(["kayaking", "kayak"]);
    const rockClimbingName = nameHasAny(["rock climbing", "climbing"]);
    const adventureParkName = nameHas("adventure park");
    const campingName = nameHas("camping");
    const waterSportsName = nameHas("water sports");
    const turfName = nameHas("turf");
    const outdoorActivityName = nameHasAny(["outdoor activity", "outdoor sports", "active experience"]);
    const funName =
      gamingName ||
      arcadeName ||
      bowlingName ||
      escapeName ||
      cinemaName ||
      trampolineName ||
      goKartName ||
      paintballName ||
      laserTagName ||
      cyclingName ||
      nightCyclingName ||
      turfName ||
      nameHasAny(["amusement", "water park", "indoor activity", "activity centre", "activity center"]);
    const adventurousName =
      trekkingName ||
      kayakingName ||
      rockClimbingName ||
      adventureParkName ||
      campingName ||
      waterSportsName ||
      outdoorActivityName ||
      goKartName ||
      paintballName ||
      cyclingName ||
      nightCyclingName ||
      turfName ||
      nameHasAny(["rafting", "zipline", "flying fox", "paragliding", "bungee"]);

    const funCategory =
      isCinema ||
      isBowling ||
      isEscapeRoom ||
      isArcade ||
      isEntertainment ||
      isActivityPark ||
      isTrampolinePark ||
      isThemePark ||
      isWaterPark ||
      isMiniatureGolf ||
      isSportsPitch ||
      isSportsCentre ||
      isSportsPool ||
      isSportsIceRink ||
      isSportsGolf ||
      isSportsStadium ||
      isGameShop ||
      isCycleway ||
      isBicycleRental ||
      isBoatRental ||
      has("leisure.playground");
    const adventurousCategory =
      isSportsPitch ||
      isSportsCentre ||
      isSportsPool ||
      isSportsIceRink ||
      isSportsGolf ||
      isSportsTrack ||
      isSportsSkateboard ||
      isSportsShooting ||
      isSportsHorseRiding ||
      isSportsDive ||
      isSportsFishing ||
      isClimbingPark ||
      isFlyingFox ||
      isCamping ||
      isOutdoorShop ||
      isCycleway ||
      isTrail ||
      isBicycleRental ||
      isBoatRental ||
      has("natural.mountain.rock") ||
      has("natural.mountain.cliff");

    const vibe = [];
    if (isScenic || isCafe || isGallery || isMuseum || isCultural) vibe.push("Aesthetic");
    if (isPark || isGarden || isCafe || isRestaurant || isIceCream || isBeach) vibe.push("Chill");
    if (funCategory || funName) vibe.push("Fun");
    if (isScenic || isCafe || isRestaurant) vibe.push("Romantic");
    if (adventurousCategory || adventurousName) vibe.push("Adventurous");
    const category = has("catering") ? "café or restaurant" : has("leisure") ? "leisure spot" :
      has("tourism") ? "attraction" : has("entertainment") ? "entertainment venue" : "place";
    const price = getPlacePrice(categories);
    const providerSearchUrls = (() => {
      const query = encodeURIComponent(`${p.name} ${p.formatted || ""}`);
      if (has("catering")) {
        return [
          `https://www.zomato.com/search?q=${query}`,
          `https://www.swiggy.com/search?query=${query}`,
        ];
      }
      if (has("entertainment") || has("sport") || has("activity")) {
        return [
          `https://in.bookmyshow.com/search?query=${query}`,
          `https://www.district.in/search?q=${query}`,
        ];
      }
      return [`https://www.district.in/search?q=${query}`];
    })();
    const providerSearchUrl = providerSearchUrls[0];
    const hour = Number(planner.time?.split(":")[0]);
    const evening = Number.isFinite(hour) && (hour >= 18 || hour < 5);
    const qualityScore = venueQualityScore(p.name, categories, p.formatted, raw);
    let score = isMainActivity ? 10 : 0;
    score += qualityScore;
     // Give a small preference to dining options in the evening.
     if (
       evening &&
       (has("catering.restaurant") || has("catering.cafe"))
     ) {
       score += 2;
     }
    const realImage = directPlaceImage(p, raw);
    return [{
      id: `geoapify:${p.place_id}`,
      source: "live",
      sourceInfo,
      verificationStatus: sourceInfo.verificationStatus,
      title: p.name,
      description: `Nearby ${category}. Hours unverified; check before visiting.`,
      address: p.formatted,
      image: realImage,
      imageSource: realImage ? "real" : null,
      openingHours: p.opening_hours || raw.opening_hours || null,
      vibe,
      places: [{ id: p.place_id, name: p.name }],
      duration: "Flexible",
      travelTime: `${(distance / 1000).toFixed(1)} km straight-line`,
      budget: "Check live price",
      price: "Check live price",
      estimatedBudget: price.range,
      estimatedPriceSymbol: price.symbol,
      livePriceUrl: providerSearchUrl,
      livePriceUrls: providerSearchUrls,
      stops: 1,
      planner,
      score,
      qualityScore,
      isMainActivity,
      selectedVenueAnchor: selectedVenueMatchesActivity,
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
      const aEstimate = a.estimatedPriceSymbol || a.price;
      const bEstimate = b.estimatedPriceSymbol || b.price;
      if (planner.budget && estimatedCost[aEstimate] + estimatedCost[bEstimate] > maximum[planner.budget]) continue;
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
        price: "Check live price",
        budget: "Check live price",
        estimatedPriceSymbol: `${aEstimate} + ${bEstimate}`,
        estimatedBudget: `${a.estimatedBudget || a.budget} + ${b.estimatedBudget || b.budget}`,
        stops: 2,
        planner,
      });
    }
  }
  return combinations;
};

const estimatedStopMinutes = (place) => {
  const categories = place.categories || [];
  const has = (category) =>
    categories.some((value) => value === category || value.startsWith(`${category}.`));
  const selectedActivity = place.planner?.activity;
  if (place.selectedVenueAnchor || place.selectedVenueUnverified) {
    if (selectedActivity === "Movie") return 150;
    if (selectedActivity === "Shopping") return 90;
    if (selectedActivity === "Restaurant" || selectedActivity === "Dining") return 75;
    if (selectedActivity === "Concert" || selectedActivity === "Event") return 90;
    if (selectedActivity === "Café") return 45;
    if (selectedActivity === "Adventure") return 90;
    if (selectedActivity === "Explore") return 60;
  }
  if (place.selectedVenueUnverified && place.planner?.activity === "Movie") return 150;
  if (
    has("entertainment.cinema") ||
    place.category === "entertainment venue" &&
    /cinema|movie|theatre|theater/i.test(place.title || "")
  ) return 150;
  if (has("catering.restaurant")) return 75;
  if (has("catering.cafe") || has("catering.ice_cream")) return 45;
  if (
    has("entertainment") ||
    has("sport") ||
    has("activity") ||
    place.category === "entertainment venue"
  ) return 90;
  if (has("commercial.shopping_mall") || has("commercial.marketplace")) return 90;
  if (has("tourism") || has("natural") || has("leisure")) return 60;
  return 60;
};

const categoryBudgetValue = (place) => {
  const symbol = place.estimatedPriceSymbol || place.price;
  const category = place.category;
  if (category === "leisure spot" || category === "place" && /park|garden|beach|view|trail/i.test(place.title || "")) return 0;
  if (category === "place") return 500;
  if (category === "selected venue" || category === "entertainment venue") return 1200;
  if (category === "café or restaurant") {
    return { Free: 0, "₹": 500, "₹₹": 1200, "₹₹₹": 2500, "₹₹₹₹": 2500 }[symbol] || 1200;
  }
  return { Free: 0, "₹": 500, "₹₹": 1200, "₹₹₹": 2500, "₹₹₹₹": 2500 }[symbol] || 500;
};

const moodRank = (place, moods) =>
  moods.reduce((score, mood) => score + (place.vibe?.includes(mood) ? 4 : 0), 0);

const neighborhoodFromAddress = (address) => {
  if (!address) return "";
  return address
    .split(",")
    .map((part) => part.trim())
    .find((part) => part && !/^\d+$/.test(part) && part.length > 2) || "";
};

export const buildItineraryOptions = (places, planner = {}) => {
  const mainPlaces = places
    .filter((place) => place.isMainActivity)
    .sort((a, b) => (b.qualityScore || 0) - (a.qualityScore || 0) ||
      a.distance - b.distance);
  const selectedAnchor = places.find(
    (place) => place.selectedVenueUnverified || place.selectedVenueAnchor,
  );
  const anchor = selectedAnchor || mainPlaces[0];
  if (!anchor) return [];
  const alternativeAnchors = mainPlaces.filter(
    (place) =>
      place.id !== selectedAnchor?.id &&
      place.id !== anchor.id &&
      !(
        Number.isFinite(anchor.lat) &&
        Number.isFinite(anchor.lon) &&
        Number.isFinite(place.lat) &&
        Number.isFinite(place.lon) &&
        distanceMeters(anchor.lat, anchor.lon, place.lat, place.lon) < 150
      ),
  );
  const selectedMoods = planner.selectedVibes?.length
    ? planner.selectedVibes
    : planner.vibe && planner.vibe !== "All"
      ? [planner.vibe]
      : [];
  const companyMoods = {
    Solo: ["Chill", "Aesthetic"],
    Duo: ["Romantic", "Aesthetic"],
    Friends: ["Fun", "Adventurous"],
    Family: ["Chill", "Aesthetic"],
    Group: ["Fun", "Adventurous"],
  }[planner.company] || ["Fun", "Adventurous"];
  const preferredMoods = selectedMoods.length ? selectedMoods : companyMoods;
  const moodSpecificBoost = (place) => {
    const mood = preferredMoods[0];
    if (mood === "Chill" && place.category === "leisure spot") return 40;
    if (mood === "Aesthetic" &&
      (place.category === "café or restaurant" ||
        place.category === "entertainment venue")) return 20;
    if (mood === "Romantic" &&
      place.category === "café or restaurant" &&
      place.vibe?.includes("Romantic")) return 20;
    if (mood === "Fun" && place.vibe?.includes("Fun")) return 20;
    if (mood === "Adventurous" && place.vibe?.includes("Adventurous")) return 20;
    return 0;
  };
  const anchorLat = anchor.lat ?? anchor.areaLat;
  const anchorLon = anchor.lon ?? anchor.areaLon;
  const practicalDistanceLimit = {
    "15 min": 8000,
    "30 min": 12000,
    "45 min": 18000,
    "60 min": 25000,
  }[planner.travelTime] || 12000;
  const complements = places
    .filter((place) => !place.isMainActivity)
    .map((place) => ({
      ...place,
      distanceFromAnchor:
        Number.isFinite(anchorLat) && Number.isFinite(anchorLon)
          ? distanceMeters(anchorLat, anchorLon, place.lat, place.lon)
          : place.distance,
      recommendationScore:
        moodRank(place, preferredMoods) +
        moodRank(place, companyMoods) +
        moodSpecificBoost(place) +
        (place.qualityScore || 0) -
        (Number.isFinite(anchorLat) && Number.isFinite(anchorLon)
          ? distanceMeters(anchorLat, anchorLon, place.lat, place.lon)
          : place.distance) / 1000,
    }))
    .filter((place) =>
      place.distanceFromAnchor <= practicalDistanceLimit ||
      place.selectedVenueUnverified,
    )
    .sort((a, b) => b.recommendationScore - a.recommendationScore);

  const durationMinutes = {
    "1 hour": 60,
    "60 min": 60,
    "60 minutes": 60,
    "2 hours": 120,
    "4 hours": 240,
    "6 hours": 360,
    "Full day": 540,
  }[planner.outingDuration] || 240;
  const targetStops = durationMinutes <= 60
    ? 1
    : durationMinutes >= 540
      ? 5
      : durationMinutes >= 360
        ? 4
        : durationMinutes >= 240
          ? 3
          : 2;
  const pick = (predicate, usedIds, offset = 0) => {
    const matches = complements.filter(
      (item) => !usedIds.has(item.id) && predicate(item),
    );
    const place = matches.length ? matches[offset % matches.length] : null;
    if (place) usedIds.add(place.id);
    return place;
  };
  const pickFitting = (
    predicate,
    usedIds,
    offset = 0,
    durationSoFar = 0,
  ) => {
    const matches = complements.filter(
      (item) => !usedIds.has(item.id) && predicate(item),
    );
    const fitsDuration = (item) =>
      durationSoFar +
        estimatedStopMinutes(item) +
        15 <= durationMinutes;
    const preferred = matches[offset % Math.max(matches.length, 1)];
    const place =
      preferred && fitsDuration(preferred)
        ? preferred
        : matches.find(fitsDuration);
    if (place) usedIds.add(place.id);
    return place;
  };
  const build = (title, beforePredicates, afterPredicates, reason, optionOffset = 0, anchorOverride = anchor) => {
    const optionAnchor = anchorOverride || anchor;
    const selectedAnchorMode = Boolean(
      selectedAnchor && optionAnchor.id === selectedAnchor.id,
    );
    const usedIds = new Set([optionAnchor.id]);
    const before = [];
    const after = [];
    let durationSoFar = estimatedStopMinutes(optionAnchor);
    for (const predicate of selectedAnchorMode ? [] : beforePredicates) {
      if (before.length + 1 >= targetStops) break;
      const place = pickFitting(
        predicate,
        usedIds,
        optionOffset,
        durationSoFar,
      );
      if (place) {
        before.push(place);
        durationSoFar += estimatedStopMinutes(place);
      }
    }
    for (const predicate of afterPredicates) {
      if (before.length + after.length + 1 >= targetStops) break;
      const place = pickFitting(
        predicate,
        usedIds,
        optionOffset,
        durationSoFar,
      );
      if (place) {
        after.push(place);
        durationSoFar += estimatedStopMinutes(place);
      }
    }
    const fallbackPredicates = selectedMoods.length
      ? [selectedMoodPredicate, (place) => place.category === "café or restaurant"]
      : [
      (place) => place.category === "café or restaurant",
      (place) => place.vibe?.includes("Fun"),
      (place) => place.vibe?.includes("Chill"),
      (place) => place.vibe?.includes("Aesthetic"),
      (place) => place.vibe?.includes("Adventurous"),
      ];
    for (const predicate of fallbackPredicates) {
      if (before.length + after.length + 1 >= targetStops) break;
      const place = pickFitting(
        predicate,
        usedIds,
        optionOffset,
        durationSoFar,
      );
      if (place) {
        after.push(place);
        durationSoFar += estimatedStopMinutes(place);
      }
    }
    const stops = selectedAnchorMode
      ? [optionAnchor, ...after]
      : [...before, optionAnchor, ...after];
    if (stops.length < 1) return null;
    const stopDetails = stops.map((place) => ({
      ...place,
      estimatedStopMinutes: estimatedStopMinutes(place),
      estimatedStopDurationLabel:
        place.id === anchor.id
          ? "Estimated main-experience duration"
          : "Estimated stop duration",
    }));
    const neighborhoods = [...new Set(
      stopDetails.map((place) => neighborhoodFromAddress(place.address)).filter(Boolean),
    )];
    const estimatedDurationMinutes = stopDetails.reduce(
      (total, place) => total + place.estimatedStopMinutes,
      0,
    );
    if (durationMinutes <= 60 && estimatedDurationMinutes > durationMinutes) {
      return null;
    }
    const estimatedBudgetPerPerson = stopDetails.reduce(
      (total, place) => total + categoryBudgetValue(place),
      0,
    );
    const companyCount = {
      Solo: 1,
      Duo: 2,
      Friends: 4,
      Family: 4,
      Group: 6,
    }[planner.company] || 1;
    return {
      title,
      reason,
      mainActivity:
        (optionAnchor.selectedVenueAnchor || optionAnchor.selectedVenueUnverified)
          ? planner.activity === "Movie"
            ? `Movie at ${optionAnchor.title}`
            : planner.activity === "Shopping"
              ? `Shopping at ${optionAnchor.title}`
              : planner.activity === "Restaurant"
                ? `Dining at ${optionAnchor.title}`
                : planner.activity === "Concert"
                  ? `Concert at ${optionAnchor.title}`
                  : `${planner.activity || "Activity"} at ${optionAnchor.title}`
          : optionAnchor.title,
      stops: stopDetails,
      neighborhoods,
      targetStops,
      estimatedDurationMinutes,
      estimatedBudgetPerPerson,
      estimatedBudgetGroup: estimatedBudgetPerPerson * companyCount,
      exactPriceUnavailable: true,
      exactScheduleUnavailable: planner.activity === "Movie",
    };
  };
  const mood = preferredMoods[0] || "Fun";
  const selectedMoodPredicate = (place) => {
    if (mood === "Chill") {
      return place.vibe?.includes("Chill") &&
        (place.category === "leisure spot" ||
          place.category === "café or restaurant");
    }
    if (mood === "Aesthetic") {
      return place.vibe?.includes("Aesthetic") &&
        (place.category === "café or restaurant" ||
          place.category === "entertainment venue" ||
          place.category === "place");
    }
    if (mood === "Romantic") {
      return place.vibe?.includes("Romantic") &&
        (place.category === "café or restaurant" ||
          place.category === "place");
    }
    return place.vibe?.includes(mood);
  };
  const rolePredicate = (predicate) =>
    (place) => selectedMoodPredicate(place) && predicate(place);
  const restaurantRole = rolePredicate(
    (place) => place.category === "café or restaurant",
  );
  const funRole = rolePredicate(
    (place) => place.vibe?.includes("Fun") ||
      place.category === "entertainment venue",
  );
  const activeRole = rolePredicate(
    (place) => place.vibe?.includes("Adventurous") ||
      place.category === "place",
  );
  const scenicRole = rolePredicate(
    (place) => place.vibe?.includes("Aesthetic") ||
      place.vibe?.includes("Romantic") ||
      place.category === "place",
  );
  const cafeRole = rolePredicate(
    (place) => place.category === "café or restaurant" &&
      place.vibe?.includes("Aesthetic"),
  );
  const chillRole = rolePredicate(
    (place) => place.vibe?.includes("Chill"),
  );
  const options = [
    build(
      "Food, main experience, then fun",
      selectedMoods.length ? [restaurantRole] : [
        (place) => place.category === "café or restaurant" &&
          place.vibe?.includes("Romantic"),
      ],
      selectedMoods.length ? [funRole, restaurantRole] : [
        (place) => place.vibe?.includes("Fun"),
        (place) => place.category === "café or restaurant",
      ],
      `Starts with a suitable meal, keeps ${planner.activity || "your main activity"} as the anchor, then adds a ${mood.toLowerCase()} experience.`,
      0,
      selectedAnchor || anchor,
    ),
    build(
      "Aesthetic start, main experience, relaxed finish",
      selectedMoods.length ? [cafeRole] : [
        (place) => place.category === "café or restaurant" &&
          place.vibe?.includes("Aesthetic"),
      ],
      selectedMoods.length ? [scenicRole, chillRole] : [
        selectedMoodPredicate,
        (place) => place.vibe?.includes("Chill"),
      ],
      `Uses the selected ${mood.toLowerCase()} mood to connect a relaxed start, the main experience and a complementary finish.`,
      1,
      alternativeAnchors[0] || selectedAnchor || anchor,
    ),
    build(
      "Active start, main experience, dinner finish",
      selectedMoods.length ? [activeRole] : [
        (place) => place.vibe?.includes("Adventurous"),
      ],
      selectedMoods.length ? [funRole, restaurantRole] : [
        (place) => place.vibe?.includes("Fun"),
        (place) => place.category === "café or restaurant",
      ],
      `Balances an active opening, the selected main activity and a proper meal afterward.`,
      2,
      alternativeAnchors[1] || selectedAnchor || anchor,
    ),
  ];
  return options.filter(Boolean);
};

export const searchPlaces = async (planner, signal) => {
  const origin = await getLocationCoordinates(planner.location, signal);
  let selectedAnchorCoordinates = origin;
  if (
    planner.activity === "Movie" &&
    planner.location &&
    !compactNormalized(origin.name).includes(compactNormalized(planner.location))
  ) {
    const areaName = planner.location
      .replace(/^(PVR|INOX|Cinepolis|MovieMax|Miraj)\s+/i, "")
      .trim();
    if (areaName && areaName !== planner.location) {
      try {
        selectedAnchorCoordinates = await getLocationCoordinates(areaName, signal);
      } catch (areaError) {
        console.warn("Selected venue area coordinates unavailable.", areaError);
      }
    }
  }
  let rawPlaces;
  let citySearch = false;
  if (origin.city) {
    try {
      const cityResult = await getLocationCoordinates(origin.city, signal);
      rawPlaces = await getCityPlaces(
        origin.city,
        cityResult.boundingbox,
        planner.activity,
        cityResult,
        planner.location,
        planner.selectedVibes?.[0] || planner.vibe,
        selectedAnchorCoordinates,
        signal,
      );
      citySearch = true;
    } catch (cityError) {
      console.warn("City-wide place search unavailable; using nearby fallback.", cityError);
    }
  }
  if (!rawPlaces) {
    rawPlaces = await getNearbyPlaces(
      origin.lat,
      origin.lon,
      walkingRadius(planner.travelTime),
      planner.activity,
      signal,
    );
  }
  const activityMainCategory = ACTIVITY_CATEGORY_SEARCHES[planner.activity]?.[0];
  const selectedLocationCompact = compactNormalized(
    aliasLocationText(planner.location),
  );
  const originCompact = compactNormalized(
    aliasLocationText(origin.name),
  );
  const locationMatchesOrigin =
    selectedLocationCompact &&
    originCompact &&
    (originCompact.includes(selectedLocationCompact) ||
      selectedLocationCompact.includes(originCompact));
  const exactVenue = rawPlaces.find((feature) => {
    const properties = feature?.properties || {};
    const name = compactNormalized(properties.name);
    const categories = properties.categories || [];
    const mainCategory = activityMainCategory;
    return (
      selectedLocationCompact &&
      (name.includes(selectedLocationCompact) ||
        selectedLocationCompact.includes(name)) &&
      mainCategory &&
      categories.some((category) =>
        category === mainCategory || category.startsWith(`${mainCategory}.`))
    );
  });
  let selectedVenueAnchor = createSelectedVenueAnchor(planner, origin);
  let unverifiedSelectedVenueAnchor = null;
  const venueLikeOrigin =
    ["shop", "amenity", "tourism", "leisure", "sport", "activity", "building"].includes(
      origin.addresstype,
    ) ||
    ["shop", "amenity", "tourism", "leisure", "sport", "activity"].includes(
      origin.category,
    ) ||
    ["mall", "cinema", "theatre", "restaurant", "cafe", "marketplace", "museum", "gallery", "park"].includes(
      origin.type,
    );
  const selectedVenueLikeName =
    /ncp|national centre|cinema|pvr|inox|theatre|concert|cafe|café|coffee|restaurant|mall|market|park|trail|garden|gallery|museum|arena|stadium|centre|center|club|hall/i.test(
      planner.location,
    );
  if (
    !selectedVenueAnchor &&
    !locationMatchesOrigin &&
    !exactVenue &&
    (venueLikeOrigin || selectedVenueLikeName)
  ) {
    let areaCoordinates = origin;
    const areaName = planner.location
      .replace(/^(PVR|INOX|Cinepolis|MovieMax|Miraj)\s+/i, "")
      .trim();
    if (areaName && areaName !== planner.location) {
      try {
        areaCoordinates = await getLocationCoordinates(areaName);
      } catch (areaError) {
        console.warn("Selected venue area fallback unavailable.", areaError);
      }
    }
    unverifiedSelectedVenueAnchor = {
      id: `selected-unverified:${compactNormalized(planner.location)}`,
      source: "selected-unverified",
      sourceInfo: {
        source: "User selected venue",
        verificationStatus: "unverified",
        rawName: planner.location,
        address: null,
      },
      verificationStatus: "unverified",
      selectedVenueUnverified: true,
      title: planner.location,
      description:
        "The selected venue name could not be verified in the current place dataset. The exact venue address and coordinates are unavailable.",
      address: null,
      image: null,
      vibe: [],
      places: [{ id: "selected-unverified", name: planner.location }],
      duration: "Flexible",
      travelTime: "Venue coordinates unavailable",
      budget: "Check live price",
      price: "Check live price",
      estimatedBudget: "Unavailable",
      estimatedPriceSymbol: "₹₹",
      livePriceUrl: `https://www.google.com/search?q=${encodeURIComponent(planner.location)}`,
      livePriceUrls: [
        `https://www.google.com/search?q=${encodeURIComponent(planner.location)}`,
      ],
      stops: 1,
      planner,
      score: 100,
      qualityScore: 0,
      isMainActivity: true,
      distance: 0,
      lat: null,
      lon: null,
      areaLat: areaCoordinates.lat,
      areaLon: areaCoordinates.lon,
      category: "selected venue",
      openingHours: null,
    };
  }
  const transformed = transformPlaces(rawPlaces, origin, planner, {
    limitDistance: !citySearch,
  });
  const selectedVenue = selectedVenueAnchor || unverifiedSelectedVenueAnchor;
  const results = selectedVenue ? [selectedVenue, ...transformed] : transformed;
  if (GOOGLE_PLACES_API_KEY) {
    const photoCandidates = results
      .filter((place) => place.source === "live" && !place.image)
      .slice(0, 12);
    await Promise.all(photoCandidates.map(async (place) => {
      const googleImage = await getGooglePlacePhoto(place.title, place.address);
      if (googleImage) {
        place.image = googleImage;
        place.imageSource = "real";
      }
    }));
  }
  return results.map((place) => ({
    ...place,
    image:
      place.image ||
      getFallbackPlaceImage(place.category, place.title, place.planner?.activity),
    imageSource:
      place.imageSource ||
      (place.image ? "real" : "fallback"),
  }));
};
