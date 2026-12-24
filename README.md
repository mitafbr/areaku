# AREAKU · Radar usaha lokal di sekitarku

Web statis (HTML + CSS + JavaScript, tanpa build). Buka di VS Code, lalu klik kanan `index.html` → **Open with Live Server**.

## Halaman & peran

| Peran | Halaman | Isi |
|---|---|---|
| Semua orang | `index.html` | Peta bola dunia → peta jalan, gerobak & toko asli, rute. Cari, favorit, lapor, Pro **wajib masuk** |
| Pembeli | (dialog Masuk di peta) | Masuk dengan Google + nomor HP |
| Pedagang | `pedagang/index.html` | Masuk dengan Google + nomor HP, lalu daftar lapak (menu, hari, jam buka-tutup) |
| Pedagang | `pedagang/dashboard.html` | Tombol ON/OFF, GPS ikut berjalan, menu, jadwal, statistik, profil |
| Admin (tersembunyi) | `ruang-tim/index.html` | Tidak ditautkan di mana pun. Hanya email di `ADMIN_EMAILS` (config.js) yang diterima |

## Akun demo (mode demo, tanpa server)

- Pembeli: pilih **Amelia** atau **Rania** di dialog Masuk
- Pedagang: **Mang Udin** (`basreng.udin@areaku.id`), Pak Arifin, Pak Ahmad
- Admin: `admin@areaku.id` di `ruang-tim/index.html`

Tes "titik ikut berjalan": buka peta di satu tab dan beranda pedagang di tab lain → ON → **Simulasi keliling**.

## Supaya online sungguhan

1. **Login Google asli**: buat OAuth Client ID (tipe Web) di Google Cloud Console → isi `GOOGLE_CLIENT_ID` di `assets/js/config.js` dan daftarkan domain web-mu di *Authorized JavaScript origins*.
2. **Data bersama semua HP**: buat proyek Supabase (atau numpang proyek lama, tabel berawalan `areaku_`), jalankan `supabase/schema.sql`, aktifkan provider Google di Authentication, lalu ganti isi fungsi `Store` di `assets/js/store.js` dengan query supabase-js. Verifikasi token Google & cek admin dilakukan di Supabase (RLS), bukan hanya di browser.
3. **Verifikasi nomor HP lewat SMS** butuh penyedia SMS berbayar (mis. Twilio via Supabase Phone Auth). Tanpa itu, nomor HP disimpan sebagai data profil.
4. **Hosting gratis**: GitHub Pages / Netlify / Vercel (web ini statis).

## Sumber data & peta

- Peta: MapLibre GL (bola dunia), ubin Esri World Street Map / World Imagery dan OpenStreetMap.
- Toko asli: OpenStreetMap (© kontributor OSM, ODbL) lewat Nominatim. Tiap toko punya tombol ke Google Maps.
- Rute jalan kaki: OSRM publik.

## Struktur

```
index.html                 peta pembeli
pedagang/index.html        masuk & daftar lapak
pedagang/dashboard.html    beranda pedagang
ruang-tim/                 panel admin (tersembunyi)
assets/js/config.js        pengaturan (Google Client ID, ADMIN_EMAILS)
assets/js/data.js          data gerobak & toko awal
assets/js/store.js         data + akun (ganti ke Supabase di sini)
assets/js/auth.js          masuk Google + nomor HP
assets/js/icons.js         ikon SVG
assets/js/fx.js            efek suara & musik (default mati)
assets/js/buyer.js         peta pembeli
assets/js/seller.js        beranda pedagang
assets/js/admin.js         panel admin
supabase/schema.sql        tabel & RLS untuk Supabase
```
