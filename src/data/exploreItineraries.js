const photo = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`;

export const exploreGroups = [
  {
    id: "solo",
    label: "Solo",
    descriptor: "A little room to wander at your own pace.",
  },
  {
    id: "duo",
    label: "2 people",
    descriptor: "Easygoing routes made for sharing.",
  },
  {
    id: "group",
    label: "Group",
    descriptor: "Social stops with something for everyone.",
  },
];

export const exploreItineraries = [
  {
    id: "solo-south-mumbai",
    group: "solo",
    title: "South Mumbai, at your own pace",
    area: "Colaba · Fort · Marine Drive",
    description:
      "A walkable mix of waterfront views, heritage streets and an unhurried sunset.",
    duration: "One relaxed day",
    budget: "₹500–₹1,500",
    pdfBudget: "INR 500-1,500 per person",
    image: photo("photo-1519501025264-65ba15a82390"),
    imageAlt: "Mumbai city skyline at dusk",
    highlight: "Heritage & views",
    stops: [
      {
        name: "Gateway of India",
        time: "Start by the waterfront",
        detail:
          "Take in the landmark arch and harbor views before the city gets busy.",
      },
      {
        name: "Kala Ghoda Art Precinct",
        time: "Late morning",
        detail:
          "Wander the galleries, historic facades and independent cafés at your own pace.",
      },
      {
        name: "Chhatrapati Shivaji Maharaj Vastu Sangrahalaya",
        time: "Early afternoon",
        detail:
          "Make time for the museum's collections and its leafy grounds.",
      },
      {
        name: "Marine Drive",
        time: "Golden hour",
        detail:
          "Finish with a long seaside walk and the city lights coming on.",
      },
    ],
  },
  {
    id: "solo-bandra",
    group: "solo",
    title: "Bandra by the sea",
    area: "Bandra Fort · Bandstand · Carter Road",
    description:
      "A breezy west-side route with quiet corners, long promenades and a café break.",
    duration: "Half day",
    budget: "₹400–₹1,200",
    pdfBudget: "INR 400-1,200 per person",
    image: photo("photo-1500375592092-40eb2168fd21"),
    imageAlt: "Coastline in warm evening light",
    highlight: "Coast & cafés",
    stops: [
      {
        name: "Bandra Fort",
        time: "Late afternoon",
        detail:
          "Explore the old stone fort and pause for views toward the sea link.",
      },
      {
        name: "Bandstand Promenade",
        time: "Easy waterfront walk",
        detail:
          "Follow the shoreline past the landmark residences and sea-facing steps.",
      },
      {
        name: "Carter Road",
        time: "Sunset",
        detail:
          "Stretch the walk along the promenade and choose a relaxed snack stop.",
      },
    ],
  },
  {
    id: "duo-south-mumbai",
    group: "duo",
    title: "Golden-hour South Mumbai",
    area: "Kala Ghoda · Colaba · Marine Drive",
    description:
      "A date-friendly trail through art-filled lanes, iconic architecture and a seaside finish.",
    duration: "Afternoon to evening",
    budget: "₹1,000–₹2,500",
    pdfBudget: "INR 1,000-2,500 per person",
    image: photo("photo-1517248135467-4c7edcad34c4"),
    imageAlt: "Warmly lit restaurant ready for dinner",
    highlight: "Date day",
    stops: [
      {
        name: "Kala Ghoda Art Precinct",
        time: "Begin with a stroll",
        detail:
          "Browse the galleries and heritage architecture, then stop for coffee.",
      },
      {
        name: "Gateway of India",
        time: "Late afternoon",
        detail:
          "Take in the harbor together and explore the plaza around the monument.",
      },
      {
        name: "Colaba Causeway",
        time: "Before dinner",
        detail:
          "Browse the lively market street and pick a nearby place to eat.",
      },
      {
        name: "Marine Drive",
        time: "After dinner",
        detail:
          "End the evening with a relaxed walk beside the water.",
      },
    ],
  },
  {
    id: "duo-bandra",
    group: "duo",
    title: "Bandra sunset & bites",
    area: "Bandra Fort · Pali Village · Juhu",
    description:
      "A scenic sunset, a neighbourhood meal and one last walk along the beach.",
    duration: "Late afternoon to night",
    budget: "₹1,500–₹3,500",
    pdfBudget: "INR 1,500-3,500 per person",
    image: photo("photo-1473116763249-2faaef81ccda"),
    imageAlt: "Sunset over the coast",
    highlight: "Sunset date",
    stops: [
      {
        name: "Bandra Fort",
        time: "Golden hour",
        detail:
          "Catch the warm evening light over the water and the sea link.",
      },
      {
        name: "Bandstand Promenade",
        time: "Take the coastal walk",
        detail:
          "Follow the shoreline together and pause wherever the view feels right.",
      },
      {
        name: "Pali Village",
        time: "Dinner",
        detail:
          "Choose from the neighbourhood's cafés and restaurants for a sit-down meal.",
      },
      {
        name: "Juhu Beach",
        time: "Optional nightcap",
        detail:
          "If you have the energy, finish with a beach walk and a local snack.",
      },
    ],
  },
  {
    id: "group-colaba",
    group: "group",
    title: "Colaba & the waterfront",
    area: "Gateway · Colaba · Marine Drive",
    description:
      "Big landmarks, market browsing and plenty of space to make the day your own.",
    duration: "One easy day",
    budget: "₹700–₹1,800",
    pdfBudget: "INR 700-1,800 per person",
    image: photo("photo-1480714378408-67cf0d13bc1b"),
    imageAlt: "Bustling city street in Mumbai",
    highlight: "Classic Mumbai",
    stops: [
      {
        name: "Gateway of India",
        time: "Meet up by the harbor",
        detail:
          "Start with the city's best-known waterfront landmark and group photos.",
      },
      {
        name: "Colaba Causeway",
        time: "Late morning",
        detail:
          "Browse the shops together and grab a casual bite nearby.",
      },
      {
        name: "Chhatrapati Shivaji Maharaj Terminus",
        time: "Afternoon",
        detail:
          "See the grand historic station exterior and nearby Fort district streets.",
      },
      {
        name: "Marine Drive & Girgaon Chowpatty",
        time: "Evening",
        detail:
          "Walk the promenade and finish with classic beachside snacks.",
      },
    ],
  },
  {
    id: "group-bandra",
    group: "group",
    title: "Bandra hangout loop",
    area: "Bandra Fort · Hill Road · Carter Road",
    description:
      "A flexible friends-day with sea views, local shopping and a lively food stop.",
    duration: "Afternoon to evening",
    budget: "₹900–₹2,500",
    pdfBudget: "INR 900-2,500 per person",
    image: photo("photo-1500530855697-b586d89ba3ee"),
    imageAlt: "Friends enjoying a sunny outdoor city day",
    highlight: "Friends day",
    stops: [
      {
        name: "Bandra Fort",
        time: "Start with the view",
        detail:
          "Meet by the fort for sea-link views and a group photo.",
      },
      {
        name: "Hill Road",
        time: "Browse together",
        detail:
          "Explore the busy shopping stretch and stop for a quick refreshment.",
      },
      {
        name: "Carter Road Promenade",
        time: "Sunset walk",
        detail:
          "Take the seaside route at an easy pace and pick a snack along the way.",
      },
      {
        name: "Bandra neighbourhood dinner",
        time: "Dinner",
        detail:
          "Wrap up with a shared meal at one of the area's many casual restaurants.",
      },
    ],
  },
];
