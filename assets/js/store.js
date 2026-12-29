// =====================================================================
// AREAKU · Lapisan data (Store) + utilitas tampilan (UI)
// MODE demo: data di localStorage browser. Untuk produksi, ganti isi fungsi
// Store dengan query supabase-js (lihat supabase/schema.sql); halaman tidak perlu diubah.
// =====================================================================
(function () {
  const C = window.AREAKU_CONFIG, DATA = window.AREAKU_DATA;
  const KEY = "areaku_db_v3", SESSION = "areaku_session_v3", FAV = "areaku_fav_v1";
  const SEED = {
    vendors: DATA.VENDORS,
    users: [
      { id: "u1", name: "Amelia", email: "amelia.jajan@gmail.com", phone: "+6285712345678", role: "buyer", pro: true, joined: "2026-11-02" },
      { id: "u2", name: "Rania", email: "rania.udinus@gmail.com", phone: "+6285798765432", role: "buyer", pro: false, joined: "2026-11-20" },
      { id: "u3", name: "Zabrina", email: "zabrina@gmail.com", phone: "+6281390001122", role: "buyer", pro: false, joined: "2026-12-01" }
    ],
    reports: [{ id: "r1", vendorId: "v2", reason: "Jam buka berbeda dengan info", by: "Rania", status: "baru", at: "2026-12-22 16:41" }],
    sponsors: [{ id: "s1", name: "Grosir Bumbu Jaya", pkg: "Mitra Lokal", fee: 100000, voucher: "Diskon Rp2.000 di lapak mitra", active: true }]
  };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.vendors) return d; } catch (e) {} return clone(SEED); };
  const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
  let db = load();
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const today = () => new Date().toDateString();

  // ---------- jadwal mangkal: posisi & status buka mengikuti hari/jam (kecuali pedagang sedang live GPS)
  const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const hm = (s) => +s.slice(0, 2) * 60 + +s.slice(3, 5);
  const dot = (s) => s.replace(":", ".");
  function applySchedule(v) {
    if (v.manualDay === today()) { v.note = v.open ? (v.live ? "Live dari GPS pedagang" : "Lokasi dari pedagang") : "Pedagang sudah tutup hari ini"; return v; }
    v.live = false;
    const slots = v.slots || []; if (!slots.length) { v.open = false; v.note = "Belum ada jadwal"; return v; }
    const d = new Date(), day = d.getDay(), min = d.getHours() * 60 + d.getMinutes();
    const cur = slots.find(s => s.days.includes(day) && min >= hm(s.from) && min < hm(s.to));
    const use = (s) => { v.lat = s.lat; v.lng = s.lng; v.place = s.place; v.hours = dot(s.from) + "–" + dot(s.to); };
    if (cur) { use(cur); v.open = true; v.note = `Mangkal di ${cur.place} sampai ${dot(cur.to)}`; return v; }
    for (let k = 0; k < 8; k++) {
      const dd = (day + k) % 7;
      const s = slots.filter(x => x.days.includes(dd) && (k > 0 || hm(x.from) > min)).sort((a, b) => hm(a.from) - hm(b.from))[0];
      if (s) { use(s); v.open = false; v.note = `Buka ${k === 0 ? "hari ini" : k === 1 ? "besok" : DAYS[dd]} ${dot(s.from)} di ${s.place}`; return v; }
    }
    v.open = false; return v;
  }
  const fresh = () => { db.vendors.forEach(applySchedule); return db; };

  // ---------- toko asli dari peta (OpenStreetMap)
  let places = DATA.PLACES.map((p, i) => ({ id: "p" + i, name: p[0], type: p[1], lat: p[2], lng: p[3], oh: p[4], road: p[5] }));
  const pkey = (p) => p.name.toLowerCase() + "|" + p.lat.toFixed(4) + "|" + p.lng.toFixed(4);
  const sess = () => { try { return JSON.parse(localStorage.getItem(SESSION)); } catch (e) { return null; } };

  const Store = {
    resetDemo() { db = clone(SEED); save(db); },
    refresh() { db = load(); },
    distanceKm(a, b) {
      const R = 6371, r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLng = (b[1] - a[1]) * r;
      const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLng / 2) ** 2;
      return 2 * R * Math.asin(Math.sqrt(h));
    },
    // ---------- akun (Google + nomor HP)
    signIn(p, role) {
      const email = p.email.toLowerCase(); let u = db.users.find(x => x.email.toLowerCase() === email);
      if (!u) { u = { id: uid("u"), name: p.name || email.split("@")[0], email, phone: "", role, pro: false, joined: new Date().toISOString().slice(0, 10) }; db.users.push(u); }
      if (p.picture) u.picture = p.picture;
      if (role === "seller" && u.role === "buyer") u.role = "seller";
      const v = db.vendors.find(x => x.email.toLowerCase() === email); if (v && !u.phone && v.phone) u.phone = v.phone;
      save(db); localStorage.setItem(SESSION, JSON.stringify({ uid: u.id, role })); return u;
    },
    user() { const s = sess(); return s ? db.users.find(u => u.id === s.uid) || null : null; },
    setPhone(phone) { const u = this.user(); if (!u) return; u.phone = phone; const v = this.me(); if (v) v.phone = phone; save(db); },
    logout() { localStorage.removeItem(SESSION); try { if (window.flutter_inappwebview) window.flutter_inappwebview.callHandler("googleSignOut"); } catch (e) {} },
    async sidik(e) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(e).trim().toLowerCase())); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); },
    async isAdminEmail(e) { return (!C.GOOGLE_CLIENT_ID && String(e).toLowerCase() === "admin@areaku.id") || (C.ADMIN_HASHES || []).includes(await this.sidik(e)); },
    // email sudah dicocokkan saat masuk (Auth), jadi di sini cukup melihat peran sesi
    isAdmin() { const s = sess(); return !!(s && s.role === "admin" && this.user()); },
    // ---------- pembeli
    publicVendors() { return fresh().vendors.filter(v => v.verified && !v.suspended); },
    vendor(id) { const v = db.vendors.find(x => x.id === id); return v && applySchedule(v); },
    addView(id) { const v = db.vendors.find(x => x.id === id); if (v) { v.views++; save(db); } },
    places() { return places; },
    place(id) { return places.find(p => p.id === id); },
    addPlaces(list) {
      const have = new Set(places.map(pkey)); let n = 0;
      list.forEach(p => { if (!have.has(pkey(p))) { places.push(Object.assign({ id: "p" + places.length }, p)); have.add(pkey(p)); n++; } });
      return n;
    },
    favorites() { try { return JSON.parse(localStorage.getItem(FAV)) || []; } catch (e) { return []; } },
    toggleFavorite(id) {
      let f = this.favorites(); const has = f.includes(id);
      if (has) f = f.filter(x => x !== id); else { if (f.length >= 3 && !this.buyerPro()) return { ok: false, msg: "Favorit gratis maksimal 3. Pro Pembeli Rp5.000/bulan untuk favorit tanpa batas." }; f.push(id); }
      try { localStorage.setItem(FAV, JSON.stringify(f)); } catch (e) {}
      const v = db.vendors.find(x => x.id === id); if (v) { v.favs += has ? -1 : 1; save(db); }
      return { ok: true, fav: !has };
    },
    buyerPro() { const u = this.user(); return !!(u && u.pro); },
    setBuyerPro(on) { const u = this.user(); if (u) { u.pro = on; save(db); } },
    report(vendorId, reason) { const u = this.user(); db.reports.unshift({ id: uid("r"), vendorId, reason, by: u ? u.name : "Pembeli", status: "baru", at: new Date().toLocaleString("id-ID") }); save(db); },
    // ---------- pedagang
    me() { const u = this.user(); if (!u) return null; const v = db.vendors.find(x => x.email.toLowerCase() === u.email.toLowerCase()); return v ? applySchedule(v) : null; },
    createVendor(f) {
      const u = this.user(); if (!u) return null;
      const v = { id: uid("v"), name: f.shop, owner: u.name, email: u.email, phone: u.phone, category: f.category, verified: false, suspended: false, pro: false,
        open: false, lat: C.DEFAULT_CENTER[0], lng: C.DEFAULT_CENTER[1], place: f.place || "", hours: "", rating: 0, reviews: 0, views: 0, favs: 0,
        slots: [{ days: f.days, from: f.from, to: f.to, place: f.place || "Lokasi mangkal", lat: C.DEFAULT_CENTER[0], lng: C.DEFAULT_CENTER[1] }],
        menu: f.menu };
      u.role = "seller"; db.vendors.push(v); save(db); return v;
    },
    updateMe(patch) { const v = db.vendors.find(x => x.id === (this.me() || {}).id); if (!v) return; Object.assign(v, patch); save(db); return applySchedule(v); },
    setOpen(open, lat, lng) {
      const v = db.vendors.find(x => x.id === (this.me() || {}).id); if (!v) return;
      v.open = open; v.live = open && lat != null; v.manualDay = today(); if (lat != null) { v.lat = lat; v.lng = lng; v.place = "Lokasi GPS pedagang"; }
      v.lastSeen = new Date().toISOString(); save(db); return v;
    },
    // posisi baru saat gerobak berjalan (dipanggil berkala dari GPS HP pedagang)
    moveMe(lat, lng) { const v = db.vendors.find(x => x.id === (this.me() || {}).id); if (!v || !v.open) return; v.lat = lat; v.lng = lng; v.live = true; v.lastSeen = new Date().toISOString(); save(db); return v; },
    // ---------- admin
    all() { return fresh(); },
    adminUpdateVendor(id, patch) { const v = db.vendors.find(x => x.id === id); if (v) { if ("open" in patch) v.manualDay = today(); Object.assign(v, patch); save(db); } },
    adminDeleteVendor(id) { db.vendors = db.vendors.filter(v => v.id !== id); save(db); },
    adminUpdateUser(id, patch) { const u = db.users.find(x => x.id === id); if (u) { Object.assign(u, patch); save(db); } },
    adminDeleteUser(id) { db.users = db.users.filter(u => u.id !== id); save(db); },
    adminResolveReport(id, status) { const r = db.reports.find(x => x.id === id); if (r) { r.status = status; save(db); } },
    adminAddSponsor(s) { db.sponsors.push(Object.assign({ id: uid("s"), active: true }, s)); save(db); },
    adminUpdateSponsor(id, patch) { const s = db.sponsors.find(x => x.id === id); if (s) { Object.assign(s, patch); save(db); } },
    adminDeleteSponsor(id) { db.sponsors = db.sponsors.filter(s => s.id !== id); save(db); },
    revenue() {
      const P = C.PRICES; const proSellers = db.vendors.filter(v => v.pro && !v.suspended).length; const proBuyers = db.users.filter(u => u.pro).length;
      const spons = db.sponsors.filter(s => s.active).reduce((a, s) => a + Number(s.fee || 0), 0);
      return { proSellers, proBuyers, total: proSellers * P.proSeller + proBuyers * P.proBuyer + spons, spons };
    }
  };

  // ---------- utilitas tampilan bersama
  const OH_DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  window.UI = {
    rp: (n) => "Rp" + Number(n || 0).toLocaleString("id-ID"),
    km: (k) => k < 1 ? Math.round(k * 1000) + " m" : k.toFixed(1).replace(".", ",") + " km",
    esc: (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
    toast(msg, ic) {
      let t = document.getElementById("toast");
      if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
      t.innerHTML = (ic && window.ICON ? ICON(ic, 18) : "") + "<span></span>"; t.lastChild.textContent = msg;
      t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2800);
    },
    // jenis lapak AREAKU (ikon dari icons.js)
    CAT: { gerobak: { label: "Gerobak keliling", ic: "gerobak", cls: "mint" }, pkl: { label: "PKL / kaki lima", ic: "pkl", cls: "salmon" }, pasar: { label: "Pasar kaget", ic: "pasar_kaget", cls: "sage" } },
    // jenis toko asli → kelompok filter
    PLACE: {
      restaurant: { label: "Rumah makan", ic: "resto", grp: "kuliner" }, fast_food: { label: "Cepat saji", ic: "cepat_saji", grp: "kuliner" },
      cafe: { label: "Kafe & kedai", ic: "kafe", grp: "kuliner" }, bakery: { label: "Roti & kue", ic: "roti", grp: "kuliner" },
      food_court: { label: "Pujasera", ic: "resto", grp: "kuliner" }, marketplace: { label: "Pasar", ic: "pasar", grp: "pasar" },
      kiosk: { label: "Kios & warung", ic: "kios", grp: "kios" }, convenience: { label: "Minimarket", ic: "kios", grp: "kios" },
      supermarket: { label: "Swalayan", ic: "swalayan", grp: "kios" }
    },
    // buka/tutup dari jam OSM ("24/7", "Mo-Sa 07:00-16:00; Su 07:00-15:00"); null = belum diketahui
    ohOpen(oh) {
      if (!oh) return null; if (oh.trim() === "24/7") return true;
      const d = new Date(), day = d.getDay(), min = d.getHours() * 60 + d.getMinutes(); let known = false, open = false;
      oh.split(";").forEach(rule => {
        const m = rule.trim().match(/^([A-Za-z,\- ]+)\s+(\d{2}):(\d{2})-(\d{2}):(\d{2})$/); if (!m) return; known = true;
        const inDay = m[1].split(",").some(part => { const [a, b] = part.trim().split("-"); const ia = OH_DAYS.indexOf(a), ib = OH_DAYS.indexOf(b || a);
          return ia >= 0 && ib >= 0 && (ia <= ib ? day >= ia && day <= ib : day >= ia || day <= ib); });
        if (inDay && min >= +m[2] * 60 + +m[3] && min < +m[4] * 60 + +m[5]) open = true;
      });
      return known ? open : null;
    },
    ohText: (oh) => !oh ? "" : oh === "24/7" ? "Buka 24 jam" : oh.replace(/Mo/g, "Sen").replace(/Tu/g, "Sel").replace(/We/g, "Rab").replace(/Th/g, "Kam").replace(/Fr/g, "Jum").replace(/Sa/g, "Sab").replace(/Su/g, "Min").replace(/:/g, "."),
    // muat toko asli di area peta (OpenStreetMap Nominatim, gratis; 1 permintaan/detik)
    async fetchPlaces(w, s, e, n, onStep) {
      const types = ["restaurant", "fast_food", "cafe", "marketplace", "bakery", "convenience"], out = [];
      for (let i = 0; i < types.length; i++) {
        if (onStep) onStep(i, types.length);
        try {
          const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&q=[${types[i]}]&viewbox=${w},${n},${e},${s}&bounded=1&limit=40&extratags=1&addressdetails=1&accept-language=id`);
          (await r.json()).forEach(x => x.name && out.push({ name: x.name, type: UI.PLACE[x.type] ? x.type : types[i], lat: +x.lat, lng: +x.lon,
            oh: (x.extratags && x.extratags.opening_hours) || "", road: (x.address && (x.address.road || x.address.suburb)) || "" }));
        } catch (err) {}
        await new Promise(r => setTimeout(r, 1100));
      }
      return out;
    },
    // tautan Google Maps asli
    gmaps: (lat, lng) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    gmapsPlace: (name, lat, lng) => `https://www.google.com/maps/search/${encodeURIComponent(name)}/@${lat},${lng},19z`,
    gmapsDir: (from, lat, lng, mode) => `https://www.google.com/maps/dir/?api=1${from ? `&origin=${from[0]},${from[1]}` : ""}&destination=${lat},${lng}&travelmode=${mode || "walking"}`,
    streetView: (lat, lng) => `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`,
    async reverse(lat, lng) {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&accept-language=id`);
      if (!r.ok) throw new Error("reverse gagal"); return r.json();
    },
    async geocode(q, near) {
      const vb = near ? `&viewbox=${near[1] - .3},${near[0] + .3},${near[1] + .3},${near[0] - .3}` : "";
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=id${vb}&q=${encodeURIComponent(q)}`);
      if (!r.ok) throw new Error("cari gagal"); return r.json();
    },
    // rute jalan kaki mengikuti jalan (OSRM publik); null jika gagal
    async walkRoute(a, b) {
      try { const r = await fetch(`https://router.project-osrm.org/route/v1/foot/${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`); const j = await r.json();
        return j.routes && j.routes[0] ? { coords: j.routes[0].geometry.coordinates, dist: j.routes[0].distance, dur: j.routes[0].duration } : null; } catch (e) { return null; }
    },
    // sumber peta dasar (gratis, tanpa API key). maxzoom 18: di atasnya diperbesar, bukan "Map data not yet available"
    TILES: {
      jalan: { label: "Peta jalan", url: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"], attr: "Peta © Esri, HERE, Garmin, © OpenStreetMap" },
      satelit: { label: "Satelit", url: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"], attr: "Citra © Esri, Maxar, Earthstar Geographics",
        over: ["https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}", "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"] },
      osm: { label: "Detail (OSM)", url: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"], attr: "© OpenStreetMap" }
    },
    // peta Leaflet kecil (dashboard pedagang & admin)
    baseMap(map, start) {
      const T = UI.TILES, opt = (a) => ({ maxZoom: 20, maxNativeZoom: 18, attribution: a, noWrap: true });
      const layers = { jalan: L.tileLayer(T.jalan.url[0], opt(T.jalan.attr)), satelit: L.layerGroup([L.tileLayer(T.satelit.url[0], opt(T.satelit.attr))].concat(T.satelit.over.map(u => L.tileLayer(u, opt(""))))), osm: L.tileLayer(T.osm.url[0], Object.assign(opt(T.osm.attr), { maxNativeZoom: 19 })) };
      map.setMinZoom(4); map.setMaxBounds([[-85, -180], [85, 180]]);
      let cur = null; const set = (k) => { if (!layers[k]) k = "jalan"; if (cur) map.removeLayer(layers[cur]); layers[k].addTo(map); cur = k; };
      set(start || "jalan"); return { set, get: () => cur, layers };
    },
    pinHTML(v, big) {
      const c = !v.open ? "closed" : UI.CAT[v.category].cls;
      return `<div class="pin ${c}${big ? " is-big" : ""}${v.pro && v.open ? " is-pro" : ""}${v.open ? " is-live" : ""}"><svg class="pin-shape" viewBox="0 0 40 52" aria-hidden="true"><path d="M20 50.5C20 50.5 37 34.6 37 20.5A17 17 0 0 0 3 20.5C3 34.6 20 50.5 20 50.5Z"/><circle cx="20" cy="20.5" r="12.5"/></svg><span class="pin-ic">${ICON(UI.CAT[v.category].ic, big ? 22 : 18)}</span></div>`;
    },
    pinIcon(v, big) { const w = big ? 50 : 40, h = Math.round(w * 1.3); return L.divIcon({ className: "", iconSize: [w, h], iconAnchor: [w / 2, h - 1], html: UI.pinHTML(v, big) }); }
  };
  UI.LAYERS = Object.fromEntries(Object.entries(UI.TILES).map(([k, t]) => [k, { label: t.label }]));
  window.Store = Store;
})();
