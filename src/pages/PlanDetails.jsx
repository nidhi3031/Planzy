import {
  ArrowLeft,
  ArrowUpRight,
  CarFront,
  Clock3,
  Heart,
  MapPin,
  Share2,
  Sparkles,
} from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import PlaceCard from "../components/PlaceCard";
import Timeline from "../components/Timeline";
import ReplaceStopModal from "../components/ReplaceStopModal";
import { findPlan, places } from "../data/mockData";
import { getPlaceDetails } from "../services/placeService";
import fallbackImage from "../assets/hero.png";

export default function PlanDetails({ savedPlanIds, savedLivePlans, onToggleSaved }) {
  const { id } = useParams();
  const { state } = useLocation();
  const statePlan = state?.plan?.id === id ? state.plan : undefined;
  const savedPlan = savedLivePlans.find((plan) => plan.id === id);
  const storedPlan = (() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem("afterplan:last-plan") || "null");
      return stored?.id === id ? stored : undefined;
    } catch {
      return undefined;
    }
  })();
  const isExplorePlan =
    state?.explore ||
    statePlan?.source === "explore" ||
    savedPlan?.source === "explore" ||
    storedPlan?.source === "explore";
  const resultPlan = !isExplorePlan
    ? statePlan || savedPlan || storedPlan
    : undefined;
  const originalPlan = isExplorePlan
    ? statePlan || savedPlan || storedPlan
    : resultPlan || findPlan(id);
  const [editablePlaces, setEditablePlaces] = useState(originalPlan?.places || []);
  const [replaceIndex, setReplaceIndex] = useState(null);
  const [placeDetails, setPlaceDetails] = useState(null);
  useEffect(() => {
    if (statePlan) {
      sessionStorage.setItem(
        "afterplan:last-plan",
        JSON.stringify(state?.explore ? { ...statePlan, source: "explore" } : statePlan),
      );
    }
  }, [statePlan?.id, state?.explore]);
  useEffect(() => {
    setEditablePlaces(originalPlan?.places || []);
  }, [id, originalPlan?.id]);
  useEffect(() => {
    let active = true;
    const placeId = originalPlan?.places?.[0]?.id;
    if (!resultPlan || !placeId || !String(placeId).trim()) {
      setPlaceDetails(null);
      return () => {
        active = false;
      };
    }
    getPlaceDetails(String(placeId))
      .then((details) => {
        if (active) setPlaceDetails(details);
      })
      .catch((detailsError) => {
        console.error("Place details unavailable:", detailsError);
        if (active) setPlaceDetails(null);
      });
    return () => {
      active = false;
    };
  }, [resultPlan?.id, originalPlan?.places?.[0]?.id]);

  if (!originalPlan) {
    return (
      <>
        <Navbar />
        <main className="mx-auto min-h-[65vh] max-w-7xl px-5 py-12 sm:px-8">
          <EmptyState
            title="Outing not available"
            description="Search for a place again to see its details."
            actionLabel="Find places"
          />
        </main>
        <Footer />
      </>
    );
  }

  const isSaved = savedPlanIds.includes(originalPlan.id);
  const planner = state?.planner || resultPlan?.planner;
  const resultsState = planner ? { planner } : undefined;
  const currentPlace = replaceIndex == null ? null : editablePlaces[replaceIndex];
  const alternatives = currentPlace
    ? places.filter((place) => place.id !== currentPlace.id).slice(0, 6)
    : [];
  const replaceStop = (selectedPlace) => {
    if (replaceIndex == null) return;
    setEditablePlaces((current) =>
      current.map((place, index) => index === replaceIndex ? selectedPlace : place),
    );
    setReplaceIndex(null);
  };
  const makeDifferent = () => {
    setEditablePlaces((current) =>
      current.map((place, index) => {
        const options = places.filter(
          (candidate) => candidate.id !== place.id && candidate.category !== place.category,
        );
        return options[(index + 1) % options.length] || place;
      }),
    );
  };
  return (
    <>
      <Navbar />

      <main className="mx-auto max-w-7xl px-5 pb-12 pt-8 sm:px-8 sm:pt-12">
        <Link
          to="/results"
          state={resultsState}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#81756d] hover:text-[#ff7f6e]"
        >
          <ArrowLeft size={15} /> Back to ideas
        </Link>

        <section className="relative mt-6 overflow-hidden rounded-4xl bg-[#e6d6ca]">
          {originalPlan.image ? (
            <img
              src={originalPlan.image}
              alt={originalPlan.title}
              className="absolute inset-0 size-full object-cover"
            />
          ) : resultPlan ? (
            <div className="absolute inset-0 grid place-items-center bg-[#d9d0c8] text-sm font-bold text-[#665d57]">
              Venue photo unavailable
            </div>
          ) : (
            <img
              src={fallbackImage}
              alt="Illustrative outing"
              className="absolute inset-0 size-full object-cover"
            />
          )}

          <div className="absolute inset-0 bg-linear-to-r from-[#211b18]/80 via-[#211b18]/55 to-transparent" />

          <div className="relative max-w-3xl px-6 py-12 text-white sm:px-10 sm:py-16">
            <span className="rounded-full bg-white/20 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider backdrop-blur">
              {(originalPlan.vibe || ["Curated"]).join(" . ")}
            </span>

            <h1 className="mt-5 text-3xl font-extrabold leading-tight sm:text-5xl">
              {originalPlan.title} {originalPlan.emoji}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">
              {originalPlan.description}
            </p>
            {!originalPlan.image && !resultPlan && <p className="mt-2 text-xs text-white/80">Illustrative image</p>}

            <div className="mt-7 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-3 py-3 text-xs font-bold backdrop-blur">
                <span className="text-[#ffd88a]">
                  <Clock3 size={15} />
                </span>
                {originalPlan.duration}
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-3 py-3 text-xs font-bold backdrop-blur">
                <span className="text-[#ffd88a]">
                  <CarFront size={15} />
                </span>
                {originalPlan.travelTime}
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-3 py-3 text-xs font-bold backdrop-blur">
                <span className="text-[#ffd88a]">
                  <Sparkles size={15} />
                </span>
                {resultPlan
                  ? "Live price — check official site"
                  : `${originalPlan.price || originalPlan.budget || "Budget"} Budget`}
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-3 py-3 text-xs font-bold backdrop-blur">
                <span className="text-[#ffd88a]">
                  <MapPin size={15} />
                </span>
                {originalPlan.stops?.length || originalPlan.stops} stops
              </div>
            </div>

            <Button
              variant="secondary"
              onClick={() =>
                onToggleSaved(
                  resultPlan
                    ? { ...originalPlan, planner }
                    : isExplorePlan
                      ? { ...originalPlan, places: editablePlaces, source: "explore" }
                      : { ...originalPlan, places: editablePlaces },
                )
              }
              className="mt-5 flex items-center gap-2"
            >
              <Heart size={15} fill={isSaved ? "red" : "none"} />
              {isSaved ? "Saved" : "Save Plan"}
            </Button>

          </div>
        </section>

        {resultPlan ? (
          <section className="mt-10 rounded-[25px] bg-white p-6 shadow-[0_8px_30px_rgba(73,49,34,0.06)]">
            <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#ff7f6e]">
              Your selected place
            </p>
            <h2 className="mt-2 text-2xl font-extrabold">{originalPlan.title}</h2>
            <p className="mt-2 text-sm text-[#777]">{originalPlan.description}</p>
            {originalPlan.address && (
              <p className="mt-4 flex items-start gap-2 text-sm text-[#777]">
                <MapPin size={16} className="shrink-0" />
                {originalPlan.address}
              </p>
            )}
            {originalPlan.sourceInfo && (
              <p className="mt-4 text-sm text-[#777]">
                Source: {originalPlan.sourceInfo.source} ·{" "}
                {originalPlan.sourceInfo.verificationStatus === "osm_place_record"
                  ? "OSM place record"
                  : "Geoapify place record"}
              </p>
            )}
            {(placeDetails?.openingHours || originalPlan.openingHours) && (
              <p className="mt-4 text-sm text-[#777]">
                Opening hours: {placeDetails?.openingHours || originalPlan.openingHours}
              </p>
            )}
            {placeDetails?.phone && (
              <p className="mt-4 text-sm text-[#777]">Phone: {placeDetails.phone}</p>
            )}
            {(placeDetails?.website || originalPlan.livePriceUrl) && (
              <a
                href={placeDetails?.website || originalPlan.livePriceUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#ff7f6e]"
              >
                Visit official website / booking
              </a>
            )}
            {originalPlan.address && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${originalPlan.title} ${originalPlan.address}`)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#ff7f6e]"
              >
                <MapPin size={15} /> Open in Maps
              </a>
            )}
            <p className="mt-4 text-sm text-[#777]">
              Live price: {originalPlan.livePriceUrl ? "Check official booking website" : "Unavailable"}
            </p>
            {originalPlan.livePriceUrl && (
              <div className="mt-3 flex flex-wrap gap-3">
                {(originalPlan.livePriceUrls || [originalPlan.livePriceUrl]).map((url) => {
                  const provider = url.includes("zomato")
                    ? "Zomato"
                    : url.includes("swiggy")
                      ? "Swiggy"
                      : url.includes("bookmyshow")
                        ? "BookMyShow"
                        : "District";
                  return (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex text-sm font-bold text-[#ff7f6e]"
                    >
                      Check live price on {provider}
                    </a>
                  );
                })}
              </div>
            )}
            {originalPlan.places.length > 1 && (
              <ol className="mt-4 space-y-3">
                {originalPlan.places.map((place, index) => (
                  <li key={place.id} className="text-sm text-[#777]">
                    <strong>{index + 1}. {place.name}</strong>
                    {place.address && ` · ${place.address}`}
                  </li>
                ))}
              </ol>
            )}
          </section>
        ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <section>
            <div className="mb-5 flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#ff7f6e]">
                  The evening, step by step
                </p>

                <h2 className="mt-2 text-2xl font-extrabold">
                  Your little itinerary
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setReplaceIndex(0)}
                className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-[#eee8ff] px-4 text-xs font-extrabold text-[#5f4a9f] transition hover:bg-[#e4dbff]"
              >
                <Sparkles size={14} /> Change a stop
              </button>
            </div>

            <Timeline
              places={editablePlaces}
              onReplaceStop={(index) => setReplaceIndex(index)}
            />
          </section>

          <section>
            <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#ff7f6e]">
              Good places, good pacing
            </p>

            <h2 className="mt-2 text-2xl font-extrabold">
              Places you'll visit
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {editablePlaces.map((place) => (
                <PlaceCard key={place.id} place={place} />
              ))}
            </div>

            <div className="mt-7 rounded-[25px] bg-[#fff0e9] p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#a56358]">
                Want to change something?
              </p>

              <p className="mt-2 text-sm text-[#74635d]">
                Make this outing feel a little more like you.
              </p>

              <button
                type="button"
                onClick={makeDifferent}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-3 text-xs font-extrabold text-[#514943] shadow-sm"
              >
                <Sparkles size={14} className="text-[#ff7f6e]" />
                Make It Different ✨
              </button>
            </div>
          </section>
        </div>
        )}

        <Link
          to="/results"
          state={resultsState}
          className="mt-10 inline-flex items-center gap-2 text-sm font-extrabold text-[#766b63] hover:text-[#ff7f6e]"
        >
          <ArrowLeft size={15} /> Browse more outings
        </Link>
      </main>

      <Footer />
      <ReplaceStopModal
        isOpen={replaceIndex != null}
        currentPlace={currentPlace}
        alternatives={alternatives}
        onClose={() => setReplaceIndex(null)}
        onReplace={replaceStop}
      />
    </>
  );
}
