const ORS_BASE_URL = "https://api.heigit.org/openrouteservice/v2/directions";

const ALLOWED_PROFILES = new Set([
  "cycling-regular",
  "cycling-road",
  "cycling-mountain",
  "foot-walking",
  "foot-hiking",
  "driving-car"
]);

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return withCors(null, 204);
    }

    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return withCors({ ok: true });
    }

    if (url.pathname !== "/route") {
      return withCors({ error: "Not found" }, 404);
    }

    if (request.method !== "POST") {
      return withCors({ error: "Use POST" }, 405);
    }

    const profile = url.searchParams.get("profile") || "cycling-regular";

    if (!ALLOWED_PROFILES.has(profile)) {
      return withCors({ error: `Unsupported profile: ${profile}` }, 400);
    }

    let body;
    try {
      body = await request.text();
      JSON.parse(body);
    } catch {
      return withCors({ error: "Request body must be JSON" }, 400);
    }

    const orsResponse = await fetch(`${ORS_BASE_URL}/${profile}/geojson`, {
      method: "POST",
      headers: {
        "Authorization": env.ORS_API_KEY,
        "Content-Type": "application/json",
        "Accept": "application/json, application/geo+json"
      },
      body
    });

    const responseText = await orsResponse.text();

    return new Response(responseText, {
      status: orsResponse.status,
      headers: corsHeaders({
        "Content-Type": orsResponse.headers.get("Content-Type") || "application/json"
      })
    });
  }
};

function withCors(data, status = 200) {
  return new Response(data === null ? null : JSON.stringify(data), {
    status,
    headers: corsHeaders({
      "Content-Type": "application/json"
    })
  });
}

function corsHeaders(extraHeaders = {}) {
  return {
    ...extraHeaders,
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
    "Access-Control-Allow-Headers": "Content-Type"
  };
}
