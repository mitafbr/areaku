// =====================================================================
// AREAKU · Data awal
// 1) VENDORS  : gerobak keliling dari wawancara tim AREAKU (cimol kentang,
//               leker, basreng). Lokasi mengikuti jadwal mangkal mereka;
//               saat pedagang menekan BUKA LAPAK, posisi GPS-nya yang dipakai.
//               Jam & harga masih perkiraan, cocokkan lagi dengan pedagangnya.
// 2) PLACES   : toko, warung, resto, pasar asli di sekitar UDINUS,
//               diambil dari OpenStreetMap (© kontributor OSM, lisensi ODbL).
//               Di peta ada tombol "Cari toko di area ini" untuk memuat
//               toko asli di kota mana pun.
// =====================================================================
(function () {
  // Titik mangkal (koordinat dari OpenStreetMap)
  const SPOT = {
    sdPendrikan: { place: "Depan SD N Pendrikan Kidul (dekat UDINUS)", lat: -6.97975, lng: 110.40814 },
    indraprasta: { place: "Taman Indraprasta", lat: -6.97905, lng: 110.40610 },
    diponegoro: { place: "Stadion Diponegoro", lat: -6.98965, lng: 110.43037 }
  };
  const at = (s, dLat, dLng) => ({ place: s.place, lat: +(s.lat + dLat).toFixed(6), lng: +(s.lng + dLng).toFixed(6) });
  const WEEKDAY = [1, 2, 3, 4, 5, 6]; // Senin–Sabtu (0 = Minggu)

  window.AREAKU_DATA = {
    VENDORS: [
      { id: "v1", name: "Cimol Kentang Pak Ahmad", owner: "Ahmad Suberno", email: "cimol.ahmad@areaku.id", password: "cimol123", phone: "",
        category: "gerobak", verified: true, suspended: false, pro: true, rating: 4.8, reviews: 64, views: 21, favs: 38,
        story: "Sudah 4 tahun mangkal di depan SD N Pendrikan Kidul.",
        slots: [Object.assign({ days: WEEKDAY, from: "06:30", to: "13:00" }, at(SPOT.sdPendrikan, -0.00006, -0.00012))],
        menu: [{ n: "Cimol kentang original", p: 5000, ok: true }, { n: "Cimol kentang keju", p: 7000, ok: true }, { n: "Cimol bumbu pedas", p: 10000, ok: true }] },
      { id: "v2", name: "Cimol Kentang Indraprasta", owner: "Anak Pak Ahmad", email: "cimol.indraprasta@areaku.id", password: "cimol123", phone: "",
        category: "gerobak", verified: true, suspended: false, pro: false, rating: 4.7, reviews: 29, views: 9, favs: 14,
        story: "Cabang keluarga Cimol Pak Ahmad, jualan di Taman Indraprasta.",
        slots: [Object.assign({ days: [0, 1, 2, 3, 4, 5, 6], from: "15:00", to: "21:00" }, at(SPOT.indraprasta, 0.00004, -0.00010))],
        menu: [{ n: "Cimol kentang original", p: 5000, ok: true }, { n: "Cimol kentang keju", p: 7000, ok: true }] },
      { id: "v3", name: "Leker Pak Arifin", owner: "Arifin", email: "leker.arifin@areaku.id", password: "leker123", phone: "",
        category: "gerobak", verified: true, suspended: false, pro: false, rating: 4.9, reviews: 112, views: 17, favs: 45,
        story: "Merantau sejak 1995, berjualan leker di Semarang sejak 1998.",
        slots: [Object.assign({ days: WEEKDAY, from: "06:30", to: "16:00" }, at(SPOT.sdPendrikan, -0.00008, 0.00014)),
                Object.assign({ days: [0], from: "06:00", to: "12:00" }, at(SPOT.diponegoro, 0.00030, 0.00010))],
        menu: [{ n: "Leker cokelat", p: 3000, ok: true }, { n: "Leker keju", p: 4000, ok: true }, { n: "Leker pisang cokelat keju", p: 6000, ok: true }] },
      { id: "v4", name: "Basreng Mang Udin", owner: "Mang Udin", email: "basreng.udin@areaku.id", password: "basreng123", phone: "",
        category: "gerobak", verified: true, suspended: false, pro: true, rating: 4.8, reviews: 87, views: 26, favs: 52,
        story: "Keliling antara SD N Pendrikan Kidul dan Taman Indraprasta.",
        slots: [Object.assign({ days: WEEKDAY, from: "06:30", to: "12:30" }, at(SPOT.sdPendrikan, -0.00016, -0.00004)),
                Object.assign({ days: [0, 1, 2, 3, 4, 5, 6], from: "15:30", to: "21:00" }, at(SPOT.indraprasta, -0.00006, 0.00016))],
        menu: [{ n: "Basreng original", p: 5000, ok: true }, { n: "Basreng pedas daun jeruk", p: 10000, ok: true }, { n: "Basreng level 5", p: 10000, ok: true }] },
      { id: "v5", name: "Cilok Mas Bagus", owner: "Bagus Prasetyo", email: "cilok.bagus@areaku.id", password: "cilok123", phone: "",
        category: "gerobak", verified: false, suspended: false, pro: false, rating: 0, reviews: 0, views: 3, favs: 1,
        story: "Pendaftar baru, menunggu verifikasi admin.",
        slots: [Object.assign({ days: [1, 2, 3, 4, 5], from: "13:00", to: "19:00" }, at(SPOT.indraprasta, 0.00060, 0.00080))],
        menu: [{ n: "Cilok kuah", p: 10000, ok: true }] }
    ],

    // [nama, jenis OSM, lat, lng, jam buka (format OSM), jalan]
    PLACES: [
      ["Goedang Angkringan", "restaurant", -6.979902, 110.40361, "", "Jalan Poncowolo Barat Raya"],
      ["Sederhana", "restaurant", -6.988054, 110.418214, "", "Jalan Pandanaran"],
      ["Griya Dahar Salem", "restaurant", -6.978333, 110.3971, "", "Jalan Amarta Raya"],
      ["Mie & Bihun Titee Mei Sin", "restaurant", -6.983179, 110.417757, "", "Jalan M.H. Thamrin"],
      ["Tahu Bakso Bu Ning", "restaurant", -6.97484, 110.399533, "", "Jalan Wiroto V"],
      ["Grand Wing Heng Hongkong Dimsum", "restaurant", -6.98544, 110.418667, "", "Jalan Seteran Serut"],
      ["Warung Bu Raharti", "restaurant", -6.982214, 110.416011, "", "Jalan Inspeksi Sekayu"],
      ["Warung Es Gempol", "restaurant", -6.98146, 110.416161, "", "Jalan Sekayu Masjid"],
      ["Soto Ayam", "restaurant", -6.983241, 110.414622, "", "Jalan Inspeksi Sekayu"],
      ["Kampung Nasi", "restaurant", -6.992031, 110.424565, "", "Jalan Erlangga Raya"],
      ["Depot 38", "restaurant", -6.977482, 110.418287, "Mo-Sa 07:00-16:00; Su 07:00-15:00", "Jalan Kelengan Kecil"],
      ["Rumah Makan Padang Kharisma", "restaurant", -6.981733, 110.397409, "", "Jalan Puspanjolo Barat Raya"],
      ["Masakan Padang Citra Rasa", "restaurant", -6.981079, 110.39877, "", "Jalan Jendral Sudirman"],
      ["Gudeg Abimanyu", "restaurant", -6.975183, 110.41289, "Mo-Su 05:30-14:00", "Jalan Abimanyu VII"],
      ["Mie Bangka", "restaurant", -6.980485, 110.417415, "Mo-Su 08:00-22:00", "Jalan MH. Thamrin"],
      ["Tahu Gimbal Mas Rendra", "restaurant", -6.991122, 110.423616, "", "Jalan Simpang Lima"],
      ["Toko Aneka Dejapas", "bakery", -6.985408, 110.407726, "", "Jalan Penaton"],
      ["Bakmi Jawa Pak Gareng", "restaurant", -6.980434, 110.42303, "", "Jalan Wotgandul Dalam"],
      ["Toko Oen", "restaurant", -6.973471, 110.420762, "", "Jalan Pemuda"],
      ["Soto Pak No", "fast_food", -6.994731, 110.405944, "", "Jalan Asrama Polisi Kalisari"],
      ["KFC", "fast_food", -6.98708, 110.417232, "", "Jalan M.H. Thamrin"],
      ["McDonald's", "fast_food", -6.986224, 110.414147, "24/7", "Jalan Pekunden Selatan"],
      ["Yoshinoya", "fast_food", -6.98564, 110.422696, "", "Jalan Gajah Mada"],
      ["Hasna Snack", "fast_food", -6.980874, 110.415176, "", "Jalan Sekayu Temenggungan"],
      ["Burger King", "fast_food", -6.98829, 110.418808, "", "Jalan Pandanaran"],
      ["Richeese Factory", "fast_food", -6.981265, 110.398137, "", "Jalan Jendral Sudirman"],
      ["Subway", "fast_food", -6.983508, 110.422167, "", "Jalan Gajah Mada"],
      ["Warung Makan Bu Kus", "fast_food", -6.991359, 110.405416, "", "Jalan Lemah Gempal V"],
      ["Panutz Cafe", "cafe", -6.993618, 110.412325, "Mo-Sa 10:00-17:00", "Jalan Dokter Kariadi"],
      ["Es Kuwut", "cafe", -6.970996, 110.398629, "", "Jalan Dworowati V"],
      ["Blue Coffee", "cafe", -6.984151, 110.417798, "", "Jalan M.H. Thamrin"],
      ["Warung Pecel Bu Mus", "cafe", -6.971021, 110.396687, "", "Jalan Jodipati Timur"],
      ["Teras Corner", "cafe", -6.976306, 110.419533, "", "Jalan Depok"],
      ["Sego Tumpuk", "cafe", -6.983513, 110.397763, "", "Jalan Puspanjolo Barat Raya"],
      ["Starbucks", "cafe", -6.984363, 110.408581, "", "Jalan MGR. Sugiopranoto"],
      ["Kelapa Muda Anton Jaya", "cafe", -6.981513, 110.397363, "", "Jalan Puspanjolo Barat Raya"],
      ["Los Kopi", "cafe", -6.984163, 110.414429, "", "Jalan Pekunden"],
      ["Kedai Kopi Old Kettle", "cafe", -6.979044, 110.405727, "", "Jalan Indraprasta"],
      ["Margo Redjo Roastery", "cafe", -6.984987, 110.398055, "Mo-Su 09:00-18:00", "Jalan Puspanjolo Tengah VII"],
      ["Pasar Bulu", "marketplace", -6.984168, 110.407676, "", "Jalan MGR Soegiyopranoto"],
      ["Pasar Karang Ayu", "marketplace", -6.981069, 110.394996, "", "Jalan Jendral Sudirman"],
      ["Pasar Surtikanti", "marketplace", -6.974698, 110.403994, "", "Jalan Surtikanti Raya"],
      ["Pasar Randusari", "marketplace", -6.98814, 110.413724, "", "Jalan Randusari"],
      ["Pasar Prembaen", "marketplace", -6.978706, 110.417533, "", "Jalan Prembaen"],
      ["Pasar Kokrosono", "marketplace", -6.975154, 110.402225, "", "Jalan Surtikanti Raya"],
      ["Pasar Johar", "marketplace", -6.972115, 110.424762, "", "Jalan K.H. Agus Salim"],
      ["Toko 97", "kiosk", -6.989144, 110.404087, "", "Jalan Suyodono"],
      ["Toko Mulyo", "kiosk", -6.989444, 110.40402, "", "Jalan Lemah Gempal IV A"],
      ["Toko Makmur", "kiosk", -6.98531, 110.405664, "", "Jalan Suyodono"],
      ["Toko Rajawali", "kiosk", -6.981669, 110.396128, "", "Jalan Jendral Sudirman"],
      ["Holland Bakery", "bakery", -6.985576, 110.411046, "", "Jalan Pandanaran"],
      ["Belin Bakery", "bakery", -6.979844, 110.397275, "", "Jalan Amarta II"],
      ["Roti Hajatan", "bakery", -6.981513, 110.415482, "", "Jalan Sekayu Masjid"],
      ["Swiss House", "bakery", -6.983665, 110.422201, "", "Jalan Gajah Mada"],
      ["Pasar Swalayan ADA", "supermarket", -6.982904, 110.404428, "", "Jalan MGR Soegiyopranoto"],
      ["Hypermart", "supermarket", -6.979127, 110.415826, "", "Jalan Sekayu Raya"],
      ["Carrefour", "supermarket", -6.982937, 110.412338, "", "Jalan Pemuda"],
      ["Super Indo", "supermarket", -6.975778, 110.421181, "", "Jalan KH. Wahid Hasyim"]
    ]
  };
})();
