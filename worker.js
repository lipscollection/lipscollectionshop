// Cloudflare Worker API proxy for RajaOngkir Komerce.
// Add RAJAONGKIR_API_KEY and ORIGIN_DESTINATION_ID as Worker secrets/vars.
// Never expose the API key in browser JavaScript.
const BASE = "https://rajaongkir.komerce.id/api/v1";
export default {
 async fetch(request, env) {
  const url = new URL(request.url);
  const headers = {"Content-Type":"application/json","Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type"};
  if(request.method==="OPTIONS") return new Response(null,{headers});
  if(!env.RAJAONGKIR_API_KEY) return Response.json({message:"API key RajaOngkir belum dipasang di server."},{status:503,headers});
  try {
   if(url.pathname==="/api/destinations" && request.method==="GET"){
    const q=(url.searchParams.get("q")||"").trim();
    if(q.length<3) return Response.json({data:[]},{headers});
    const api=new URL(BASE+"/destination/domestic-destination");
    api.searchParams.set("search",q);api.searchParams.set("limit","20");api.searchParams.set("offset","0");
    const r=await fetch(api,{headers:{key:env.RAJAONGKIR_API_KEY}});
    const j=await r.json();return Response.json(j,{status:r.status,headers});
   }
   if(url.pathname==="/api/shipping-cost" && request.method==="POST"){
    const body=await request.json();
    const destination=String(body.destination||"");
    const weight=Math.max(1,Math.ceil(Number(body.weight)||0));
    if(!destination) return Response.json({message:"Lokasi tujuan belum dipilih."},{status:400,headers});
    if(!env.ORIGIN_DESTINATION_ID) return Response.json({message:"ORIGIN_DESTINATION_ID belum dipasang. Pilih ID subdistrict asal gudang Sawah Besar pada pengaturan Worker."},{status:503,headers});
    const courier="jne:jnt";
    const form=new URLSearchParams({origin:String(env.ORIGIN_DESTINATION_ID),destination,weight:String(weight),courier,price:"lowest"});
    const r=await fetch(BASE+"/calculate/domestic-cost",{method:"POST",headers:{key:env.RAJAONGKIR_API_KEY,"Content-Type":"application/x-www-form-urlencoded"},body:form});
    const j=await r.json();
    if(!r.ok) return Response.json({message:j?.meta?.message||"RajaOngkir gagal menghitung tarif.",details:j},{status:r.status,headers});
    const raw=j?.data?.calculate || j?.data || [];
    const list=Array.isArray(raw)?raw:[];
    const rates=list.map(x=>({courier:x.name||x.code||x.courier||"",service:x.service||x.service_name||"",description:x.description||"",cost:Number(x.cost||x.value||0),etd:x.etd||x.etd_text||""})).filter(x=>x.cost>0);
    return Response.json({rates,raw:j},{headers});
   }
   return Response.json({message:"Not found"},{status:404,headers});
  } catch(e){return Response.json({message:e.message||"Server error"},{status:500,headers});}
 }
};
