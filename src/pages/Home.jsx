import {
  ArrowDown,
  ArrowRight,
  Camera,
  Heart,
  MapPin,
  MoveUpRight,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useLayoutEffect, useRef, useState, useEffect } from "react";
import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Button from "../components/Button";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import PlanCard from "../components/PlanCard";
import PlanOutingModal from "../components/PlanOutingModal";
import PlannerCard from "../components/PlannerCard";
import { plans } from "../data/mockData";
import HowPlanzyWork from "../components/HowPlanzyWork";
import CityGallery from "../components/CityGallery";

const photo = (id, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

gsap.registerPlugin(MotionPathPlugin, ScrollTrigger);

const CARD_EXIT_DURATION = 0.1;
const CARD_EXIT_STAGGER = 0.015;
const CARD_EXIT_EASE = "power2.in";
const CARD_ENTER_DURATION = 0.1;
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

function HeroCollage() {
  const [imageSets, setImageSets] = useState([]);
  const [loadOtherSets, setLoadOtherSets] = useState(false);
  const collageRef = useRef(null);
  const imageLoadedRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchImages = async (setIndex) => {
      try {
        const response = await fetch(
          "https://planzy.my-planzy.workers.dev/api/banner-images",
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`Banner image request failed (${response.status})`);
        }
        const data = await response.json();
        if (!Array.isArray(data) || data.length === 0) {
          throw new Error("Banner image response is empty or invalid");
        }
        const validImages = data
          .filter((item) => typeof item.image === "string" && item.image)
          .map((item) => {
            if (!item.image.startsWith("https://images.unsplash.com/")) {
              return item;
            }
            const imageUrl = new URL(item.image);
            imageUrl.searchParams.set("w", "240");
            imageUrl.searchParams.set("q", "75");
            return { ...item, image: imageUrl.toString() };
          });
        if (!validImages.length) {
          throw new Error("Banner image response has no valid images");
        }
        const images = CARD_PLACEMENTS.map(
          (_, index) => validImages[index % validImages.length],
        );
        if (!controller.signal.aborted) {
          setImageSets((previous) => {
            if (!previous.length) return CARD_SETS.map(() => images);
            return previous.map((set, index) =>
              index === setIndex && index !== 0 ? images : set,
            );
          });
        }
      } catch (error) {
        if (!controller.signal.aborted)
          console.error("Banner images failed", error);
      }
    };
    CARD_SETS.forEach((_, index) => fetchImages(index));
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
        let entranceActive = false;
        let entranceFinished = false;
        let cycleStarted = false;
        let settledCount = 0;
        const settledCards = new WeakSet();
        const entranceTweens = new Map();
        const startedCards = new WeakSet();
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
        const timeline = gsap.timeline({ repeat: -1, paused: true });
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
              if (index === 0 && entranceActive) {
                entranceActive = false;
                entranceTweens.forEach((tween) => tween.kill());
                gsap.set(current, { x: 0, y: 0 });
              }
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

        const sectionBounds = collageRef.current.getBoundingClientRect();
        const dotBounds = collageRef.current
          .querySelector("[data-collage-dot]")
          .getBoundingClientRect();
        const origin = {
          x: dotBounds.left - sectionBounds.left,
          y: dotBounds.top - sectionBounds.top,
        };
        const offset = (card) => {
          const { x, y } = placement(card);
          return {
            x: origin.x - (x / 100) * sectionBounds.width,
            y: origin.y - (y / 100) * sectionBounds.height,
          };
        };
        const radialOrder = [...sets[0]].sort((a, b) => {
          const angle = (card) => {
            const { x, y } = offset(card);
            return Math.atan2(-y, -x);
          };
          return angle(a) - angle(b);
        });
        gsap.set(sets[0], { opacity: 0, scale: 0 });
        const startCycle = (timedOut = false) => {
          if (
            cycleStarted ||
            !entranceFinished ||
            (!timedOut && settledCount < sets[0].length)
          ) {
            return;
          }
          cycleStarted = true;
          setLoadOtherSets(true);
          timeline.play();
        };
        const animateImage = (image) => {
          const card = image.parentElement;
          if (!entranceActive || card.dataset.set !== "0") {
            return;
          }
          if (!settledCards.has(card)) {
            settledCards.add(card);
            settledCount += 1;
          }
          startCycle();
          if (!image.naturalWidth || startedCards.has(card)) return;
          startedCards.add(card);
          const { x, y } = offset(card);
          context.add(() => {
            const tween = gsap.fromTo(
              card,
              { x, y, opacity: 0, scale: 0 },
              {
                motionPath: {
                  path: [
                    { x, y },
                    { x: x * 0.5 - y * 0.2, y: y * 0.5 + x * 0.2 },
                    { x: 0, y: 0 },
                  ],
                  curviness: 1.3,
                },
                opacity: placement(card).opacity,
                scale: placement(card).scale,
                duration: 1,
                delay: radialOrder.indexOf(card) * 0.008,
                ease: "power2.out",
              },
            );
            entranceTweens.set(card, tween);
          });
        };
        imageLoadedRef.current = animateImage;
        const entrance = gsap.timeline({
          scrollTrigger: {
            trigger: collageRef.current,
            start: "top 90%",
            once: true,
          },
          onStart: () => {
            entranceActive = true;
            context.add(() => gsap.delayedCall(15, () => startCycle(true)));
            sets[0].forEach((card) => {
              const image = card.firstElementChild;
              if (image.complete) animateImage(image);
            });
          },
          onComplete: () => {
            floatCards(sets[0]);
            entranceFinished = true;
            startCycle();
          },
        });
        entrance.to({}, { duration: 1.3 });
        return () => {
          imageLoadedRef.current = null;
          gsap.killTweensOf(sets.flat().map((card) => card.firstElementChild));
        };
      });
      return () => media.revert();
    }, collageRef);

    return () => context.revert();
  }, [imageSets.length]);

  return (
    <div
      ref={collageRef}
      className="relative h-screen w-full overflow-x-hidden"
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
                  key={index}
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
                    key={item.image}
                    src={
                      setIndex === 0 || loadOtherSets ? item.image : undefined
                    }
                    alt=""
                    onLoad={(event) => {
                      const image = event.currentTarget;
                      image.style.visibility = "visible";
                      imageLoadedRef.current?.(image);
                    }}
                    onError={(event) => {
                      console.error("Banner image failed to load:", item.image);
                      imageLoadedRef.current?.(event.currentTarget);
                    }}
                    className="size-full object-cover"
                    style={{
                      visibility: "hidden",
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
          Your next great outing starts here
          <span className="relative">
            .
            <span
              data-collage-dot
              aria-hidden="true"
              className="absolute bottom-[0.2em] left-1/2"
            />
          </span>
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

function MoodCard({ card }) {
  return (
    <div
      className={`flex h-full w-full flex-col justify-end rounded-xl border border-black/10 p-4 ${card.dark ? "bg-[#292622] text-white" : `${card.bgColor} text-[#292622]`}`}
    >
      <div className="flex items-end justify-between gap-2">
        <div>
          <h3 className="text-md font-bold">{card.title}</h3>
          <p
            className={`mt-1 text-[16px] ${card.dark ? "text-white/75" : "text-[#55504b]"}`}
          >
            {card.description}
          </p>
        </div>
        <span className={card.dark ? "text-[#ffff]" : "text-[#292622]"}>
          <MoveUpRight size={18} />
        </span>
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

  const moodCards = [
    {
      id: 1,
      title: "Aesthetic Days",
      description: "Design spaces, pour-overs & galleries",
      bgColor: "bg-[#ebe6fa]",
    },
    {
      id: 2,
      title: "Foodie Adventures",
      description: "Tasting rooms & neighborhood kitchens",
      bgColor: "bg-[#e9d9cf]",
    },
    {
      id: 3,
      title: "Date Nights",
      description: "Candlelit tables & lively rooftops",
      bgColor: "bg-[#e9d9cf]",
      dark: true,
    },
    {
      id: 4,
      title: "Chill Evenings",
      description: "Breezy sea-faces & unhurried lounges",
      bgColor: "bg-[#f8f7f3]",
    },
    {
      id: 5,
      title: "Fun with Friends",
      description: "Gigs, arcade bars & late desserts",
      bgColor: "bg-[#f0ede7]",
    },
  ];

  return (
    <>
      <Navbar />
      <main ref={homeRef}>
        <section className="relative w-full min-h-screen">
          <div data-hero-visual>
            <HeroCollage />
            <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-14 gradient-bg">
              <PlannerCard />
            </div>
          </div>
        </section>

        <section
          id="examples"
          className=" bg-[#f7efe7] px-5 py-16 sm:px-8 sm:py-24"
        >
          <div data-home-reveal className="mx-auto max-w-7xl h-full">
            {/* Section Heading */}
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

            {/* Five Mood Cards */}

            {/* Five Mood Cards */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:items-start">
              {/* LEFT COLUMN */}
              <div className="h-[414px]">
                <MoodCard card={moodCards[0]} />
              </div>

              {/* MIDDLE COLUMN */}
              <div className="flex flex-col gap-5 md:pt-8">
                <div className="h-[272px]">
                  <MoodCard card={moodCards[1]} />
                </div>

                <div className="h-[258px]">
                  <MoodCard card={moodCards[3]} />
                </div>
              </div>

              {/* RIGHT COLUMN */}
              <div className="flex flex-col gap-5">
                <div className="h-[330px]">
                  <MoodCard card={moodCards[2]} />
                </div>

                <div className="h-[180px]">
                  <MoodCard card={moodCards[4]} />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works">
          <HowPlanzyWork />
        </section>

        <CityGallery />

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
