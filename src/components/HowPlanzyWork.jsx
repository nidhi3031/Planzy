import { useEffect, useState } from "react";

const steps = [
  {
    number: "01",
    label: "STAGE 01 — START SOMEWHERE",
    title: "You already have one activity in mind.",
    description:
      "Maybe it's an 8:00 PM concert in Worli, a movie at PVR, or an exhibition in Kala Ghoda. Drop that anchor into Planzy.",
    category: "Aesthetic",
    stops: "1 starting point",
    route: "Find your starting point",
    image:
      "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "A welcoming cafe for the start of an outing",
  },
  {
    number: "02",
    label: "STAGE 02 — DISCOVER MORE",
    title: "We surface what's worth visiting nearby.",
    description:
      "Planzy scans cafes, sea-facing dining rooms, photo spots, and hidden gems within your preferred travel radius and budget.",
    category: "Explore",
    stops: "3 nearby places",
    route: "Discover your next stop",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "A restaurant to discover on the next stop",
  },
  {
    number: "03",
    label: "STAGE 03 — MAKE IT A COMPLETE OUTING",
    title: "Everything connects into one seamless route.",
    description:
      "Walk out with a timed itinerary—Concert → Aesthetic Cafe → Sea-facing Restaurant → Night Walk—ready to save or share.",
    category: "Complete",
    stops: "4 stops · 18 min total travel",
    route: "Your complete outing",
    image:
      "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "An evening sky to finish an outing",
  },
];

const HowPlanzyWork = () => {
  const [activeStep, setActiveStep] = useState(0);

  // Automatically switch steps every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((current) => (current + 1) % steps.length);
    }, 4000);

    return () => clearInterval(timer);
  }, []);

  const currentStep = steps[activeStep];

  return (
    <section className="bg-[#292622] px-5 py-16 text-[#f7f3ed] sm:px-0 sm:py-24">
      <div className="mx-auto max-w-7xl">
        {/* Main layout */}
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-14">
          {/* LEFT SIDE */}
          <div>
            {/* Heading */}
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#ff8b7d]">
                How Planzy Works
              </p>

              <h2 className="max-w-xl text-4xl font-semibold leading-[1.12] sm:text-5xl">
                From one plan to an entire experience.
              </h2>
            </div>

            {/* Steps */}
            <div className="mt-10 space-y-7 sm:mt-12">
              {steps.map((step, index) => {
                const isActive = activeStep === index;

                return (
                  <div key={step.number} className="relative flex gap-4">
                    {/* Animated vertical progress line */}
                    <div className="relative w-[2px] shrink-0 self-stretch bg-white/15">
                      <div
                        className="absolute left-0 top-0 w-full bg-[#ff8b7d]"
                        style={{
                          height: "100%",
                          transformOrigin: "top",
                          transform: isActive ? "scaleY(1)" : "scaleY(0)",
                          transition: isActive ? "transform 4s linear" : "none",
                        }}
                      />
                    </div>

                    {/* Step content */}
                    <div className="min-w-0 flex-1 pb-1">
                      <p
                        className={`mb-2 text-xs font-medium tracking-[0.12em] transition-colors duration-500 ${
                          isActive ? "text-[#ff8b7d]" : "text-white/45"
                        }`}
                      >
                        {step.label}
                      </p>

                      <h3
                        className={`text-xl leading-snug transition-colors duration-500 sm:text-2xl ${
                          isActive ? "text-[#fffaf2]" : "text-white/55"
                        }`}
                      >
                        {step.title}
                      </h3>

                      <p
                        className={`mt-2 max-w-lg text-xs leading-[1.7] transition-colors duration-500 sm:text-sm ${
                          isActive ? "text-white/75" : "text-white/40"
                        }`}
                      >
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT SIDE — VISUAL CARD */}
          <div className="lg:pt-[72px]">
            <div className="relative min-h-[400px] overflow-hidden rounded-2xl bg-[#f7f3ed] sm:min-h-[480px] lg:min-h-[540px]">
              <img
                key={currentStep.image}
                src={currentStep.image}
                alt={currentStep.imageAlt}
                className="absolute inset-0 h-full w-full object-cover animate-fade-in"
              />

              <span className="absolute left-5 top-5 z-10 rounded-full bg-[#ff8b7d] px-4 py-2 text-xs font-semibold text-[#292622]">
                {currentStep.category}
              </span>

              {/* Image overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

              {/* Card bottom content */}
              <div className="absolute inset-x-0 bottom-0 z-10 p-5 text-white sm:p-7">
                <p className="text-base font-medium sm:text-lg">
                  {currentStep.stops}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowPlanzyWork;
