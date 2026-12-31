import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import Button from "../components/Button";
import Banner from "../components/Banner";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import PlanCard from "../components/PlanCard";
import PlanOutingModal from "../components/PlanOutingModal";
import { plans } from "../data/mockData";
import HowPlanzyWork from "../components/HowPlanzyWork";
import CityGallery from "../components/CityGallery";
import aestheticDaysImage from "../assets/aesthetic-days.jpg";
import foodAdventureImage from "../assets/food-adventure.jpg";
import dateNightImage from "../assets/date-night.jpg";
import chillEveningImage from "../assets/chill-evening.jpg";
import funWithFriendsImage from "../assets/fun-with-frnds.jpg";

gsap.registerPlugin(ScrollTrigger);

function MoodCard({ card }) {
  const navigate = useNavigate();
  return (
    <div className="group relative h-[500px] w-full shrink-0 overflow-hidden rounded-xl">
      {/* Background Image */}
      <img
        src={card.image}
        alt={card.title}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
      />

      {/* Dark Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/10" />

      {/* Bottom Content */}
      <div className="absolute inset-x-0 bottom-0 p-4 text-white">
        <h3 className="text-xl font-bold">{card.title}</h3>

        <p className="mt-2 text-sm leading-relaxed text-white/85">
          {card.description}
        </p>

        {/* Tags and Arrow */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {card.tags.map((tag, index) => (
              <span
                key={index}
                className="rounded-full border border-white/20 bg-white/20 px-3 py-1.5 text-xs text-white backdrop-blur-md"
              >
                {tag}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate(`/explore?idea=${encodeURIComponent(card.title)}`)}
            aria-label={`Explore ${card.title}`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/25 transition-colors duration-300 hover:bg-[#ff7f6e]"
          >
            <ArrowUpRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Home({ savedPlanIds, onToggleSaved }) {
  const { state } = useLocation();
  const initialPlanner = state?.planner;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const homeRef = useRef(null);
  const moodSliderRef = useRef(null);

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
      title: "Aesthetic Days",
      description: "Design spaces, pour-overs & galleries",
      bgColor: "bg-[#ebe6fa]",
      image: aestheticDaysImage,
      tags: ["Creative", "Relaxing"],
    },
    {
      title: "Foodie Adventures",
      description: "Tasting rooms & neighborhood kitchens",
      bgColor: "bg-[#e9d9cf]",
      image: foodAdventureImage,
      tags: ["Tasty", "Social"],
    },
    {
      title: "Date Nights",
      description: "Candlelit tables & lively rooftops",
      bgColor: "bg-[#e9d9cf]",
      image: dateNightImage,
      tags: ["Romantic", "Intimate"],
    },
    {
      title: "Chill Evenings",
      description: "Breezy sea-faces & unhurried lounges",
      bgColor: "bg-[#f8f7f3]",
      image: chillEveningImage,
      tags: ["Relaxing", "Cozy"],
    },
    {
      title: "Fun with Friends",
      description: "Gigs, arcade bars & late desserts",
      bgColor: "bg-[#f0ede7]",
      image: funWithFriendsImage,
      tags: ["Energetic", "Social"],
    },
  ];

  return (
    <>
      <Navbar overlay />
      <main ref={homeRef}>
        <Banner initialPlanner={initialPlanner} />
        {/* --------------five cards--------------------------------- */}
        <section
          id="examples"
          className="overflow-hidden bg-[#f7efe7] px-5 py-16 sm:px-8 sm:py-24"
        >
          <div data-home-reveal className="mx-auto max-w-7xl">
            {/* Section Heading */}
            <div className="mb-9 flex items-end justify-between sm:mb-12">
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

              {/* Navigation Arrows */}
              <div className="hidden gap-3 sm:flex">
                <button
                  onClick={() => moodSliderRef.current?.slidePrev()}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#292622]/20 transition hover:bg-[#292622] hover:text-white"
                  aria-label="Previous mood cards"
                >
                  <ChevronLeft size={20} />
                </button>

                <button
                  onClick={() => moodSliderRef.current?.slideNext()}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#292622]/20 transition hover:bg-[#292622] hover:text-white"
                  aria-label="Next mood cards"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>

            {/* Mood Carousel */}
            <Swiper
              className="!overflow-visible"
              onSwiper={(swiper) => {
                moodSliderRef.current = swiper;
              }}
              spaceBetween={12}
              slidesPerView={1.15}
              breakpoints={{
                640: { slidesPerView: 2.08 },
                1024: { slidesPerView: 3.1 },
              }}
            >
              {moodCards.map((card) => (
                <SwiperSlide key={card.title}>
                  <MoodCard card={card} />
                </SwiperSlide>
              ))}
            </Swiper>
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
      />
    </>
  );
}
