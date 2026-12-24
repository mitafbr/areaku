// =====================================================================
// AREAKU · pengaturan aplikasi
// =====================================================================

/// Halaman yang dibuka saat aplikasi dijalankan.
/// Isi aplikasi = web AREAKU, jadi setiap web di-update, aplikasi ikut ter-update.
const String kStartUrl = 'https://areaku.vercel.app/';

/// Alamat yang boleh dibuka DI DALAM aplikasi. Alamat lain (Google Maps, WhatsApp,
/// YouTube, Instagram, email) dibuka di aplikasinya masing-masing.
const List<String> kInternalHosts = ['areaku.vercel.app', 'mitafbr.github.io'];

/// Web Client ID dari Google Cloud (project AREAKU → Clients → "AREAKU Web").
/// Dipakai sebagai serverClientId untuk login Google di Android.
/// Untuk Android juga WAJIB ada OAuth client tipe "Android" dengan
/// package name `id.areaku` + SHA-1 laptopmu (lihat README).
const String kGoogleWebClientId =
    '326635688784-uh78f7a22mbpim9v5th4t7do0b8mk4mn.apps.googleusercontent.com';

/// Ditambahkan ke user agent supaya web tahu sedang dibuka dari aplikasi
/// (tombol "Download APK" disembunyikan, login lewat Google native).
const String kAppUserAgent = 'AreakuApp/1.0.0';

/// Warna merek (dari logo).
const int kMint = 0xFFABE0C4;
const int kSalmon = 0xFFD9707C;
const int kInk = 0xFF17322B;
