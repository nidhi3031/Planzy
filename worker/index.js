export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/geocode") {
      const query = url.searchParams.get("q")?.trim();
      if (!query) {
        return Response.json(
          { error: "Missing q parameter" },
          { status: 400 },
        );
      }
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&addressdetails=1&q=${encodeURIComponent(query)}`,
        {
          headers: {
            "User-Agent": "Planzy/1.0",
            "Accept-Language": "en",
          },
        },
      );
      if (!response.ok) {
        return Response.json(
          { error: "Nominatim request failed" },
          { status: response.status },
        );
      }
      const data = await response.json();
      return Response.json(data, {
        headers: {
          "Cache-Control": "public, max-age=300",
        },
      });
    }

    if (url.pathname === "/api/banner-images") {
      const corsHeaders = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
      };
      if (!env.UNSPLASH_ACCESS_KEY) {
        return Response.json(
          { error: "Unsplash API key is missing" },
          { status: 500,
            headers: corsHeaders,
           }
        );
      }

      const response = await fetch(
        "https://api.unsplash.com/photos/random?count=40",
        {
          headers: {
            Authorization: `Client-ID ${env.UNSPLASH_ACCESS_KEY}`,
          },
        }
      );

      if (!response.ok) {
        return Response.json(
          { error: "Unsplash API request failed" },
          { status: response.status,
            headers: corsHeaders,
           }
        );
      }

      const photos = await response.json();

      return Response.json(
        photos.map((photo) => ({
          id: photo.id,
          image: photo.urls.regular,
          alt: photo.alt_description || "Explore something new",
        })),
        {
          headers: {
            ...corsHeaders,
            "Cache-Control": "no-store",
          },
        }
      );
    }

    return new Response("Not found", { status: 404 });
  },
};