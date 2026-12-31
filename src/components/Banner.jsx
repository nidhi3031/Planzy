import { ArrowRight } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useNavigate } from "react-router-dom";
import PlannerCard from "./PlannerCard";
import aestheticDaysImage from "../assets/aesthetic-days.jpg";
import chillEveningImage from "../assets/chill-evening.jpg";
import dateNightImage from "../assets/date-night.jpg";
import foodAdventureImage from "../assets/food-adventure.jpg";
import funWithFriendsImage from "../assets/fun-with-frnds.jpg";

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
const FALLBACK_BANNER_IMAGES = [
  aestheticDaysImage,
  chillEveningImage,
  dateNightImage,
  foodAdventureImage,
  funWithFriendsImage,
].map((image, index) => ({
  id: `fallback-${index}`,
  image,
  alt: "Planzy outing inspiration",
}));

function HeroCollage() {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");
  const [imageSets, setImageSets] = useState([]);
  const [loadOtherSets, setLoadOtherSets] = useState(false);
  const collageRef = useRef(null);
  const imageLoadedRef = useRef(null);

  const submitPrompt = (event) => {
    event.preventDefault();
    const idea = prompt.trim();
    if (!idea) return;
    navigate(`/explore?idea=${encodeURIComponent(idea)}`);
  };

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
        if (!controller.signal.aborted) {
          console.error("Banner images failed", error);
          const fallbackSet = CARD_PLACEMENTS.map(
            (_, index) => FALLBACK_BANNER_IMAGES[index % FALLBACK_BANNER_IMAGES.length],
          );
          setImageSets((previous) => {
            if (!previous.length) return CARD_SETS.map(() => fallbackSet);
            return previous.map((set, index) =>
              index === setIndex ? fallbackSet : set,
            );
          });
        }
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
        let fallbackCall;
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
              floatCards(next);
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
            fallbackCall = gsap.delayedCall(15, () => startCycle(true));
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
          fallbackCall?.kill();
          entranceTweens.forEach((tween) => tween.kill());
          gsap.killTweensOf(sets.flat().map((card) => card.firstElementChild));
        };
      });
      return () => media.revert();
    }, collageRef);

    return () => context.revert();
  }, [imageSets.length]);

  return (
    <div ref={collageRef} className="relative h-screen w-full overflow-hidden">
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
        <form
          onSubmit={submitPrompt}
          className="banner-flow pointer-events-auto mx-auto mt-9 w-full max-w-xl rounded-full p-[1.5px]"
        >
          <div className="flex w-full items-center rounded-full bg-[#fffaf6]">
            <label className="sr-only" htmlFor="banner-idea">
              Describe the outing you want
            </label>

            <input
              id="banner-idea"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="A sunset walk, a cozy cafe, somewhere new..."
              className="min-w-0 flex-1 rounded-l-full bg-transparent px-5 py-4 text-left text-sm text-[#292522] outline-none placeholder:text-[#81766f]"
              required
            />

            <button
              type="submit"
              aria-label="Explore this idea"
              className="grid size-14 shrink-0 place-items-center rounded-full bg-[#fffaf6] p-1"
            >
              <span className="grid size-full place-items-center rounded-full bg-[#ff7f6e] text-white transition hover:bg-[#f36e5e]">
                <ArrowRight size={24} />
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Banner({ initialPlanner }) {
  return (
    <section className="relative w-full min-h-screen">
      <div data-hero-visual>
        <HeroCollage />
        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-14 gradient-bg">
          <PlannerCard initialPlanner={initialPlanner} />
        </div>
      </div>
    </section>
  );
}
