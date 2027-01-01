const PRODUCTS = [
 {id:"LC001",name:"The Daily Tote",category:"EVERYDAY EDIT",price:289000,weight:650,image:"https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=80",description:"Tote bag untuk aktivitas harian."},
 {id:"LC002",name:"Soft Structure Bag",category:"BEST PICK",price:325000,weight:550,image:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=80",description:"Siluet clean dengan sentuhan elegan."},
 {id:"LC003",name:"Mini Day Bag",category:"JUST IN",price:249000,weight:400,image:"https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?auto=format&fit=crop&w=700&q=80",description:"Ringkas untuk menemani perjalanan."},
 {id:"LC004",name:"Classic Shoulder",category:"TIMELESS",price:359000,weight:700,image:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=80",description:"Model klasik yang mudah dipadukan."}
];
const WA_NUMBER = "6281234567890"; // Ganti dengan nomor WhatsApp admin Lipscollection.
const money = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n||0);
let cart = JSON.parse(localStorage.getItem("lips_cart")||"[]");
let selectedRate = null, selectedDestination = null, currentRates = [];
const $ = id => document.getElementById(id);
$("year").textContent = new Date().getFullYear();

function saveCart(){localStorage.setItem("lips_cart",JSON.stringify(cart));renderCart()}
function renderProducts(){
 $("productGrid").innerHTML=PRODUCTS.map(p=>`<article class="product-card"><div class="product-photo"><img src="${p.image}" alt="${p.name}" loading="lazy"><span class="product-tag">${p.category}</span></div><div class="product-info"><h3>${p.name}</h3><p>${p.description}</p><div class="product-foot"><span class="price">${money(p.price)}</span><button class="add-btn" data-add="${p.id}">+ Tambah</button></div></div></article>`).join("");
 document.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>addToCart(b.dataset.add));
}
function addToCart(id){const item=cart.find(x=>x.id===id);if(item)item.qty++;else cart.push({id,qty:1});saveCart();openDrawer()}
function renderCart(){
 $("cartCount").textContent=cart.reduce((s,x)=>s+x.qty,0);
 $("cartItems").innerHTML=cart.length?cart.map(x=>{const p=PRODUCTS.find(p=>p.id===x.id);return `<div class="cart-row"><img src="${p.image}" alt=""><div><b>${p.name}</b><small>${money(p.price)} · ${p.weight} gram/pcs</small><div class="qty"><button data-minus="${p.id}">−</button><span>${x.qty}</span><button data-plus="${p.id}">+</button><button class="remove" data-remove="${p.id}">Hapus</button></div></div><b>${money(p.price*x.qty)}</b></div>`}).join(""):`<div class="empty">Keranjang masih kosong.<br>Yuk pilih tas favoritmu.</div>`;
 const sub=cart.reduce((s,x)=>s+PRODUCTS.find(p=>p.id===x.id).price*x.qty,0);
 $("subtotal").textContent=money(sub);$("checkoutSubtotal").textContent=money(sub);$("grandTotal").textContent=money(sub);
 $("totalWeight").value=cart.reduce((s,x)=>s+PRODUCTS.find(p=>p.id===x.id).weight*x.qty,0)+" gram";
 document.querySelectorAll("[data-minus]").forEach(b=>b.onclick=()=>changeQty(b.dataset.minus,-1));
 document.querySelectorAll("[data-plus]").forEach(b=>b.onclick=()=>changeQty(b.dataset.plus,1));
 document.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart=cart.filter(x=>x.id!==b.dataset.remove);saveCart()});
}
function changeQty(id,n){const x=cart.find(x=>x.id===id);if(x)x.qty+=n;cart=cart.filter(x=>x.qty>0);saveCart()}
function openDrawer(){$("overlay").classList.add("show");$("cartDrawer").classList.add("show")}
function closeDrawer(){$("overlay").classList.remove("show");$("cartDrawer").classList.remove("show")}
$("openCart").onclick=openDrawer;$("closeCart").onclick=closeDrawer;$("overlay").onclick=closeDrawer;
$("goCheckout").onclick=()=>{if(!cart.length)return;closeDrawer();$("checkoutModal").classList.add("show")};
$("closeCheckout").onclick=()=>$("checkoutModal").classList.remove("show");
$("checkoutModal").addEventListener("click",e=>{if(e.target===$("checkoutModal"))$("checkoutModal").classList.remove("show")});
function subtotal(){return cart.reduce((s,x)=>s+PRODUCTS.find(p=>p.id===x.id).price*x.qty,0)}
let searchTimer;
$("areaSearch").addEventListener("input",()=>{clearTimeout(searchTimer);searchTimer=setTimeout(searchDestinations,450)});
$("postal").addEventListener("input",()=>{clearTimeout(searchTimer);if($("postal").value.length>=5)searchDestinations($("postal").value)});
async function searchDestinations(force){
 const q=force||$("postal").value||$("areaSearch").value;if(!q.trim())return;
 $("destinationSelect").innerHTML='<option value="">Mencari lokasi...</option>';
 try{
  const r=await fetch("/api/destinations?q="+encodeURIComponent(q));const j=await r.json();
  const rows=j.data||j.results||[];if(!r.ok||!rows.length)throw new Error(j.message||"Lokasi tidak ditemukan");
  $("destinationSelect").innerHTML='<option value="">Pilih lokasi tujuan</option>'+rows.map(x=>`<option value="${x.id}" data-label="${(x.label||x.subdistrict_name||"").replaceAll('"',"&quot;")}">${x.label||[x.subdistrict_name,x.district_name,x.city_name,x.zip_code].filter(Boolean).join(", ")}</option>`).join("");
 }catch(e){$("destinationSelect").innerHTML='<option value="">Lokasi belum ditemukan — periksa kata kunci/kode pos</option>';$("shippingResults").innerHTML=`<p class="hint">${e.message}. Pastikan API RajaOngkir sudah dipasang.</p>`}
}
$("destinationSelect").addEventListener("change",()=>{selectedDestination=$("destinationSelect").value||null;selectedRate=null;currentRates=[];$("shippingResults").innerHTML='<p class="hint">Klik Hitung ongkir untuk melihat pilihan layanan.</p>';updateTotals()});
$("calculateShipping").onclick=async()=>{
 if(!cart.length){alert("Keranjang masih kosong.");return}
 if(!$("destinationSelect").value){alert("Cari dan pilih lokasi tujuan terlebih dahulu.");return}
 const weight=cart.reduce((s,x)=>s+PRODUCTS.find(p=>p.id===x.id).weight*x.qty,0);
 $("shippingResults").innerHTML='<p class="hint">Mengambil tarif JNE dan J&T...</p>';
 try{
  const r=await fetch("/api/shipping-cost",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({destination:$("destinationSelect").value,weight,couriers:["jne","jnt"]})});
  const j=await r.json();if(!r.ok)throw new Error(j.message||"Gagal mengambil ongkir");
  currentRates=j.rates||j.data||[];if(!currentRates.length)throw new Error("Tidak ada layanan pengiriman untuk lokasi ini.");
  $("shippingResults").innerHTML=currentRates.map((x,i)=>`<label class="rate-option"><span><input type="radio" name="shippingRate" value="${i}" ${i===0?"checked":""}> <b>${x.courier||x.name||"Kurir"} · ${x.service||x.service_name||"Reguler"}</b><small>${x.description||x.etd||x.etd_text||"Estimasi mengikuti kurir"}</small></span><b>${money(Number(x.cost||x.price||0))}</b></label>`).join("");
  document.querySelectorAll('input[name="shippingRate"]').forEach(el=>el.onchange=()=>{selectedRate=currentRates[Number(el.value)];updateTotals()});
  selectedRate=currentRates[0];updateTotals();
 }catch(e){$("shippingResults").innerHTML=`<p class="hint">${e.message}. Silakan coba lagi atau hubungi admin.</p>`;selectedRate=null;updateTotals()}
};
function updateTotals(){const ship=selectedRate?Number(selectedRate.cost||selectedRate.price||0):0;$("shippingTotal").textContent=selectedRate?money(ship):"Belum dihitung";$("grandTotal").textContent=money(subtotal()+ship)}
$("checkoutForm").onsubmit=e=>{
 e.preventDefault();if(!cart.length)return alert("Keranjang kosong.");if(!selectedRate)return alert("Hitung dan pilih ongkir terlebih dahulu.");
 const f=new FormData(e.target);const lines=cart.map(x=>{const p=PRODUCTS.find(p=>p.id===x.id);return `• ${p.name} (${x.qty}x) — ${money(p.price*x.qty)} | ${p.weight*x.qty} gram`}).join("\n");
 const weight=cart.reduce((s,x)=>s+PRODUCTS.find(p=>p.id===x.id).weight*x.qty,0);
 const total=subtotal()+Number(selectedRate.cost||selectedRate.price||0);
 const destination=$("destinationSelect").selectedOptions[0].textContent;
 const msg=`Halo Lipscollection, saya ingin memesan:\n\n${lines}\n\nNama: ${f.get("name")}\nWhatsApp: ${f.get("phone")}\nAlamat: ${f.get("address")}\nLokasi: ${destination}\nKode pos: ${f.get("postal")}\nBerat: ${weight} gram\nKurir: ${selectedRate.courier||selectedRate.name} - ${selectedRate.service||selectedRate.service_name}\nOngkir: ${money(Number(selectedRate.cost||selectedRate.price||0))}\nSubtotal: ${money(subtotal())}\nTOTAL: ${money(total)}\nPembayaran: ${f.get("payment")}\n\nMohon konfirmasi ketersediaan stok dan detail pembayaran.`;
 window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`,"_blank");
};
renderProducts();renderCart();
