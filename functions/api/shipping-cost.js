export async function onRequestPost({ request, env }) {
  const key = env.RAJAONGKIR_API_KEY;
  if (!key) return Response.json({ message: "API key RajaOngkir belum dipasang di Cloudflare Pages." }, { status: 503 });
  if (!env.ORIGIN_DESTINATION_ID) return Response.json({ message: "ORIGIN_DESTINATION_ID belum dipasang. Tentukan ID subdistrict asal gudang Sawah Besar." }, { status: 503 });
  try {
    const input = await request.json();
    const destination = String(input.destination || "");
    const weight = Math.max(1, Math.ceil(Number(input.weight) || 0));
    if (!destination) return Response.json({ message: "Lokasi tujuan belum dipilih." }, { status: 400 });
    const form = new URLSearchParams({
      origin: String(env.ORIGIN_DESTINATION_ID),
      destination,
      weight: String(weight),
      courier: "jne:jnt",
      price: "lowest"
    });
    const r = await fetch("https://rajaongkir.komerce.id/api/v1/calculate/domestic-cost", {
      method: "POST",
      headers: { key, "Content-Type": "application/x-www-form-urlencoded" },
      body: form
    });
    const json = await r.json();
    if (!r.ok) return Response.json({ message: json?.meta?.message || "RajaOngkir gagal menghitung tarif.", details: json }, { status: r.status });
    const raw = json?.data?.calculate || json?.data || [];
    const rows = Array.isArray(raw) ? raw : [];
    const rates = rows.map(x => ({
      courier: x.name || x.code || x.courier || "",
      service: x.service || x.service_name || "",
      description: x.description || "",
      cost: Number(x.cost || x.value || 0),
      etd: x.etd || x.etd_text || ""
    })).filter(x => x.cost > 0);
    return Response.json({ rates, raw: json });
  } catch (error) {
    return Response.json({ message: error.message || "Terjadi kesalahan server." }, { status: 500 });
  }
}
