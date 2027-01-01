LIPSCOLLECTION — WEBSITE STARTER
================================

Isi paket:
- index.html + style.css + app.js: toko online responsif, katalog contoh, keranjang, checkout.
- functions/api/worker.js: proxy API RajaOngkir untuk pencarian tujuan dan cek ongkir JNE/J&T.
- Checkout menghitung berat gabungan sesuai berat tiap produk.
- Pesanan dikirim ke WhatsApp admin untuk konfirmasi manual.

PENTING — sebelum website dipublikasikan:
1. Ganti nomor WA admin di app.js, variabel WA_NUMBER (format internasional tanpa +, contoh 62812...).
2. Ganti 4 produk contoh pada array PRODUCTS di app.js dengan nama, harga, berat (gram), foto, dan deskripsi produk asli.
3. Upload foto produk sendiri dan ubah URL image pada PRODUCTS.
4. Buat akun RajaOngkir/Komerce dan ambil API key.
5. Deploy folder proyek sebagai Cloudflare Pages project. File endpoint sudah disediakan pada functions/api/destinations.js dan functions/api/shipping-cost.js.
6. Tambahkan secret RAJAONGKIR_API_KEY di pengaturan Worker (jangan pernah ditaruh di app.js/index.html).
7. Lokasi asal gudang yang diberikan: Gunung Sahari 7E, Kelurahan Gunung Sahari Utara, Kecamatan Sawah Besar, Jakarta Pusat.
   Cari ID lokasi tujuan/asalan yang cocok dengan alamat tersebut menggunakan endpoint:
   GET https://rajaongkir.komerce.id/api/v1/destination/domestic-destination?search=Gunung%20Sahari%20Utara%20Jakarta%20Pusat&limit=20&offset=0
   Header: key: API_KEY
   Pilih hasil paling rinci yang cocok dengan Gunung Sahari Utara, lalu set variable ORIGIN_DESTINATION_ID pada Cloudflare Pages.
   Catatan: alamat jalan Gunung Sahari 7E dipakai sebagai acuan alamat gudang; ID origin harus mengikuti daftar lokasi resmi RajaOngkir, bukan dikarang.
8. Pastikan paket RajaOngkir Anda mengizinkan endpoint pencarian destinasi dan kalkulasi ongkir JNE/J&T.
9. Tes beberapa kode pos tujuan dan berat barang sebelum go-live.

BATASAN VERSI INI:
- Ini starter toko online, bukan platform marketplace dengan database/admin dashboard.
- Checkout mengirim order melalui WhatsApp; belum ada penyimpanan order di server.
- QRIS, transfer bank, dan e-wallet adalah pilihan pembayaran manual; belum ada payment gateway, verifikasi otomatis, atau halaman pembayaran.
- Ongkir otomatis aktif setelah API key dan ORIGIN_DESTINATION_ID dipasang pada backend.
- Belum membuat resi/pickup otomatis. Fitur tersebut membutuhkan integrasi delivery API terpisah.
- Produk masih data contoh. Jangan publikasikan sebelum diganti dengan produk, harga, nomor WA, dan foto yang benar.

Deploy gratis yang disarankan:
- Buat repository GitHub, upload isi folder lipscollection_store, lalu hubungkan repository tersebut ke Cloudflare Pages.
- Build command: kosongkan. Build output directory: / (root).
- Pada Cloudflare Pages → Settings → Variables and Secrets, tambahkan RAJAONGKIR_API_KEY sebagai Secret dan ORIGIN_DESTINATION_ID sebagai variable.
- Fungsi backend otomatis dibaca dari folder functions/ oleh Cloudflare Pages.
- Domain lipscollection.com dapat disambungkan kemudian; pembelian domain terpisah.

Dokumentasi:
https://www.rajaongkir.com/docs/shipping-cost/getting_started/endpoint
https://www.rajaongkir.com/docs/shipping-cost/endpoint-rajaongkir-for-search-base/search-destination
Update konfigurasi RajaOngkir 1 Januari 2027
