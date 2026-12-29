export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    // 1. PUBLISH USER SITE (POST /publish)
    if (request.method === "POST" && url.pathname === "/publish") {
      try {
        const { slug, html } = await request.json();
        const cleanSlug = (slug || "").toLowerCase().replace(/[^a-z0-9-]/g, "");
        if (!cleanSlug || !html) {
          return new Response(JSON.stringify({ success: false, error: "Invalid site name or empty HTML." }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
        }

        await env.SITES_KV.put(cleanSlug, html);
        return new Response(JSON.stringify({ success: true, url: `${url.origin}/${cleanSlug}` }), { headers: { ...cors, "Content-Type": "application/json" } });
      } catch (e) {
        return new Response(JSON.stringify({ success: false, error: e.message }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
      }
    }

    // 2. SERVE LIVE USER SITE (GET /<slug>)
    const slug = url.pathname.replace(/^\/+|\/+$/g, "");
    if (request.method === "GET" && slug) {
      const html = await env.SITES_KV.get(slug);
      if (!html) {
        return new Response("<h1 style='font-family:sans-serif;text-align:center;margin-top:20vh;'>404 — Site Not Found</h1>", { status: 404, headers: { "Content-Type": "text/html;charset=UTF-8" } });
      }
      return new Response(html, { headers: { "Content-Type": "text/html;charset=UTF-8", "Cache-Control": "public, max-age=60" } });
    }

    return new Response("Top Ai Edge Publisher Active", { status: 200 });
  },
};
