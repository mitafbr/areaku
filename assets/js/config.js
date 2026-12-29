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

  // Hanya akun di daftar ini yang bisa membuka panel admin (alamatnya tidak ditautkan di mana pun).
  // Isinya sidik SHA-256 dari email huruf kecil, supaya email tim tidak terbaca di kode.
  // Membuat sidik baru, di Console browser:
  //   Store.sidik("nama@gmail.com").then(console.log)
  ADMIN_HASHES: [
    "699596438a53b3d67c258f33ea4c2805b6fd507c0580046b4d27ea6fdfbcb874",
    "0f708cb7fbff1249a42c70d224ce69e887307f42f57207272eb7087e0860f293",
    "070952e027fd7da247a3fef1eb4f0c230e7d7d6bf3e136fb77936c86ae9f825a",
    "0c1fc5907ecd73e6c7844d9d8ae440a8ad72026c4802e35b08bf37b24372362b"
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
