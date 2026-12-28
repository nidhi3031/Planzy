import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";

const galleryItems = [
  {
    title: "Cafe experiences",
    image:
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1000&q=85",
  },
  {
    title: "City walks",
    image:
      "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1000&q=85",
  },
  {
    title: "Restaurants",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=85",
  },
  {
    title: "Hidden gems",
    image:
      "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1000&q=85",
  },
  {
    title: "Sunset spots",
    image:
      "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1000&q=85",
  },
];

const CityGallery = () => {
  const swiperRef = useRef(null);
  const [activeButton, setActiveButton] = useState(null);

  const scrollCarousel = (direction) => {
    if (direction < 0) swiperRef.current?.slidePrev();
    else swiperRef.current?.slideNext();
  };

  return (
    <section className="overflow-hidden   py-14 sm:py-16">
      <div className="mx-auto max-w-7xl">
        {/* Heading and carousel controls */}
        <div className="mb-8 flex items-end justify-between gap-4 px-5 sm:mb-10 ">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#77716a]">
              Horizontal scroll gallery
            </p>

            <h2 className="mt-2 max-w-xl  text-2xl font-semibold text-[#292622] sm:text-3xl">
              Every corner of the city, connected.
            </h2>
          </div>

          {/* Previous and Next buttons */}
          <div className="flex shrink-0 gap-2 ">
            <button
              onClick={() => {
                scrollCarousel(-1);
                setActiveButton("left");
              }}
              aria-label="Previous cards"
              className={`flex size-10 items-center justify-center rounded-full border border-[#292622]/30 transition ${
                activeButton === "left"
                  ? "bg-[#ff7f6e] text-[#292622]"
                  : "bg-transparent text-[#292622] hover:bg-[#ff7f6e]"
              }`}
            >
              <ArrowLeft size={18} />
            </button>

            <button
              onClick={() => {
                scrollCarousel(1);
                setActiveButton("right");
              }}
              aria-label="Next cards"
              className={`flex size-10 items-center justify-center rounded-full border border-[#292622]/30 transition ${
                activeButton === "right"
                  ? "bg-[#ff7f6e] text-[#292622]"
                  : "bg-transparent text-[#292622] hover:bg-[#ff7f6e]"
              }`}
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* Carousel */}
        <div className="px-5 pb-3 sm:px-8">
          <Swiper
            className="!overflow-visible"
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            slidesPerView="auto"
            spaceBetween={16}
          >
            {galleryItems.map((item, index) => (
              <SwiperSlide
                key={item.title}
                className="!w-[260px] sm:!w-[300px] md:!w-[340px]"
              >
                <article className="group relative h-[480px] w-full overflow-hidden rounded-xl border border-[#ded8cf] bg-[#e7e1d9] sm:h-[320px] md:h-[400px]">
                  {/* Image */}
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Bottom gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                  {/* Card content */}
                  <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6">
                    <p className="mb-2 text-xs uppercase tracking-[0.14em] text-white/70">
                      {String(index + 1).padStart(2, "0")} /{" "}
                      {String(galleryItems.length).padStart(2, "0")}
                    </p>

                    <h3 className="font-serif text-xl font-semibold text-white sm:text-2xl">
                      {item.title}
                    </h3>
                  </div>
                </article>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
};

export default CityGallery;
