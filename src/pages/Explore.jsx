import { useState } from "react";
import {
  Clock3,
  Download,
  MapPin,
  Sparkles,
  UserRound,
  UsersRound,
} from "lucide-react";
import { jsPDF } from "jspdf";
import { useSearchParams } from "react-router-dom";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { exploreGroups, exploreItineraries } from "../data/exploreItineraries";

const groupIcons = {
  solo: UserRound,
  duo: UsersRound,
  group: UsersRound,
};

function downloadItineraryPdf(itinerary, group) {
  const document = new jsPDF();
  const left = 18;
  const width = 174;
  let y = 22;

  document.setFont("helvetica", "bold");
  document.setFontSize(22);
  const titleLines = document.splitTextToSize(itinerary.title, width);
  document.text(titleLines, left, y);
  y += titleLines.length * 9 + 3;

  document.setFont("helvetica", "normal");
  document.setFontSize(11);
  document.setTextColor(105, 94, 86);
  document.text(`${group.label} itinerary  |  ${itinerary.area}`, left, y);
  y += 8;
  document.text(
    `Suggested duration: ${itinerary.duration}  |  Estimated budget: ${itinerary.pdfBudget}`,
    left,
    y,
  );
  y += 13;

  document.setDrawColor(225, 216, 207);
  document.line(left, y - 5, 192, y - 5);

  itinerary.stops.forEach((stop, index) => {
    const detailLines = document.splitTextToSize(stop.detail, width - 8);
    const blockHeight = 16 + detailLines.length * 5;
    if (y + blockHeight > 275) {
      document.addPage();
      y = 22;
    }

    document.setFont("helvetica", "bold");
    document.setFontSize(13);
    document.setTextColor(41, 37, 34);
    document.text(`${index + 1}. ${stop.name}`, left, y);
    y += 6;

    document.setFont("helvetica", "normal");
    document.setFontSize(10);
    document.setTextColor(255, 117, 101);
    document.text(stop.time, left, y);
    y += 5;
    document.setTextColor(105, 94, 86);
    document.text(detailLines, left, y);
    y += detailLines.length * 5 + 9;
  });

  document.setFontSize(9);
  document.setTextColor(125, 115, 107);
  document.text(
    "Check local opening hours and transit before you head out.",
    left,
    Math.min(y, 285),
  );

  const fileName = itinerary.id.replace(/[^a-z0-9-]/gi, "-");
  document.save(`${fileName}-itinerary.pdf`);
}

function ItineraryCard({ itinerary, group }) {
  return (
    <article className="overflow-hidden rounded-[28px] border border-[#eee5dc] bg-white shadow-[0_16px_50px_rgba(74,54,39,0.08)]">
      <div className="relative h-52 overflow-hidden">
        <img
          src={itinerary.image}
          alt={itinerary.imageAlt}
          loading="lazy"
          className="size-full object-cover transition-transform duration-700 hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <span className="absolute left-5 top-5 rounded-full bg-[#fffaf6]/95 px-4 py-2 text-xs font-bold text-[#514943]">
          {itinerary.highlight}
        </span>
        <p className="absolute bottom-4 left-5 flex items-center gap-2 text-sm font-semibold text-white">
          <MapPin size={16} />
          {itinerary.area}
        </p>
      </div>

      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-2xl font-extrabold text-[#292522]">
              {itinerary.title}
            </h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#746a63]">
              {itinerary.description}
            </p>
          </div>
          <span className="rounded-full bg-[#f7efe7] px-3 py-2 text-xs font-bold text-[#6d5f55]">
            {group.label}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-[#71655c]">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#faf6f1] px-3 py-2">
            <Clock3 size={15} /> {itinerary.duration}
          </span>
          <span className="rounded-full bg-[#faf6f1] px-3 py-2">
            Est. {itinerary.budget} / person
          </span>
        </div>

        <ol className="mt-7 space-y-0">
          {itinerary.stops.map((stop, index) => (
            <li
              key={stop.name}
              className="relative flex gap-4 pb-6 last:pb-0"
            >
              {index < itinerary.stops.length - 1 && (
                <span className="absolute left-[17px] top-9 h-[calc(100%-1.25rem)] w-px bg-[#eaded2]" />
              )}
              <span className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full bg-[#fff0e9] text-xs font-extrabold text-[#c45f51]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#c46e60]">
                  {stop.time}
                </p>
                <h4 className="mt-1 text-base font-bold text-[#292522]">
                  {stop.name}
                </h4>
                <p className="mt-1 text-sm leading-relaxed text-[#746a63]">
                  {stop.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <Link
          to={`/plans/${encodeURIComponent(itinerary.id)}`}
          state={{ plan: itinerary, explore: true }}
          className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#292522] px-5 text-sm font-bold text-white transition hover:bg-[#ff7f6e] hover:text-[#292522]"
        >
          View complete route <Sparkles size={17} />
        </Link>
        <button
          type="button"
          onClick={() => downloadItineraryPdf(itinerary, group)}
          className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#292522] px-5 text-sm font-bold text-[#292522]"
        >
          <Download size={17} /> Save itinerary as PDF
        </button>
      </div>
    </article>
  );
}

export default function Explore() {
  const [activeGroup, setActiveGroup] = useState("solo");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchParams] = useSearchParams();
  const idea = searchParams.get("idea")?.trim();
  const group = exploreGroups.find((item) => item.id === activeGroup);
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const itineraries = exploreItineraries.filter(
    (itinerary) =>
      itinerary.group === activeGroup &&
      (!normalizedSearch ||
        [itinerary.title, itinerary.area, itinerary.description, ...itinerary.stops.map((stop) => stop.name)]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch)),
  );

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#fffaf6]">
        <section className="px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-14">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[36px] bg-[#292522] px-6 py-12 text-white sm:px-12 sm:py-16">
            <div className="absolute -right-20 -top-24 size-80 rounded-full bg-[#ff7f6e]/20 blur-3xl" />
            <div className="absolute -bottom-36 left-1/3 size-96 rounded-full bg-[#b8a4ff]/20 blur-3xl" />
            <div className="relative max-w-3xl">
              <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-[#ff9a8d]">
                <Sparkles size={15} /> Explore Mumbai
              </p>
              <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-6xl">
                Famous places.
                <br />
                Your kind of day.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
                Pick your crew and find a ready-to-go route through Mumbai’s
                landmarks, waterfronts, food streets and neighbourhoods.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-24">
          {idea && (
            <div className="mb-8 rounded-2xl border border-[#f1d8ce] bg-white p-5 text-sm text-[#665b54]">
              <span className="font-bold text-[#c45f51]">Your idea:</span>{" "}
              {idea}
              <p className="mt-1 text-xs text-[#8a7e75]">
                This prompt is ready for the AI planner integration. Browse
                curated routes in the meantime.
              </p>
            </div>
          )}

          <label className="mb-6 block">
            <span className="mb-2 block text-xs font-extrabold uppercase tracking-[0.14em] text-[#756b63]">
              Search curated routes
            </span>
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search area, route or stop"
              className="h-12 w-full rounded-2xl border border-[#eee5dc] bg-white px-4 text-sm outline-none focus:border-[#ff7f6e]"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-3">
            {exploreGroups.map((option) => {
              const GroupIcon = groupIcons[option.id];
              const isActive = activeGroup === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveGroup(option.id)}
                  className={`rounded-3xl border p-5 text-left transition ${
                    isActive
                      ? "border-[#ff7f6e] bg-[#fff0e9] shadow-[0_12px_30px_rgba(255,127,110,0.12)]"
                      : "border-[#eee5dc] bg-white hover:border-[#ffb5a9]"
                  }`}
                >
                  <span
                    className={`grid size-11 place-items-center rounded-full ${
                      isActive
                        ? "bg-[#ff7f6e] text-white"
                        : "bg-[#f7efe7] text-[#75685e]"
                    }`}
                  >
                    <GroupIcon size={20} />
                  </span>
                  <span className="mt-4 block text-lg font-extrabold text-[#292522]">
                    {option.label}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-[#756b63]">
                    {option.descriptor}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mb-7 mt-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#ff7f6e]">
                Curated for {group.label.toLowerCase()}
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-[#292522] sm:text-4xl">
                Pick your next route
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#756b63]">
              Budgets are estimates per person. Check venue hours and local
              transit before heading out.
            </p>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            {itineraries.map((itinerary) => (
              <ItineraryCard
                key={itinerary.id}
                itinerary={itinerary}
                group={group}
              />
            ))}
          </div>
          {itineraries.length === 0 && (
            <p className="mt-8 rounded-2xl bg-white p-5 text-sm text-[#756b63]">
              No curated routes match this search.
            </p>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
