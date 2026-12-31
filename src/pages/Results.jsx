import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock3,
  MapPin,
  Navigation,
  Pencil,
  Route,
  Sparkles,
  Timer,
  UsersRound,
  WalletCards,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  getLocationCoordinates,
  getRouteLegs,
  buildItineraryOptions,
  searchPlaces,
} from "../services/placeService";
import { getFallbackPlaceImage } from "../services/placeService";
import { previewouting } from "../services/backendService";
import fallbackImage from "../assets/hero.png";

const handleImageError = (event, place) => {
  const image = event.currentTarget;
  if (image.dataset.fallbackApplied === "local") return;
  if (image.dataset.fallbackApplied === "category") {
    image.dataset.fallbackApplied = "local";
    image.src = fallbackImage;
    return;
  }
  image.dataset.fallbackApplied = "category";
  image.src = getFallbackPlaceImage(
    place?.category,
    place?.title,
    place?.planner?.activity,
  );
};

const formatDuration = (minutes) => {
  const rounded = Math.ceil(Number(minutes) || 0);
  const hours = Math.floor(rounded / 60);
  const remaining = rounded % 60;
  if (!hours) return `${remaining} min`;
  if (!remaining) return `${hours} hr`;
  return `${hours} hr ${remaining} min`;
};

export default function Results({ savedPlanIds, onToggleSaved }) {
  const { state } = useLocation();
  const [planner, setPlanner] = useState(state?.planner || {});
  const [editOpen, setEditOpen] = useState(false);
  const [editDraft, setEditDraft] = useState(state?.planner || {});

  const [selectedVibes, setSelectedVibes] = useState(
    () =>
      planner.selectedVibes ||
      (planner.vibe && planner.vibe !== "All" ? [planner.vibe] : []),
  );
  const [apiPlaces, setApiPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState("Finding the selected venue...");
  const [error, setError] = useState("");
  const [optionRoutes, setOptionRoutes] = useState([]);
  const [expandedOption, setExpandedOption] = useState(null);
  const [venueConfirmed, setVenueConfirmed] = useState(false);
  useEffect(() => {
    if (state?.planner) setPlanner(state.planner);
  }, [state?.planner]);

  const openEdit = () => {
    setEditDraft({
      ...planner,
      selectedVibes:
        planner.selectedVibes ||
        (planner.vibe && planner.vibe !== "All" ? [planner.vibe] : []),
    });
    setEditOpen(true);
  };

  const applyEdit = (event) => {
    event.preventDefault();
    const nextPlanner = {
      ...editDraft,
      location: String(editDraft.location || "").trim(),
      activity: String(editDraft.activity || ""),
      date: String(editDraft.date || ""),
      time: String(editDraft.time || ""),
      startTime: String(editDraft.startTime || ""),
      selectedVibes: editDraft.selectedVibes || [],
      travelTime: String(editDraft.travelTime || ""),
      budget: String(editDraft.budget || ""),
      company: String(editDraft.company || ""),
      outingDuration: String(editDraft.outingDuration || ""),
      groupSize: Number(editDraft.groupSize) || 1,
    };
    if (!nextPlanner.location || !nextPlanner.date || !nextPlanner.time) return;
    setPlanner(nextPlanner);
    setSelectedVibes(nextPlanner.selectedVibes);
    setVenueConfirmed(false);
    setExpandedOption(null);
    setEditOpen(false);
  };

  // Helper function to convert price symbol to numeric value for comparison
  const getPriceValue = (priceSymbol) => {
    const priceMap = {
      Free: 0,
      "₹": 1,
      "₹₹": 2,
      "₹₹₹": 3,
      "₹₹₹₹": 4,
    };
    return priceMap[priceSymbol] ?? 2;
  };

  // Helper function to get max price from user budget
  const getMaxPriceValue = (budget) => {
    const maxPriceMap = {
      "₹": 1,
      "₹₹": 2,
      "₹₹₹": 3,
      "₹₹₹₹": 4,
    };
    return maxPriceMap[budget] || 2;
  };

  // Fetch nearby places from the API
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const fetchPlaces = async () => {
      if (!planner.location?.trim()) {
        setError("Please select a location first.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const backendResponse = await previewouting({
          location: String(planner.location),
          activity: String(planner.activity ?? ""),
          date: String(planner.date ?? ""),
          time: String(planner.time ?? ""),
          startTime: String(planner.startTime ?? ""),
          travelTime: String(planner.travelTime ?? ""),
          budget: String(planner.budget ?? ""),
          company: String(planner.company ?? ""),
          outingDuration: String(planner.outingDuration ?? ""),
          groupSize: Number(planner.groupSize) || 1,
        });
        console.log("FastAPI response:", backendResponse);
      } catch (backendError) {
        console.error("FastApi request failed:", backendError);
      }

      try {
        const places = await searchPlaces({
          location: planner.location,
          activity: planner.activity,
          date: planner.date,
          time: planner.time,
          startTime: planner.startTime,
          startTime: planner.startTime,
          travelTime: planner.travelTime,
          budget: planner.budget,
          selectedVibes: planner.selectedVibes,
          company: planner.company,
          outingDuration: planner.outingDuration,
          groupSize: planner.groupSize,
        }, controller.signal);
        if (active) setApiPlaces(places);
      } catch (err) {
        console.error("Places API error:", err);
        if (active) {
          setError(err.message || "Unable to fetch nearby places.");
          setApiPlaces([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchPlaces();
    return () => {
      active = false;
      controller.abort();
    };
  }, [
    planner.location,
    planner.activity,
    planner.date,
    planner.time,
    planner.travelTime,
    planner.budget,
  ]);

  useEffect(() => {
    if (!loading) return undefined;
    const messages = [
      "Finding the selected venue...",
      "Searching verified places around the selected area...",
      "Matching places to your mood...",
      "Building complete itinerary options...",
    ];
    let index = 0;
    setLoadingMessage(messages[0]);
    const timer = window.setInterval(() => {
      index = Math.min(index + 1, messages.length - 1);
      setLoadingMessage(messages[index]);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [loading]);

  // Keep all city-area places available to itinerary generation.
  // The selected mood ranks complementary stops; it does not remove restaurants,
  // cafés or other useful destinations from the itinerary engine.
  const filteredPlaces = apiPlaces.filter((place) => {
    let budgetMatches = true;
    if (planner.budget) {
      const userMaxPrice = getMaxPriceValue(planner.budget);
      const placePrice = getPriceValue(place.estimatedPriceSymbol || place.price);
      budgetMatches = placePrice <= userMaxPrice;
    }

    return budgetMatches;
  });
  const unverifiedSelectedVenue = filteredPlaces.find(
    (place) => place.selectedVenueUnverified || place.selectedVenueNeedsConfirmation,
  );

  const mainActivityPlaces = filteredPlaces
    .filter((place) => place.isMainActivity)
    .sort((a, b) => (b.qualityScore || 0) - (a.qualityScore || 0) ||
      a.distance - b.distance)
    .slice(0, 6);

  const anchor =
    filteredPlaces.find(
      (place) => place.selectedVenueUnverified || place.selectedVenueAnchor,
    ) || mainActivityPlaces[0];
  const itineraryOptions = buildItineraryOptions(filteredPlaces, {
    ...planner,
    selectedVibes,
  });
  const optionKey = itineraryOptions
    .map((option) => option.stops.map((place) => place.id).join("|"))
    .join("||");
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const fetchOptionRoutes = async () => {
      if (!optionKey || !planner.location?.trim()) {
        setOptionRoutes([]);
        return;
      }
      try {
        const routes = await Promise.all(
          itineraryOptions.map(async (option) => {
            const unverifiedAnchor = option.stops.find(
              (place) => place.selectedVenueUnverified,
            );
            const origin = unverifiedAnchor
              ? {
                  lat: unverifiedAnchor.areaLat ?? unverifiedAnchor.lat,
                  lon: unverifiedAnchor.areaLon ?? unverifiedAnchor.lon,
                }
              : await getLocationCoordinates(planner.location, controller.signal);
            const route = await getRouteLegs([
              { lat: origin.lat, lon: origin.lon },
              ...option.stops.map((place) => ({ lat: place.lat, lon: place.lon })),
            ], "drive", controller.signal);
            return route.legs;
          }),
        );
        if (active) setOptionRoutes(routes);
      } catch (routeError) {
        console.error("Option route times unavailable:", routeError);
        if (active) setOptionRoutes([]);
      }
    };
    fetchOptionRoutes();
    return () => {
      active = false;
      controller.abort();
    };
  }, [optionKey, planner.location]);

  const estimatedCost = { Free: 0, "₹": 500, "₹₹": 1200, "₹₹₹": 2500, "₹₹₹₹": 2500 };
  const estimatedCostForPlace = (place) => {
    const symbol = place.estimatedPriceSymbol || place.price;
    if (place.category === "leisure spot") return 0;
    if (place.category === "place") {
      return /park|garden|beach|view|trail/i.test(place.title || "") ? 0 : 500;
    }
    if (place.category === "selected venue" || place.category === "entertainment venue") return 1200;
    if (place.category === "café or restaurant") return estimatedCost[symbol] || 1200;
    return estimatedCost[symbol] || 500;
  };
  const companyCount = {
    Solo: 1,
    Duo: 2,
    Friends: 4,
    Family: 4,
    Group: 6,
  }[planner.company] || 1;
  const groupSize = Number(planner.groupSize) || companyCount;
  const optionBudget = (option) => {
    const perPerson = option.estimatedBudgetPerPerson ??
      option.stops.reduce((total, place) => total + estimatedCostForPlace(place), 0);
    return {
      perPerson,
      group: perPerson * groupSize,
    };
  };
  const optionTravel = (optionIndex, stopIndex, option) => {
    const stop = option?.stops?.[stopIndex];
    if (stop?.selectedVenueUnverified ||
        option?.stops?.some((place) => place.selectedVenueUnverified)) {
      return "Venue coordinates unavailable";
    }
    const leg = optionRoutes[optionIndex]?.[stopIndex];
    return leg?.seconds ? `${Math.ceil(leg.seconds / 60)} min travel` : "Travel time unavailable";
  };
  const optionDistance = (optionIndex, stopIndex, option) => {
    const stop = option?.stops?.[stopIndex];
    if (stop?.selectedVenueUnverified ||
        option?.stops?.some((place) => place.selectedVenueUnverified)) {
      return "Distance unavailable";
    }
    const leg = optionRoutes[optionIndex]?.[stopIndex];
    return leg?.distanceMeters
      ? `${(leg.distanceMeters / 1000).toFixed(1)} km`
      : "Distance unavailable";
  };
  const optionSchedule = (optionIndex, option, stopIndex) => {
    const selectedTime = planner.time && /^\d{2}:\d{2}$/.test(planner.time)
      ? Number(planner.time.slice(0, 2)) * 60 + Number(planner.time.slice(3))
      : 18 * 60;
    const selectedStart = planner.startTime && /^\d{2}:\d{2}$/.test(planner.startTime)
      ? Number(planner.startTime.slice(0, 2)) * 60 + Number(planner.startTime.slice(3))
      : 16 * 60;
    const anchorIndex = option.stops.findIndex((place) => place.id === anchor.id);
    const stop = option.stops[stopIndex];
    const stopMinutes = stop?.estimatedStopMinutes || 60;
    const formatClock = (minutes) => {
      const rounded = Math.round(minutes);
      const normalized = ((rounded % 1440) + 1440) % 1440;
      const hour = Math.floor(normalized / 60);
      const minute = normalized % 60;
      return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    };
    if (stopIndex === anchorIndex) {
      const anchorStart = selectedTime - stopMinutes;
      return `Estimated ${formatClock(anchorStart)}–${formatClock(selectedTime)} · selected time is activity end`;
    }
    if (stopIndex < anchorIndex) {
      let cursor = selectedTime - (anchor?.estimatedStopMinutes || 150);
      for (let index = anchorIndex - 1; index >= stopIndex; index -= 1) {
        const leg = optionRoutes[optionIndex]?.[index + 1]?.seconds || 0;
        cursor -= leg / 60;
        const duration = option.stops[index]?.estimatedStopMinutes || 60;
        const end = cursor;
        const start = end - duration;
        if (index === stopIndex) {
          if (start < selectedStart) {
            return `Estimated ${formatClock(start)}–${formatClock(end)} · cannot fit before selected start`;
          }
          return `Estimated ${formatClock(start)}–${formatClock(end)} · before main activity`;
        }
        cursor = start;
      }
    }
    let cursor = selectedTime;
    for (let index = anchorIndex + 1; index <= stopIndex; index += 1) {
      const leg = optionRoutes[optionIndex]?.[index]?.seconds || 0;
      cursor += leg / 60;
      const duration = option.stops[index]?.estimatedStopMinutes || 60;
      const start = cursor;
      const end = start + duration;
      if (index === stopIndex) {
        return `Estimated ${formatClock(start)}–${formatClock(end)} · after main activity`;
      }
      cursor = end;
    }
    return "Estimated timing unavailable";
  };
  const optionTiming = (option, index) => {
    if (option.stops[index]?.id === anchor.id) {
      return planner.activity === "Movie"
        ? `Main movie experience · ends at ${planner.time || "selected time"}`
        : `Main ${planner.activity || "activity"} · ${planner.time || "selected time"}`;
    }
    return index < option.stops.findIndex((place) => place.id === anchor.id)
      ? "Before main activity"
      : "After main activity";
  };
  const optionTotalDuration = (optionIndex, option) => {
    const routeSeconds = (optionRoutes[optionIndex] || []).reduce(
      (total, leg) => total + (leg?.seconds || 0),
      0,
    );
    const stopMinutes = option.stops.reduce(
      (total, place) => total + (place.estimatedStopMinutes || 0),
      0,
    );
    return routeSeconds
      ? `${formatDuration((routeSeconds + stopMinutes * 60) / 60)} estimated total`
      : `${formatDuration(stopMinutes)} estimated stop time · route unavailable`;
  };
  const optionDurationMinutes = (optionIndex, option) => {
    const routeSeconds = (optionRoutes[optionIndex] || []).reduce(
      (total, leg) => total + (leg?.seconds || 0),
      0,
    );
    const stopMinutes = option.stops.reduce(
      (total, place) => total + (place.estimatedStopMinutes || 0),
      0,
    );
    return routeSeconds
      ? (routeSeconds / 60) + stopMinutes
      : null;
  };
  const durationLimitMinutes = {
    "1 hour": 60,
    "60 min": 60,
    "60 minutes": 60,
    "2 hours": 120,
    "4 hours": 240,
    "6 hours": 360,
    "Full day": 540,
  }[planner.outingDuration] || 240;
  const visibleOptionEntries = itineraryOptions
    .map((option, index) => ({ option, index }))
    .filter(({ option, index }) => {
      const duration = optionDurationMinutes(index, option);
      return duration == null || duration <= durationLimitMinutes;
    });
  const vibes = ["All", "Aesthetic", "Chill", "Fun", "Romantic", "Adventurous"];

  return (
    <>
      <Navbar />

      <main className="mx-auto min-h-[70vh] max-w-7xl px-5 pb-10 pt-9 sm:px-8 sm:pt-14">
        {/* Back link */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#81756d] hover:text-[#ff7f6e]"
        >
          <ArrowLeft size={15} />
          Back to your plan
        </Link>

        {/* Page heading */}
        <div className="mt-7">
          <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#ff7f6e]">
            The rest of your day, sorted
          </p>

          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Complete outing options for your plan ✨
          </h1>

          <p className="mt-2 text-sm text-[#777]">
            Built around {planner.activity || "your main activity"}, your mood,
            company, budget and available time.
          </p>
        </div>

        {/* Existing plan */}
        <section className="mt-8 overflow-hidden rounded-[28px] border border-[#eee5dc] bg-white shadow-[0_12px_40px_rgba(73,49,34,0.06)]">
          <div className="flex flex-col gap-5 border-b border-[#eee5dc] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#ff7f6e]">
                Your outing details
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-[#292522]">
                {planner.activity || "Your activity"} at {planner.location || "your location"}
              </h2>
            </div>
            <button
              type="button"
              onClick={openEdit}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#292522] px-5 text-sm font-bold text-white transition hover:bg-[#ff7f6e] hover:text-[#292522]"
            >
              <Pencil size={15} />
              Edit plan
            </button>
          </div>
          <div className="grid gap-px bg-[#eee5dc] sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-center gap-3 bg-white p-5">
              <Sparkles size={18} className="text-[#ff7f6e]" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#948980]">Mood</p>
                <p className="mt-1 text-sm font-extrabold">{planner.selectedVibes?.join(", ") || "Any mood"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white p-5">
              <UsersRound size={18} className="text-[#ff7f6e]" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#948980]">Company</p>
                <p className="mt-1 text-sm font-extrabold">{planner.company || "Not selected"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white p-5">
              <WalletCards size={18} className="text-[#ff7f6e]" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#948980]">Budget</p>
                <p className="mt-1 text-sm font-extrabold">{planner.budget || "Not selected"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white p-5">
              <Timer size={18} className="text-[#ff7f6e]" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#948980]">Duration</p>
                <p className="mt-1 text-sm font-extrabold">{planner.outingDuration || "Not selected"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white p-5 sm:col-span-2">
              <CalendarDays size={18} className="text-[#ff7f6e]" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#948980]">Date and time</p>
                <p className="mt-1 text-sm font-extrabold">
                  {planner.date || "Date unavailable"} · {planner.time || "Time unavailable"}
                  {planner.time !== "Now" && planner.time ? " (activity ends)" : ""}
                  {planner.startTime ? ` · Start ${planner.startTime}` : ""}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white p-5 sm:col-span-2">
              <MapPin size={18} className="text-[#ff7f6e]" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#948980]">Selected location</p>
                <p className="mt-1 text-sm font-extrabold">{planner.location || "Location unavailable"}</p>
              </div>
            </div>
          </div>
        </section>

        {editOpen && (
          <form
            onSubmit={applyEdit}
            className="mt-6 rounded-[28px] border border-[#ffb5a9] bg-[#fffaf6] p-5 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#ff7f6e]">Edit on this page</p>
                <h2 className="mt-2 text-2xl font-extrabold">Update your outing plan</h2>
              </div>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="rounded-full border border-[#d8ccc3] px-4 py-2 text-xs font-bold text-[#756b63]"
              >
                Cancel
              </button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-xs font-bold text-[#5a514b]">
                Location
                <input
                  required
                  value={editDraft.location || ""}
                  onChange={(event) => setEditDraft((current) => ({ ...current, location: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-2xl border border-[#e8ddd5] bg-white px-4 text-sm outline-none focus:border-[#ff7f6e]"
                />
              </label>
              <label className="text-xs font-bold text-[#5a514b]">
                Activity
                <select
                  value={editDraft.activity || "Movie"}
                  onChange={(event) => setEditDraft((current) => ({ ...current, activity: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-2xl border border-[#e8ddd5] bg-white px-4 text-sm outline-none focus:border-[#ff7f6e]"
                >
                  {["Movie", "Shopping", "Restaurant", "Concert", "Café", "Adventure", "Dining", "Explore", "Event", "Other"].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-[#5a514b]">
                Date
                <input
                  required
                  type="date"
                  value={editDraft.date || ""}
                  onChange={(event) => setEditDraft((current) => ({ ...current, date: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-2xl border border-[#e8ddd5] bg-white px-4 text-sm outline-none focus:border-[#ff7f6e]"
                />
              </label>
              <label className="text-xs font-bold text-[#5a514b]">
                Outing start time
                <input
                  required
                  type="time"
                  value={editDraft.startTime || ""}
                  onChange={(event) => setEditDraft((current) => ({ ...current, startTime: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-2xl border border-[#e8ddd5] bg-white px-4 text-sm outline-none focus:border-[#ff7f6e]"
                />
              </label>
              <label className="text-xs font-bold text-[#5a514b]">
                Activity end time
                <input
                  required
                  type="time"
                  value={editDraft.time || ""}
                  onChange={(event) => setEditDraft((current) => ({ ...current, time: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-2xl border border-[#e8ddd5] bg-white px-4 text-sm outline-none focus:border-[#ff7f6e]"
                />
              </label>
              <label className="text-xs font-bold text-[#5a514b]">
                Travel time
                <select
                  value={editDraft.travelTime || "30 min"}
                  onChange={(event) => setEditDraft((current) => ({ ...current, travelTime: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-2xl border border-[#e8ddd5] bg-white px-4 text-sm outline-none focus:border-[#ff7f6e]"
                >
                  {["15 min", "30 min", "45 min", "60 min"].map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
              <label className="text-xs font-bold text-[#5a514b]">
                Budget
                <select
                  value={editDraft.budget || "₹₹"}
                  onChange={(event) => setEditDraft((current) => ({ ...current, budget: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-2xl border border-[#e8ddd5] bg-white px-4 text-sm outline-none focus:border-[#ff7f6e]"
                >
                  {["₹", "₹₹", "₹₹₹", "₹₹₹₹"].map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
              <label className="text-xs font-bold text-[#5a514b]">
                Company
                <select
                  value={editDraft.company || "Friends"}
                  onChange={(event) => setEditDraft((current) => ({ ...current, company: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-2xl border border-[#e8ddd5] bg-white px-4 text-sm outline-none focus:border-[#ff7f6e]"
                >
                  {["Solo", "Duo", "Friends", "Family", "Group"].map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
              <label className="text-xs font-bold text-[#5a514b]">
                Outing duration
                <select
                  value={editDraft.outingDuration || "4 hours"}
                  onChange={(event) => setEditDraft((current) => ({ ...current, outingDuration: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-2xl border border-[#e8ddd5] bg-white px-4 text-sm outline-none focus:border-[#ff7f6e]"
                >
                  {["1 hour", "2 hours", "4 hours", "6 hours", "Full day"].map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
              <label className="text-xs font-bold text-[#5a514b]">
                Group size
                <input
                  required
                  type="number"
                  min="1"
                  max="10"
                  value={editDraft.groupSize || 1}
                  onChange={(event) => setEditDraft((current) => ({ ...current, groupSize: event.target.value }))}
                  className="mt-2 h-12 w-full rounded-2xl border border-[#e8ddd5] bg-white px-4 text-sm outline-none focus:border-[#ff7f6e]"
                />
              </label>
            </div>
            <fieldset className="mt-5">
              <legend className="text-xs font-bold text-[#5a514b]">Mood</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {["Aesthetic", "Chill", "Fun", "Romantic", "Adventurous"].map((vibe) => (
                  <label key={vibe} className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-bold ${editDraft.selectedVibes?.includes(vibe) ? "border-[#ff7f6e] bg-[#ff7f6e] text-white" : "border-[#e8ddd5] bg-white text-[#756b63]"}`}>
                    <input
                      type="checkbox"
                      checked={editDraft.selectedVibes?.includes(vibe) || false}
                      onChange={() => setEditDraft((current) => {
                        const selected = current.selectedVibes || [];
                        return {
                          ...current,
                          selectedVibes: selected.includes(vibe)
                            ? selected.filter((item) => item !== vibe)
                            : [...selected, vibe].slice(0, 3),
                        };
                      })}
                      className="sr-only"
                    />
                    {vibe}
                  </label>
                ))}
              </div>
            </fieldset>
            <button
              type="submit"
              className="mt-6 min-h-12 rounded-full bg-[#292522] px-6 text-sm font-bold text-white hover:bg-[#ff7f6e] hover:text-[#292522]"
            >
              Apply changes
            </button>
          </form>
        )}

        {/* Working vibe filters */}
        <div className="mt-8 flex flex-wrap gap-2 rounded-[24px] border border-[#eee5dc] bg-[#faf6f1] p-3">
          {vibes.map((vibe) => (
            <button
              key={vibe}
              type="button"
              aria-pressed={
                vibe === "All"
                  ? selectedVibes.length === 0
                  : selectedVibes.includes(vibe)
              }
              onClick={() => {
                if (vibe === "All") {
                  setSelectedVibes([]);
                } else {
                  setSelectedVibes((current) =>
                    current[0] === vibe ? [] : [vibe],
                  );
                }
              }}
              className={`min-h-11 rounded-full border px-5 text-sm font-bold transition ${
                (
                  vibe === "All"
                    ? selectedVibes.length === 0
                    : selectedVibes.includes(vibe)
                )
                  ? "border-[#292522] bg-[#292522] text-white shadow-sm"
                  : "border-transparent bg-white text-[#716963] hover:border-[#ffb5a9] hover:text-[#292522]"
              }`}
            >
              {vibe}
            </button>
          ))}
        </div>

        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#ff7f6e]">
                Complete itinerary options
              </p>
              <h2 className="mt-2 text-2xl font-extrabold">
                Where to go, in what order
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#948980]">
              <Sparkles size={13} className="text-[#d3a739]" />
              City-area discovery · route times from Geoapify
            </span>
          </div>

          {loading ? (
            <p className="mt-6 text-sm text-[#777]">{loadingMessage}</p>
          ) : error ? (
            <p className="mt-6 text-sm text-red-500">{error}</p>
          ) : unverifiedSelectedVenue && !venueConfirmed ? (
            <div className="mt-6 rounded-[28px] border border-[#f1d8ce] bg-[#fffaf6] p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#ff7f6e]">
                Confirm selected venue
              </p>
              <h3 className="mt-2 text-2xl font-extrabold">
                {unverifiedSelectedVenue.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#777]">
                Planzy found multiple possible matches or could not verify this exact venue.
                It will not replace it with another venue. Confirm it only if this is
                the exact place you meant.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setVenueConfirmed(true)}
                  className="min-h-12 rounded-full bg-[#292522] px-5 text-sm font-bold text-white"
                >
                  Use this selected venue
                </button>
                <Link
                  to="/"
                  className="inline-flex min-h-12 items-center rounded-full border border-[#292522] px-5 text-sm font-bold text-[#292522]"
                >
                  Edit location
                </Link>
              </div>
            </div>
          ) : visibleOptionEntries.length > 0 ? (
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              {visibleOptionEntries.map(({ option, index: optionIndex }) => {
                const budget = optionBudget(option);
                const expanded = expandedOption === optionIndex;
                const cardPlace = option.stops.find((place) => place.image);
                const selectedMood = selectedVibes[0] || "";
                const cardImage =
                  cardPlace?.imageSource === "real"
                    ? cardPlace.image
                    : selectedMood
                      ? getFallbackPlaceImage(
                          cardPlace?.category,
                          cardPlace?.title,
                          cardPlace?.planner?.activity,
                          selectedMood,
                        )
                      : cardPlace?.image;
                const optionId = `itinerary-${optionIndex + 1}-${option.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
                return (
                  <article key={option.title} className="overflow-hidden rounded-[28px] border border-[#eee5dc] bg-white shadow-[0_14px_50px_rgba(72,48,31,0.08)]">
                    <div className="relative h-52 overflow-hidden bg-[#eee8e2]">
                      {cardImage ? (
                        <img src={cardImage} alt={cardPlace?.title || option.title} onError={(event) => handleImageError(event, cardPlace)} className="size-full object-cover" />
                      ) : (
                        <div className="grid size-full place-items-center bg-gradient-to-br from-[#f4eee8] to-[#e7dfd7] text-center">
                          <div>
                            <MapPin size={28} className="mx-auto text-[#b0a49b]" />
                            <p className="mt-2 text-xs font-bold text-[#857970]">Venue photo unavailable</p>
                          </div>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                      <span className="absolute left-5 top-5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-extrabold text-[#514943]">
                        Option {optionIndex + 1}
                      </span>
                      <p className="absolute bottom-4 left-5 right-5 text-sm font-bold text-white">
                        {option.neighborhoods?.join(" → ") || "Neighbourhood unavailable"}
                      </p>
                    </div>

                    <div className="p-5 sm:p-7">
                      <h3 className="text-2xl font-extrabold leading-tight text-[#292522]">{option.title}</h3>
                      <p className="mt-3 text-sm leading-6 text-[#777]">{option.reason}</p>

                      <div className="mt-5 rounded-2xl bg-[#fffaf6] p-4">
                        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#ff7f6e]">Main activity</p>
                        <p className="mt-2 text-base font-extrabold text-[#292522]">{option.mainActivity}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#746a63]">
                          {option.stops.map((place, index) => (
                            <span key={place.id} className="inline-flex items-center gap-2">
                              {index > 0 && <span className="text-[#c8bbb2]">→</span>}
                              <span className="font-bold">{place.title}</span>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-2xl border border-[#eee5dc] p-4">
                          <Timer size={17} className="text-[#ff7f6e]" />
                          <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#948980]">Total duration</p>
                          <p className="mt-1 font-extrabold">{optionTotalDuration(optionIndex, option)}</p>
                        </div>
                        <div className="rounded-2xl border border-[#eee5dc] p-4">
                          <WalletCards size={17} className="text-[#ff7f6e]" />
                          <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#948980]">Per person</p>
                          <p className="mt-1 font-extrabold">₹{budget.perPerson.toLocaleString("en-IN")} estimated</p>
                        </div>
                        <div className="rounded-2xl border border-[#eee5dc] p-4">
                          <UsersRound size={17} className="text-[#ff7f6e]" />
                          <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#948980]">Group total</p>
                          <p className="mt-1 font-extrabold">₹{budget.group.toLocaleString("en-IN")} estimated</p>
                        </div>
                        <div className="rounded-2xl border border-[#eee5dc] p-4">
                          <Route size={17} className="text-[#ff7f6e]" />
                          <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#948980]">Stops</p>
                          <p className="mt-1 font-extrabold">{option.stops.length} destinations</p>
                        </div>
                      </div>

                      <p className="mt-4 text-xs leading-5 text-[#8a817a]">
                        Exact ticket, menu and transport prices are unavailable. Category estimates are shown only as planning totals.
                      </p>

                      <Link
                        to={`/plans/${encodeURIComponent(optionId)}`}
                        state={{ itinerary: { ...option, id: optionId }, planner }}
                        className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#292522] px-5 text-sm font-bold text-white transition hover:bg-[#ff7f6e] hover:text-[#292522]"
                      >
                        View Full Itinerary <ChevronDown size={17} />
                      </Link>

                      {expanded && (
                        <div className="mt-7 border-t border-[#eee5dc] pt-7">
                          <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#ff7f6e]">Full itinerary timeline</p>
                          <ol className="mt-6 space-y-5">
                            {option.stops.map((place, stopIndex) => (
                              <li key={place.id} className="relative rounded-[24px] border border-[#eee5dc] bg-[#fffaf6] p-4 sm:p-5">
                                <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
                                  <div className="h-32 overflow-hidden rounded-2xl bg-[#eee8e2]">
                                    {place.image ? (
                                      <img src={place.image} alt={place.title} onError={(event) => handleImageError(event, place)} className="size-full object-cover" />
                                    ) : (
                                      <div className="grid size-full place-items-center text-center">
                                        <div>
                                          <MapPin size={22} className="mx-auto text-[#b0a49b]" />
                                          <p className="mt-2 text-xs font-bold text-[#857970]">Photo unavailable</p>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                  <div>
                                    <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#c46e60]">
                                      {String(stopIndex + 1).padStart(2, "0")} · {optionTiming(option, stopIndex)}
                                    </p>
                                    <h4 className="mt-2 text-xl font-extrabold">{place.title}</h4>
                                    <p className="mt-2 text-sm leading-6 text-[#777]">{place.address || "Address unavailable"}</p>
                                    <p className="mt-2 text-sm leading-6 text-[#777]">{place.description}</p>
                                    <p className="mt-3 text-sm font-bold text-[#514943]">
                                      Why this stop: {place.vibe?.join(", ") || "Relevant experience"}.
                                    </p>
                                    <div className="mt-4 grid gap-2 text-xs text-[#777] sm:grid-cols-2">
                                      <span><Clock3 size={13} className="mr-1 inline" />{optionSchedule(optionIndex, option, stopIndex)}</span>
                                      <span><Navigation size={13} className="mr-1 inline" />{optionTravel(optionIndex, stopIndex, option)} · {optionDistance(optionIndex, stopIndex, option)}</span>
                                      <span><Timer size={13} className="mr-1 inline" />Visit duration: {formatDuration(place.estimatedStopMinutes)} estimated</span>
                                      <span><CalendarDays size={13} className="mr-1 inline" />Opening: {place.openingHours || "Unavailable"}</span>
                                    </div>
                                    <p className="mt-3 text-xs text-[#777]">
                                      Ticket/activity/food price: {place.livePriceUrl ? "Check live provider link" : "Unavailable"} · Exact price unavailable
                                    </p>
                                    <p className="mt-2 text-xs text-[#777]">
                                      Estimated category spending: ₹{estimatedCostForPlace(place)}
                                      {" "}per person
                                    </p>
                                    {place.livePriceUrl && (
                                      <a href={place.livePriceUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-sm font-bold text-[#ff7f6e]">
                                        Check live price
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="mt-6 text-sm text-[#777]">
              No complete itinerary could be built for this mood near the selected venue.
              Try another mood, a nearby area or a verified cinema.
            </p>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}
