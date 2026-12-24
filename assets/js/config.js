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
  // Kosong = mode demo (pilih akun demo). Diisi = tombol resmi "Sign in with Google".
  GOOGLE_CLIENT_ID: "",

  // Hanya email di daftar ini yang bisa membuka panel admin (alamatnya tidak ditautkan di mana pun).
  // Ganti dengan Gmail tim AREAKU.
  ADMIN_EMAILS: ["admin@areaku.id"],

  // Titik awal peta: sekitar Kampus UDINUS, Semarang
  DEFAULT_CENTER: [-6.9826, 110.4090],
  DEFAULT_RADIUS_KM: 1,

  // Demo: gerobak yang disimulasikan berjalan keliling saat buka (pedagang sungguhan memakai GPS HP)
  DEMO_ROAM: ["v4"],

  PRICES: { proSeller: 15000, spotlightDay: 1000, proBuyer: 5000, proBuyer3: 12000 }
};
