const ALLOWED_ORIGINS = new Set([
  "https://m0nicker.github.io",
  "http://localhost:5500",
  "http://127.0.0.1:5500"
]);

function getCorsHeaders(origin) {
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : "https://m0nicker.github.io";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get("Origin") || "";
    const cors = getCorsHeaders(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (request.method !== "GET") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }

    const url = new URL(request.url);
    let server = (url.searchParams.get("server") || "").toLowerCase().trim();

    if (!server) {
      const lang = (url.searchParams.get("lang") || "").toLowerCase().trim();
      const num = (url.searchParams.get("num") || "").trim();
      if (lang && num) server = `s${num}-${lang}`;
    }

    if (!/^s\d{1,4}-[a-z]{2,5}$/.test(server)) {
      return new Response(JSON.stringify({ error: "Parâmetro server inválido" }), {
        status: 400,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }

    const targetUrl = `https://${server}.ogame.gameforge.com/api/universe.xml?toJson=1`;
    const cache = caches.default;
    const cacheKey = new Request(targetUrl, { method: "GET" });

    let cached = await cache.match(cacheKey);
    if (cached) {
      const headers = new Headers(cached.headers);
      Object.entries(cors).forEach(([k, v]) => headers.set(k, v));
      headers.set("X-Cache", "HIT");
      return new Response(cached.body, { status: cached.status, headers });
    }

    const upstream = await fetch(targetUrl, {
      headers: {
        "User-Agent": "ogame-slot-map-worker/1.0",
        "Accept": "application/json,text/xml,*/*"
      }
    });

    if (!upstream.ok) {
      return new Response(JSON.stringify({ error: `Upstream HTTP ${upstream.status}` }), {
        status: upstream.status,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    }

    const bodyText = await upstream.text();
    const responseToCache = new Response(bodyText, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=3600"
      }
    });

    ctx.waitUntil(cache.put(cacheKey, responseToCache.clone()));

    return new Response(bodyText, {
      status: 200,
      headers: {
        ...cors,
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
        "X-Cache": "MISS"
      }
    });
  }
};
