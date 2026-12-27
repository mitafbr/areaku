// =====================================================================
// AREAKU · Konfigurasi
// MODE "demo": data disimpan di browser (localStorage), tanpa server.
// Untuk online sungguhan: isi SUPABASE_URL/ANON_KEY & GOOGLE_CLIENT_ID (lihat README).
// =====================================================================
window.AREAKU_CONFIG = {
  MODE: "demo",
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",
  TABLE_PREFIX: "areaku_",

  // Client ID OAuth dari Google Cloud Console (APIs & Services → Credentials).
  // Login lewat tombol resmi Google (di APK: login Google native).
  GOOGLE_CLIENT_ID: "326635688784-uh78f7a22mbpim9v5th4t7do0b8mk4mn.apps.googleusercontent.com",

  // Hanya email di daftar ini yang bisa membuka panel admin (alamatnya tidak ditautkan di mana pun).
  // Gmail tim AREAKU (huruf besar/kecil tidak berpengaruh).
  ADMIN_EMAILS: [
    "mitafbr02@gmail.com",
    "111202516168@mhs.dinus.ac.id",
    "nicholasdevin9@gmail.com",
    "4areaku@gmail.com"
  ],

  // Titik awal peta: sekitar Kampus UDINUS, Semarang
  DEFAULT_CENTER: [-6.9826, 110.4090],
  DEFAULT_RADIUS_KM: 1,

  // Demo: gerobak yang disimulasikan berjalan keliling saat buka (pedagang sungguhan memakai GPS HP)
  DEMO_ROAM: [],

  // Kontak & media sosial (tampil di menu "Aplikasi & kontak" dan halaman pedagang)
  CONTACT: {
    email: "4Areaku@gmail.com",
    youtube: { name: "Areaku", url: "https://www.youtube.com/@areaku-22" },
    instagram: { name: "@4reaku", url: "https://www.instagram.com/4reaku/" }
  },

  // APK Android: file "AREAKU.apk" di GitHub Releases. Link ini selalu menunjuk rilis terbaru.
  APK_URL: "https://github.com/mitafbr/areaku/releases/latest/download/AREAKU.apk",
  APK_VERSION: "1.0.0",

  PRICES: { proSeller: 15000, spotlightDay: 1000, proBuyer: 5000, proBuyer3: 12000 }
};
