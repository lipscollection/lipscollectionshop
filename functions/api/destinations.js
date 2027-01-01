export async function onRequestGet({ request, env }) {
  const key = env.RAJAONGKIR_API_KEY;
  if (!key) return Response.json({ message: "API key RajaOngkir belum dipasang di Cloudflare Pages." }, { status: 503 });
  const q = (new URL(request.url).searchParams.get("q") || "").trim();
  if (q.length < 3) return Response.json({ data: [] });
  const api = new URL("https://rajaongkir.komerce.id/api/v1/destination/domestic-destination");
  api.searchParams.set("search", q);
  api.searchParams.set("limit", "20");
  api.searchParams.set("offset", "0");
  const r = await fetch(api, { headers: { key } });
  return new Response(await r.text(), { status: r.status, headers: { "Content-Type": "application/json" } });
}
