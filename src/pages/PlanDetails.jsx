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
import { useState } from "react";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import PlaceCard from "../components/PlaceCard";
import Timeline from "../components/Timeline";
import { findPlan } from "../data/mockData";
import fallbackImage from "../assets/hero.png";

export default function PlanDetails({ savedPlanIds, savedLivePlans, onToggleSaved }) {
  const { id } = useParams();
  const { state } = useLocation();
  const resultPlan = state?.plan?.id === id ? state.plan : savedLivePlans.find((plan) => plan.id === id);
  const originalPlan = resultPlan || findPlan(id);
  const [userLocation, setUserLocation] = useState("");
  const [showLocationInput, setShowLocationInput] = useState(false);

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
          <img
            src={originalPlan.image || fallbackImage}
            alt={originalPlan.image ? originalPlan.title : "Illustrative outing"}
            className="absolute inset-0 size-full object-cover"
          />

          <div className="absolute inset-0 bg-linear-to-r from-[#211b18]/80 via-[#211b18]/55 to-transparent" />

          <div className="relative max-w-3xl px-6 py-12 text-white sm:px-10 sm:py-16">
            <span className="rounded-full bg-white/20 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider backdrop-blur">
              {originalPlan.vibe.join(" . ")}
            </span>

            <h1 className="mt-5 text-3xl font-extrabold leading-tight sm:text-5xl">
              {originalPlan.title} {originalPlan.emoji}
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">
              {originalPlan.description}
            </p>
            {!originalPlan.image && <p className="mt-2 text-xs text-white/80">Illustrative image</p>}

            <div className="mt-7 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-3 py-3 text-[11px] font-bold backdrop-blur">
                <span className="text-[#ffd88a]">
                  <Clock3 size={15} />
                </span>
                {originalPlan.duration}
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-3 py-3 text-[11px] font-bold backdrop-blur">
                <span className="text-[#ffd88a]">
                  <CarFront size={15} />
                </span>
                {originalPlan.travelTime}
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-3 py-3 text-[11px] font-bold backdrop-blur">
                <span className="text-[#ffd88a]">
                  <Sparkles size={15} />
                </span>
                {resultPlan && "Est. "}{originalPlan.price} Budget
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-white/15 px-3 py-3 text-[11px] font-bold backdrop-blur">
                <span className="text-[#ffd88a]">
                  <MapPin size={15} />
                </span>
                {originalPlan.stops} stops
              </div>
            </div>

            <Button
              variant="secondary"
              onClick={() => onToggleSaved(resultPlan ? { ...originalPlan, planner } : originalPlan)}
              className="mt-5 flex items-center gap-2"
            >
              <Heart size={15} fill={isSaved ? "red" : "none"} />
              {isSaved ? "Saved" : "Save Plan"}
            </Button>

            {!resultPlan && <div className="mt-6 rounded-2xl bg-white/15 backdrop-blur p-4">
              {!showLocationInput ? (
                <button
                  onClick={() => setShowLocationInput(true)}
                  className="w-full flex items-center gap-2 text-white font-semibold hover:bg-white/10 p-2 rounded-lg transition"
                >
                  <MapPin size={16} />
                  {userLocation ? `Your location: ${userLocation}` : "Tell us your location for real prices"}
                </button>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={userLocation}
                    onChange={(e) => setUserLocation(e.target.value)}
                    placeholder="e.g., Bandra, Mumbai"
                    className="flex-1 px-3 py-2 rounded-lg bg-white/90 text-sm font-medium outline-none"
                    autoFocus
                  />
                  <button
                    onClick={() => setShowLocationInput(false)}
                    className="px-3 py-2 bg-white text-[#ff7f6e] font-bold rounded-lg text-sm"
                  >
                    Set
                  </button>
                </div>
              )}
            </div>}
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
            <p className="mt-4 text-sm text-[#777]">
              Estimated budget: {originalPlan.budget}
            </p>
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
                className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-[#eee8ff] px-4 text-xs font-extrabold text-[#5f4a9f] transition hover:bg-[#e4dbff]"
              >
                <Sparkles size={14} /> Change a stop
              </button>
            </div>

            <Timeline places={originalPlan.places || []} />
          </section>

          <section>
            <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#ff7f6e]">
              Good places, good pacing
            </p>

            <h2 className="mt-2 text-2xl font-extrabold">
              Places you'll visit
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {(originalPlan.places || []).map((place) => (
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
    </>
  );
}
