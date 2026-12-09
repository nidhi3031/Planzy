import { ArrowLeft, Pencil, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PlanCard from "../components/PlanCard";
import { createOutingCombinations, searchPlaces } from "../services/placeService";

export default function Results({ savedPlanIds, onToggleSaved }) {
  const { state } = useLocation();
  const planner = state?.planner || {};

  const [selectedVibes, setSelectedVibes] = useState(() =>
    planner.selectedVibes || (planner.vibe && planner.vibe !== "All" ? [planner.vibe] : []),
  );
  const [apiPlaces, setApiPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Helper function to convert price symbol to numeric value for comparison
  const getPriceValue = (priceSymbol) => {
    const priceMap = {
      'Free': 0,
      '₹': 1,
      '₹₹': 2,
      '₹₹₹': 3,
      '₹₹₹₹': 4,
    };
    return priceMap[priceSymbol] ?? 2;
  };

  // Helper function to get max price from user budget
  const getMaxPriceValue = (budget) => {
    const maxPriceMap = {
      '₹': 1,
      '₹₹': 2,
      '₹₹₹': 3,
      '₹₹₹₹': 4,
    };
    return maxPriceMap[budget] || 2;
  };

  // Fetch nearby places from the API
  useEffect(() => {
    let active = true;
    const fetchPlaces = async () => {
      if (!planner.location?.trim()) {
        setError("Please select a location first.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const places = await searchPlaces({
          location: planner.location,
          activity: planner.activity,
          date: planner.date,
          time: planner.time,
          travelTime: planner.travelTime,
          budget: planner.budget,
        });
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
    return () => { active = false; };
  }, [planner.location, planner.activity, planner.date, planner.time, planner.travelTime, planner.budget]);

  // Filter API places according to selected vibe AND budget
  const filteredPlaces = apiPlaces.filter((place) => {
    // Filter by vibe
    const vibeMatches = selectedVibes.every((selected) =>
      (place.vibe || []).some((vibe) => vibe.toLowerCase() === selected.toLowerCase()),
    );

    // Filter by budget if provided
    let budgetMatches = true;
    if (planner.budget) {
      const userMaxPrice = getMaxPriceValue(planner.budget);
      const placePrice = getPriceValue(place.price);
      budgetMatches = placePrice <= userMaxPrice;
    }

    return vibeMatches && budgetMatches;
  });

  const vibes = ["All", "Aesthetic", "Chill", "Fun", "Romantic", "Adventurous"];
  const combinations = createOutingCombinations(filteredPlaces, { ...planner, selectedVibes });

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
            We found {filteredPlaces.length} nearby places ✨
          </h1>

          <p className="mt-2 text-sm text-[#777]">
            Places near {planner.location || "your location"}, based on your
            outing.
          </p>
        </div>

        {/* Existing plan */}
        <section className="mt-7 flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-[#fff0e9] p-4 sm:px-5">
          <div className="flex items-center gap-3 flex-1">
            <span className="grid size-11 place-items-center rounded-2xl bg-white text-xl">
              🎉
            </span>

            <div className="flex-1">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#a66b61]">
                Your Outing Details
              </p>

              <p className="mt-1 text-sm font-extrabold">
                {planner.activity || "Your activity"} at{" "}
                {planner.location || "your location"}
              </p>

              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                {planner.selectedVibes?.length > 0 && (
                  <span className="rounded-full bg-white/60 px-3 py-1 font-semibold text-[#796e66]">
                    Vibe: {planner.selectedVibes.join(", ")}
                  </span>
                )}
                {planner.budget && (
                  <span className="rounded-full bg-white/60 px-3 py-1 font-semibold text-[#796e66]">
                    Budget: {planner.budget}
                  </span>
                )}
                {planner.time && (
                  <span className="rounded-full bg-white/60 px-3 py-1 font-semibold text-[#796e66]">
                    {planner.date && `${planner.date} · `}{planner.time} {planner.time !== "Now" && "(activity ends)"}
                  </span>
                )}
              </div>
            </div>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-extrabold text-[#63584f] hover:bg-[#fffaf6]"
          >
            <Pencil size={13} />
            Edit plan
          </Link>
        </section>

        {/* Working vibe filters */}
        <div className="mt-7 flex flex-wrap gap-2">
          {vibes.map((vibe) => (
            <button
              key={vibe}
              type="button"
              aria-pressed={vibe === "All" ? selectedVibes.length === 0 : selectedVibes.includes(vibe)}
              onClick={() => setSelectedVibes((current) =>
                vibe === "All" ? [] : current.includes(vibe)
                  ? current.filter((item) => item !== vibe)
                  : [...current, vibe],
              )}
              className={`rounded-full border px-4 py-2 text-xs font-bold ${
                (vibe === "All" ? selectedVibes.length === 0 : selectedVibes.includes(vibe))
                  ? "border-[#292522] bg-[#292522] text-white"
                  : "border-[#f1ebe5] bg-white text-[#716963]"
              }`}
            >
              {vibe}
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-[#867b73]">
          Select multiple vibes to match all of them. Prices are estimates; opening hours must be checked.
          {planner.travelTime && ` ${planner.travelTime} uses an approximate walking-distance radius, not a route time.`}
        </p>

        {/* Places heading */}
        <div className="mt-5 flex items-center justify-between">
          <p className="text-xs font-bold text-[#867b73]">
            {filteredPlaces.length} nearby places
          </p>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#948980]">
            <Sparkles size={13} className="text-[#d3a739]" />
            Based on your location
          </span>
        </div>

        {/* API results */}
        <div className="mt-5 grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
          {loading ? (
            <p className="col-span-full py-10 text-center text-sm text-[#777]">
              Finding places near {planner.location}...
            </p>
          ) : error ? (
            <p className="col-span-full py-10 text-center text-sm text-red-500">
              {error}
            </p>
          ) : filteredPlaces.length > 0 ? (
            filteredPlaces.map((place, index) => (
              <div
                key={place.id}
                className="min-w-0 animate-slide-up"
                style={{
                  animationDelay: `${index * 45}ms`,
                }}
              >
                <PlanCard
                  plan={{ ...place, planner: { ...planner, selectedVibes } }}
                  isSaved={savedPlanIds.includes(place.id)}
                  onSave={onToggleSaved}
                  detailsState={{ plan: place, planner: { ...planner, selectedVibes } }}
                />
              </div>
            ))
          ) : (
            <p className="col-span-full py-10 text-center text-sm text-[#777]">
              No places match these preferences. Try different vibes, a larger travel radius, or another budget.
            </p>
          )}
        </div>
        {!loading && !error && combinations.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl font-extrabold">Combine nearby stops</h2>
            <p className="mt-2 text-sm text-[#777]">
              Suggested pairs, not timed routes. Check each stop’s hours and travel before visiting.
            </p>
            <div className="mt-5 grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-2">
              {combinations.map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  isSaved={savedPlanIds.includes(plan.id)}
                  onSave={onToggleSaved}
                  detailsState={{ plan, planner: plan.planner }}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
