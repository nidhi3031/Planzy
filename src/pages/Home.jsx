import {
  ArrowDown,
  ArrowRight,
  Camera,
  Heart,
  MapPin,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useLayoutEffect, useRef, useState, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Button from "../components/Button";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import PlanCard from "../components/PlanCard";
import PlanOutingModal from "../components/PlanOutingModal";
import PlannerCard from "../components/PlannerCard";
import { plans } from "../data/mockData";

const photo = (id, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

gsap.registerPlugin(ScrollTrigger);

const CARD_EXIT_DURATION = 0.4;
const CARD_EXIT_STAGGER = 0.015;
const CARD_EXIT_EASE = "power2.in";
const CARD_ENTER_DURATION = 0.6;
const CARD_ENTER_STAGGER = 0.02;
const CARD_ENTER_EASE = "power3.out";
const CARD_OVERLAP = 0.2;
const CARD_HOLD_DURATION = 6;
const CARD_FLOAT_MIN_DURATION = 3;
const CARD_FLOAT_DURATION_STEP = 0.5;
const CARD_FLOAT_DELAY_STEP = 0.18;
const CARD_FLOAT_EASE = "sine.inOut";

// Each tuple is a hand-placed x, y, rotation, scale, opacity, blur and size.
const CARD_PLACEMENTS = [
  [-2, 3, -18, 1, 1, 0, 100],
  [10, 5, 12, 1, 1, 0, 85],
  [21, 2, -9, 1, 1, 0, 96],
  [32, 7, 17, 1, 1, 0, 80],
  [43, 2, -21, 1, 1, 0, 91],
  [56, 6, 8, 1, 1, 0, 87],
  [68, 1, -12, 1, 1, 0, 104],
  [79, 7, 22, 1, 1, 0, 78],
  [91, 3, -15, 1, 1, 0, 95],
  [102, 9, 14, 1, 1, 0, 105],
  [5, 20, 19, 1, 1, 0, 90],
  [17, 21, -17, 1, 1, 0, 82],
  [83, 20, 13, 1, 1, 0, 92],
  [97, 23, -22, 1, 1, 0, 102],
  [-1, 38, 9, 1, 1, 0, 104],
  [10, 47, -13, 1, 1, 0, 88],
  [0, 62, 20, 1, 1, 0, 97],
  [11, 72, -8, 1, 1, 0, 81],
  [100, 39, -19, 1, 1, 0, 100],
  [90, 48, 15, 1, 1, 0, 86],
  [101, 63, -11, 1, 1, 0, 110],
  [89, 72, 18, 1, 1, 0, 85],
  [2, 91, -16, 1, 1, 0, 98],
  [98, 91, 21, 1, 1, 0, 96],
  [26, 19, 10, 0.76, 0.35, 1, 70],
  [38, 18, -15, 0.8, 0.4, 2, 72],
  [51, 20, 20, 0.75, 0.3, 1, 66],
  [64, 18, -8, 0.82, 0.45, 2, 74],
  [75, 21, 16, 0.78, 0.35, 1, 68],
  [19, 34, -20, 0.8, 0.4, 2, 72],
  [20, 59, 11, 0.74, 0.3, 1, 64],
  [80, 34, -14, 0.78, 0.35, 2, 70],
  [80, 59, 23, 0.8, 0.4, 1, 72],
  [24, 80, -12, 0.76, 0.3, 2, 67],
  [36, 83, 17, 0.8, 0.4, 1, 72],
  [49, 80, -18, 0.75, 0.35, 2, 64],
  [62, 83, 9, 0.8, 0.45, 1, 70],
  [75, 80, -22, 0.78, 0.35, 2, 68],
  [14, 97, 12, 0.8, 0.4, 1, 76],
  [86, 97, -10, 0.76, 0.3, 2, 65],
].map(([x, y, rotate, scale, opacity, blur, size]) => ({
  x,
  y,
  rotate,
  scale,
  opacity,
  blur,
  size,
}));

const CARD_SETS = [
  CARD_PLACEMENTS,
  CARD_PLACEMENTS.map((card) => ({
    ...card,
    x: 100 - card.x,
    rotate: -card.rotate,
  })),
  CARD_PLACEMENTS.map((card) => ({
    ...card,
    y: 100 - card.y,
    rotate: -card.rotate,
  })),
  CARD_PLACEMENTS.map((card) => ({
    ...card,
    x: 100 - card.x,
    y: 100 - card.y,
  })),
];

const preloadImage = (item) =>
  new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(item);
    image.onerror = () => {
      console.error("Banner image failed to load:", item.image);
      resolve(null);
    };
    image.src = item.image;
  });

function HeroCollage() {
  const [imageSets, setImageSets] = useState([]);
  const collageRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchImages = async () => {
      try {
        const responses = await Promise.all(
          CARD_SETS.map(() =>
            fetch("https://planzy.my-planzy.workers.dev/api/banner-images", {
              signal: controller.signal,
            }),
          ),
        );
        const sets = await Promise.all(
          responses.map(async (response) => {
            if (!response.ok) {
              throw new Error(
                `Banner image request failed (${response.status})`,
              );
            }
            const data = await response.json();
            if (!Array.isArray(data) || data.length === 0) {
              throw new Error("Banner image response is empty or invalid");
            }
            const validImages = data.filter(
              (item) => typeof item.image === "string" && item.image,
            );
            const loaded = (
              await Promise.all(validImages.map(preloadImage))
            ).filter(Boolean);
            if (!loaded.length) {
              throw new Error("No banner images could be loaded");
            }
            return CARD_PLACEMENTS.map(
              (_, index) => loaded[index % loaded.length],
            );
          }),
        );
        if (!controller.signal.aborted) {
          setImageSets(sets);
        }
      } catch (error) {
        if (!controller.signal.aborted)
          console.error("Banner images failed", error);
      }
    };
    fetchImages();
    return () => controller.abort();
  }, []);

  useLayoutEffect(() => {
    if (!imageSets.length) return;

    const context = gsap.context(() => {
      const sets = CARD_SETS.map((_, setIndex) =>
        gsap.utils.toArray(`[data-card-set="${setIndex}"] [data-card]`),
      );
      const ordered = (cards) =>
        cards.map((_, index) => cards[(index * 17) % cards.length]);
      const placement = (card) =>
        CARD_SETS[Number(card.dataset.set)][Number(card.dataset.card)];
      const media = gsap.matchMedia();

      gsap.set(sets.flat(), { xPercent: -50, yPercent: -50, opacity: 0 });
      gsap.set(sets[0], {
        opacity: (_, card) => placement(card).opacity,
        scale: (_, card) => placement(card).scale,
      });

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const floatCards = (cards) => {
          cards.forEach((card) => {
            const index = Number(card.dataset.card);
            const image = card.firstElementChild;
            gsap.set(image, { x: 0, y: 0, rotation: placement(card).rotate });
            gsap.to(image, {
              x: (index % 2 ? 1 : -1) * (6 + (index % 5) * 2),
              y: (index % 3 ? 1 : -1) * (6 + ((index + 2) % 5) * 2),
              rotation: placement(card).rotate + (index % 2 ? 3 : -3),
              duration:
                CARD_FLOAT_MIN_DURATION +
                (index % 7) * CARD_FLOAT_DURATION_STEP,
              delay: (index % 8) * CARD_FLOAT_DELAY_STEP,
              repeat: -1,
              yoyo: true,
              ease: CARD_FLOAT_EASE,
            });
          });
        };
        floatCards(sets[0]);
        const timeline = gsap.timeline({ repeat: -1 });
        CARD_SETS.forEach((_, index) => {
          const current = sets[index];
          const next = sets[(index + 1) % sets.length];
          const exitStart = CARD_HOLD_DURATION * (index + 1);
          const enterStart =
            exitStart +
            CARD_EXIT_DURATION +
            (current.length - 1) * CARD_EXIT_STAGGER -
            CARD_OVERLAP;

          timeline.call(
            () => {
              gsap.killTweensOf(current.map((card) => card.firstElementChild));
            },
            [],
            exitStart,
          );
          timeline.to(
            ordered(current),
            {
              opacity: 0,
              scale: (_, card) => placement(card).scale * 0.9,
              duration: CARD_EXIT_DURATION,
              stagger: CARD_EXIT_STAGGER,
              ease: CARD_EXIT_EASE,
            },
            exitStart,
          );
          timeline.set(
            next,
            {
              opacity: 0,
              scale: (_, card) => placement(card).scale * 0.85,
            },
            enterStart,
          );
          timeline.call(
            () => {
              gsap.killTweensOf(next.map((card) => card.firstElementChild));
              // Delayed callbacks must register their new tweens with the context.
              context.add(() => floatCards(next));
            },
            [],
            enterStart,
          );
          timeline.to(
            ordered(next),
            {
              opacity: (_, card) => placement(card).opacity,
              scale: (_, card) => placement(card).scale,
              duration: CARD_ENTER_DURATION,
              stagger: CARD_ENTER_STAGGER,
              ease: CARD_ENTER_EASE,
            },
            enterStart,
          );
        });
        return () =>
          gsap.killTweensOf(sets.flat().map((card) => card.firstElementChild));
      });
      return () => media.revert();
    }, collageRef);

    return () => context.revert();
  }, [imageSets]);

  return (
    <div
      ref={collageRef}
      className="relative h-screen w-full overflow-hidden bg-white"
    >
      {/* Background images container */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        aria-hidden="true"
      >
        {imageSets.map((images, setIndex) => (
          <div key={setIndex} data-card-set={setIndex}>
            {images.map((item, index) => {
              const card = CARD_SETS[setIndex][index];
              return (
                <div
                  key={`${item.id}-${index}`}
                  data-card={index}
                  data-set={setIndex}
                  className="absolute"
                  style={{
                    left: `${card.x}%`,
                    top: `${card.y}%`,
                    width: card.size,
                    height: card.size,
                    opacity: 0,
                    willChange: "transform, opacity",
                  }}
                >
                  <img
                    src={item.image}
                    alt=""
                    className="size-full object-cover"
                    style={{
                      borderRadius: "12px",
                      boxShadow: "0 8px 20px rgba(0, 0, 0, 0.15)",
                      filter: `blur(${card.blur}px)`,
                      transform: `rotate(${card.rotate}deg)`,
                      willChange: "transform, opacity",
                    }}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Center text overlay */}
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none">
        <h1 className="max-w-4xl text-5xl sm:text-7xl font-bold tracking-tight text-center leading-tight">
          Your next great outing starts here.
        </h1>
        <p className="mt-6 max-w-xl text-base sm:text-lg text-center text-gray-600">
          Discover places, find your vibe, and more of every day.
        </p>
        <a
          href="#planner-card"
          className="pointer-events-auto mt-10 inline-flex items-center gap-2 rounded-full bg-[#ff7f6e] px-7 py-4 font-semibold text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#f36e5e] hover:shadow-xl"
        >
          Plan your outing
          <ArrowRight size={18} />
        </a>
      </div>
    </div>
  );
}

export default function Home({ savedPlanIds, onToggleSaved }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const homeRef = useRef(null);

  useLayoutEffect(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const context = gsap.context(() => {
        gsap.from("[data-hero-copy]", {
          opacity: 0,
          y: 22,
          duration: 0.7,
          stagger: 0.1,
          ease: "power2.out",
        });
        gsap.from("[data-hero-visual]", {
          opacity: 0,
          y: 22,
          scale: 0.98,
          duration: 0.9,
          delay: 0.15,
          ease: "power2.out",
        });
        gsap.utils.toArray("[data-home-reveal]").forEach((section) => {
          gsap.from(section, {
            opacity: 0,
            y: 24,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: { trigger: section, start: "top 88%", once: true },
          });
        });
      }, homeRef);
      return () => context.revert();
    });
    return () => motion.revert();
  }, []);

  return (
    <>
      <Navbar />
      <main ref={homeRef}>
        <section className="relative w-full min-h-screen">
          <div data-hero-visual>
            <HeroCollage />
          </div>
        </section>

        <section
          data-home-reveal
          className="mx-auto max-w-7xl scroll-mt-28 px-5 py-8 sm:px-8 sm:py-14"
        >
          <PlannerCard />
        </section>

        <section
          id="examples"
          className="scroll-mt-24 bg-[#f7efe7] px-5 py-16 sm:px-8 sm:py-24"
        >
          <div data-home-reveal className="mx-auto max-w-7xl">
            <div className="mb-9 flex flex-col justify-between gap-4 sm:mb-12 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#ff7f6e]">
                  One starting point, many stories
                </p>
                <h2 className="mt-3 max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">
                  One plan. So many ways to spend the day.
                </h2>
                <p className="mt-3 text-sm text-[#777]">
                  Same starting point. Completely different experiences.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {/* Plan Outing CTA Card */}
              <div
                onClick={() => setIsModalOpen(true)}
                className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#ff7f6e] to-[#ff6a56] shadow-lg cursor-pointer hover:shadow-xl transition transform hover:-translate-y-1"
              >
                <div className="relative h-52 bg-gradient-to-t from-[#ff7f6e]/40 to-transparent flex items-center justify-center">
                  <span className="text-6xl">🗺️</span>
                </div>

                <div className="p-5">
                  <h2 className="text-xl font-extrabold text-white">
                    Plan Your Outing
                  </h2>

                  <p className="mt-2 text-sm text-white/90">
                    Tell us your location and find amazing places nearby,
                    personalized for you.
                  </p>

                  <div className="my-5 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white/20 px-3 py-2 text-xs font-bold text-white">
                      📍 Your Location
                    </span>
                    <span className="rounded-full bg-white/20 px-3 py-2 text-xs font-bold text-white">
                      ✨ Real Prices
                    </span>
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-white/20">
                    <button className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-white text-sm font-bold text-[#ff7f6e]">
                      Get Started <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Sample Plans */}
              {plans.slice(0, 2).map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  isSaved={savedPlanIds.includes(plan.id)}
                  onSave={onToggleSaved}
                />
              ))}
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24"
        >
          <div data-home-reveal className="mx-auto max-w-7xl">
            <div className="mx-auto mb-12 max-w-xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#8f78d4]">
                Easy as one, two, yay
              </p>
              <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                A good day takes three little steps.
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                {
                  number: "01",
                  icon: "📍",
                  title: "Tell us your plan",
                  copy: "Movie, shopping, event or anything else.",
                  color: "bg-[#ffe7df]",
                },
                {
                  number: "02",
                  icon: "✨",
                  title: "Pick your vibe",
                  copy: "Aesthetic, foodie, romantic, budget or adventurous.",
                  color: "bg-[#eee8ff]",
                },
                {
                  number: "03",
                  icon: "🗺️",
                  title: "Get your whole outing",
                  copy: "We'll build multiple ways to spend the rest of your day.",
                  color: "bg-[#fff0ce]",
                },
              ].map((step) => (
                <article
                  key={step.number}
                  className="rounded-[28px] bg-white p-7 shadow-[0_10px_36px_rgba(73,49,34,0.06)] transition hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-4xl font-extrabold text-[#dfd4cc]">
                      {step.number}
                    </span>
                    <span
                      className={`grid size-14 place-items-center rounded-[20px] text-2xl ${step.color}`}
                    >
                      {step.icon}
                    </span>
                  </div>
                  <h3 className="mt-8 text-xl font-extrabold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#777]">
                    {step.copy}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 pb-16 sm:px-8 sm:pb-24">
          <div
            data-home-reveal
            className="relative mx-auto max-w-7xl overflow-hidden rounded-[34px] bg-[#b8a4ff] px-6 py-12 text-center sm:px-12 sm:py-16"
          >
            <span className="absolute -left-9 -top-12 size-44 rounded-full border-[22px] border-white/15" />
            <span className="absolute -bottom-16 -right-7 size-56 rounded-full border-[30px] border-[#ffd88a]/40" />
            <div className="relative">
              <p className="text-xs font-extrabold uppercase tracking-[0.17em] text-[#51457e]">
                Your next good day is right here
              </p>
              <h2 className="mx-auto mt-4 max-w-3xl text-3xl font-extrabold leading-tight text-[#29203f] sm:text-5xl">
                So... what's already on your plan? ✨
              </h2>
              <p className="mt-4 text-sm text-[#554b79] sm:text-base">
                Give us one plan. We'll give you the rest of the day.
              </p>
              <Button
                onClick={() => setIsModalOpen(true)}
                variant="secondary"
                className="mt-7"
              >
                Build My Outing <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <PlanOutingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onPlanSubmit={() => setIsModalOpen(false)}
      />
    </>
  );
}
