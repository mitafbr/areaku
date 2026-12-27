<p align="center">
  <img src="assets/img/logo.png" alt="Logo AREAKU" width="96">
</p>

<h1 align="center">AREAKU</h1>
<p align="center"><b>Radar usaha lokal di sekitarku</b><br>
Peta untuk menemukan gerobak keliling, PKL, dan pasar kaget yang sedang buka di dekatmu.</p>

<p align="center">
  <a href="https://mitafbr.github.io/areaku/"><b>Buka web AREAKU</b></a> ·
  <a href="#coba-dalam-1-menit">Coba dalam 1 menit</a> ·
  <a href="#fitur">Fitur</a> ·
  <a href="#jalankan-di-laptop">Jalankan di laptop</a>
</p>

---

## Masalah yang diselesaikan

Pedagang keliling seperti penjual cimol, leker, dan basreng sering pindah tempat. Pembeli harus menebak atau menanyakan posisi lewat WhatsApp, dan pedagang kehilangan pembeli karena lokasinya tidak diketahui. Dari wawancara tim kami dengan pedagang di sekitar UDINUS Semarang, ada pedagang yang pendapatannya turun sekitar 20% karena perpindahan lokasi.

AREAKU menampilkan posisi pedagang di peta. Pedagang cukup menekan **ON** saat mulai jualan, dan titiknya ikut berjalan selama ia berkeliling.

## Fitur

### Pembeli
- Peta dunia nyata: bola dunia saat diperkecil, peta jalan atau satelit saat diperbesar
- Gerobak & PKL terdaftar AREAKU dengan status **buka / tutup** otomatis sesuai jadwal mangkal
- Toko, warung, rumah makan, dan pasar asli di sekitar (data OpenStreetMap), masing-masing dengan tombol ke Google Maps
- Rute jalan kaki, jarak, dan perkiraan waktu
- Cari jajanan, simpan favorit, lapor lapak, dan Pro Pembeli (wajib masuk dulu)
- Masuk dengan akun Google + nomor HP

### Pedagang
- Daftar lapak: menu & harga, hari jualan, jam buka-tutup, tempat mangkal
- Saklar **ON / OFF** besar; saat ON, posisi GPS HP dikirim terus dan pin di peta pembeli ikut bergerak
- Statistik dilihat & difavoritkan, paket Pro Pedagang

### Tim (admin)
- Halaman tersembunyi, hanya email tim yang terdaftar yang bisa masuk
- Verifikasi pedagang baru, nonaktifkan lapak, kelola pengguna, laporan, sponsor & voucher

### Detail kecil
- Layar pembuka bergaya radar, pin yang berdenyut saat buka, animasi halus
- Efek suara & musik santai (mati dari awal, bisa dinyalakan)
- Ramah HP dan menghormati pengaturan *reduce motion*

## Coba dalam 1 menit

Buka **https://areaku.vercel.app** atau **https://mitafbr.github.io/areaku/**. Kamu bisa masuk dengan akun Google sendiri, atau pakai akun demo yang sudah berisi data contoh. Data disimpan di browser masing-masing, jadi aman dicoba.

| Peran | Cara masuk |
|---|---|
| Pembeli | Klik **Masuk** di peta → **Lanjutkan dengan Google**, atau buka **Coba akun demo** → **Amelia** |
| Pedagang | Klik **Untuk Pedagang** → **Masuk dengan akun Google** → **Coba akun demo** → **Mang Udin** |
| Tim | Khusus Gmail yang terdaftar di `ADMIN_EMAILS` |

Ingin melihat gerobak berjalan? Buka peta di satu tab, lalu di tab lain masuk sebagai Mang Udin → geser saklar ke **ON** → klik **Simulasi keliling**.

## Jalankan di laptop

Tidak perlu instalasi atau build.

1. Unduh repo ini (**Code → Download ZIP**) atau `git clone https://github.com/mitafbr/areaku.git`
2. Buka foldernya di **VS Code**
3. Pasang ekstensi **Live Server**, lalu klik kanan `index.html` → **Open with Live Server**

## Teknologi

| Bagian | Yang dipakai |
|---|---|
| Tampilan | HTML, CSS, JavaScript murni (tanpa framework) |
| Peta | [MapLibre GL JS](https://maplibre.org/) (bola dunia), Leaflet untuk peta kecil |
| Ubin peta | Esri World Street Map & World Imagery, OpenStreetMap |
| Data toko & pencarian tempat | OpenStreetMap lewat Nominatim |
| Rute jalan kaki | OSRM |
| Login | Google Identity Services + nomor HP |
| Database (tahap berikutnya) | Supabase, skema di `supabase/schema.sql` |
| Hosting | GitHub Pages |

## Struktur folder

```
index.html                 peta pembeli
pedagang/                  masuk, daftar lapak, beranda pedagang
ruang-tim/                 panel tim (tidak ditautkan dari halaman publik)
assets/js/config.js        pengaturan: Google Client ID, email tim
assets/js/data.js          data awal gerobak & toko
assets/js/store.js         data + akun (titik ganti ke Supabase)
assets/js/auth.js          masuk Google + nomor HP
assets/js/about.js         tombol Aplikasi: download APK & kontak
assets/js/buyer.js         logika peta pembeli
assets/js/seller.js        logika beranda pedagang
assets/js/admin.js         logika panel tim
assets/js/icons.js         ikon SVG
assets/js/fx.js            efek suara & musik
supabase/schema.sql        tabel & aturan keamanan (RLS)
```

## Aplikasi Android

Download **[AREAKU.apk](https://github.com/mitafbr/areaku/releases/latest/download/AREAKU.apk)** dari halaman Releases, atau lewat tombol **Aplikasi** di web. Isi aplikasinya sama dengan web, ditambah login Google native dan GPS untuk pedagang.

## Rencana berikutnya

- [ ] Data online bersama lewat Supabase (posisi pedagang real-time antar-HP)
- [ ] Verifikasi nomor HP lewat SMS
- [x] Aplikasi Android (Flutter), APK di halaman [Releases](https://github.com/mitafbr/areaku/releases/latest)
- [ ] Ulasan & foto dari pembeli

## Tim

Dikembangkan oleh mahasiswa Teknik Informatika, Universitas Dian Nuswantoro, Semarang.

| Peran | Nama |
|---|---|
| CEO & COO | Yunida Aulia Khoirun Nisa |
| CMO & CFO | Zahira Putri Rabiah |
| CTO, developer & desainer | Mita Febriyani |

## Kontak

- Email: [4Areaku@gmail.com](mailto:4Areaku@gmail.com)
- YouTube: [Areaku](https://www.youtube.com/@areaku-22)
- Instagram: [@4reaku](https://www.instagram.com/4reaku/)

## Sumber data & atribusi

- Data toko dan tempat © kontributor [OpenStreetMap](https://www.openstreetmap.org/copyright), lisensi ODbL
- Ubin peta © Esri, HERE, Garmin, Maxar, Earthstar Geographics, dan kontributor OpenStreetMap
- Data pedagang dalam mode demo adalah contoh. Jam buka dan harga belum tentu sama dengan kenyataan.
