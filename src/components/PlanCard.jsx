import { ArrowRight, Clock3, CarFront, Heart, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import fallbackImage from "../assets/hero.png";

export default function PlanCard({
  plan,
  isSaved = false,
  onSave = () => {},
  detailsState,
}) {
  return (
    <article className="overflow-hidden rounded-[28px] bg-white shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative">
        {plan.image ? (
          <img
            src={plan.image}
            alt={plan.title}
            className="h-52 w-full object-cover"
          />
        ) : (
          <div className="grid h-52 place-items-center bg-[#f3ede7] text-sm font-bold text-[#81766f]">
            {plan.source === "live" ? "Venue photo unavailable" : (
              <img
                src={fallbackImage}
                alt="Illustrative outing"
                className="h-52 w-full object-cover"
              />
            )}
          </div>
        )}

        <span className="absolute bottom-4 left-4 rounded-full bg-[#ffe2d8] px-3 py-1 text-xs font-bold text-[#95493d]">
          {plan.vibe.join(" . ")}
        </span>
        {!plan.image && plan.source !== "live" && (
          <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#514943]">
            Illustrative image
          </span>
        )}
      </div>

      <div className="p-5">
        <h2 className="text-xl font-extrabold text-[#292522]">{plan.title}</h2>

        <p className="mt-2 text-sm text-[#777]">{plan.description}</p>

        <div className="grid grid-cols-2 gap-4 border-t border-[#f1ebe5] py-4 text-xs text-[#777]">
          <span className="flex items-center gap-2">
            <Clock3 size={16} /> {plan.duration}
          </span>
          <span className="flex items-center gap-2">
            <CarFront size={16} /> {plan.travelTime}
          </span>
          <span className="flex items-center gap-2 font-semibold text-[#ff7f6e]">
            {plan.source === "live" ? (
              plan.livePriceUrl ? (
                <a href={plan.livePriceUrl} target="_blank" rel="noreferrer">
                  Check live price
                </a>
              ) : "Live price unavailable"
            ) : plan.price || plan.budget}
          </span>
          <span className="flex items-center gap-2">
            <MapPin size={16} /> {plan.stops} stops
          </span>
          {plan.openingHours && (
            <span className="col-span-2 text-xs text-[#777]">
              Opening hours: {plan.openingHours}
            </span>
          )}
          {plan.sourceInfo && (
            <span className="col-span-2 text-xs text-[#777]">
              Source: {plan.sourceInfo.source} · {plan.sourceInfo.verificationStatus === "osm_place_record"
                ? "OSM place record"
                : "Geoapify place record"}
            </span>
          )}
          {plan.address && (
            <span className="col-span-2 text-xs text-[#777]">
              Address: {plan.address}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Link
            to={`/plans/${encodeURIComponent(plan.id)}`}
            state={detailsState}
            className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#292522] text-sm font-bold text-white"
          >
            View outing <ArrowRight size={16} />
          </Link>

          <button
            type="button"
            aria-label={isSaved ? "Remove saved outing" : "Save outing"}
            aria-pressed={isSaved}
            className="grid size-11 place-items-center rounded-full bg-[#f7f2ed]"
            onClick={() => onSave(plan)}
          >
            <Heart size={18} fill={isSaved ? "red" : "none"} />
          </button>
        </div>
      </div>
    </article>
  );
}
