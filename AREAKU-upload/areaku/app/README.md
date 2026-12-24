# AREAKU · Aplikasi Android (Flutter)

Isi aplikasi ini adalah web AREAKU (https://areaku.vercel.app), ditambah kemampuan native:

- **Login Google native**: Google melarang login di dalam WebView, jadi web memanggil aplikasi lewat `googleSignIn`.
- **GPS**: izin lokasi diminta otomatis untuk "lokasiku" dan tombol ON pedagang.
- **Tombol kembali** Android, **tarik ke bawah untuk refresh**, dan **layar offline** saat tidak ada internet.
- Tautan **Google Maps, Street View, WhatsApp, email, YouTube, Instagram** dibuka di aplikasinya masing-masing.
- **Ikon & layar pembuka** memakai logo AREAKU.

Karena isinya web, setiap kali web di-update di GitHub, aplikasi ikut ter-update tanpa perlu build APK baru.
Build APK baru hanya diperlukan kalau isi folder `lib/`, ikon, atau izin aplikasi berubah.

---

## APK dibuat otomatis oleh GitHub

Folder ini ada di repo `mitafbr/areaku` sebagai `app/`. Setiap kali isi `app/` berubah, workflow **Build APK** (`.github/workflows/build-apk.yml`) membangun `AREAKU.apk` dan menaruhnya di **Releases**. Tombol **Download APK** di web selalu mengunduh rilis terbaru.
Kamu bisa memantau prosesnya di tab **Actions** di repo. Untuk build ulang manual: **Actions → Build APK → Run workflow**.

Kunci tanda tangan ada di `android/keystore/areaku-debug.keystore`.
SHA-1 kunci itu (untuk OAuth client Android di Google Cloud):
`EE:F7:AB:C1:D7:E2:66:B0:3B:F2:F6:49:F1:EA:F2:11:28:55:2B:17`

Langkah di bawah ini hanya perlu kalau kamu mau menjalankan atau build di laptop sendiri.

## 1. Siapkan project (sekali saja)

1. Ekstrak folder ini ke `F:\CODINGAN\areaku_app`.
2. Buka folder itu di **VS Code** (File → Open Folder).
3. Double-click **`siapkan.bat`**, atau di Terminal VS Code ketik:
   ```
   flutter create --org id --project-name areaku --platforms android .
   flutter pub get
   dart run flutter_launcher_icons
   dart run flutter_native_splash:create
   ```
   Package aplikasi: **`id.areaku`**.

> Kalau `flutter pub get` bilang versi package tidak cocok, jalankan `flutter pub upgrade --major-versions`.

## 2. Tes di HP

1. Di HP (Infinix): **Setelan → Tentang ponsel →** ketuk **Nomor build** 7× → aktifkan **Opsi pengembang** → **USB debugging**.
2. Colok HP, izinkan debugging, lalu di terminal: `flutter run`

## 3. Aktifkan login Google di aplikasi

Login Google di Android butuh **OAuth client tipe Android** (terpisah dari yang Web).

1. Jalankan `flutter run` minimal sekali, lalu double-click **`ambil_sha1.bat`** dan salin deretan **SHA1**.
2. Google Cloud → project **AREAKU** → **Google Auth Platform → Clients → + Create client**
   - Application type: **Android**
   - Name: `AREAKU Android`
   - Package name: `id.areaku`
   - SHA-1 certificate fingerprint: tempel dari langkah 1
   - **Create**
3. Selesai. Web Client ID sudah terpasang di `lib/config.dart`, jadi tidak ada lagi yang perlu diisi.

> Laptop lain punya SHA-1 yang berbeda. Kalau build dari laptop lain, tambahkan juga SHA-1 laptop itu.

## 4. Build APK

Double-click **`build_apk.bat`**, atau ketik `flutter build apk --release`.
Hasilnya ada di file **`AREAKU.apk`** di folder ini.

## 5. Pasang tombol download di web (GitHub Releases)

Tombol **Download APK** di web mengarah ke
`https://github.com/mitafbr/areaku/releases/latest/download/AREAKU.apk`

1. Buka https://github.com/mitafbr/areaku → **Releases** (kanan) → **Create a new release**
2. **Choose a tag** → ketik `v1.0.0` → **Create new tag**
3. Title: `AREAKU 1.0.0`
4. Drag file **`AREAKU.apk`** ke kotak *Attach binaries*. Nama file harus persis `AREAKU.apk`.
5. **Publish release**

Rilis berikutnya: naikkan `version:` di `pubspec.yaml` (misal `1.0.1+2`), build lagi, lalu buat release `v1.0.1` dengan file bernama sama.
Ubah juga `APK_VERSION` di `assets/js/config.js` web supaya angka versi di web ikut berganti.

## Struktur

```
lib/main.dart          WebView, izin lokasi, tombol kembali, offline, buka tautan luar
lib/google_auth.dart   login Google native → dikirim ke web
lib/config.dart        alamat web, Web Client ID, warna
assets/branding/       ikon, logo, layar pembuka
android/app/src/main/AndroidManifest.xml   izin internet & lokasi, nama "AREAKU"
```

## Catatan

- GPS pedagang berjalan selama aplikasi terbuka. Pelacakan di latar belakang (layar mati) direncanakan di versi berikutnya.
- APK ini ditandatangani dengan kunci debug: cukup untuk dibagikan langsung, tapi belum untuk Play Store. Untuk Play Store perlu keystore rilis sendiri.
- Data masih mode demo dan tersimpan di HP masing-masing. Supaya data tersambung antar HP, pasang Supabase.
