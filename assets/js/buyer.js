// AREAKU · Peta pembeli (MapLibre GL: bola dunia saat zoom out, peta jalan saat zoom in)
(function () {
  const C = window.AREAKU_CONFIG, T = UI.TILES, $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, wide = () => innerWidth > 820;
  let savedLayer = null; try { savedLayer = localStorage.getItem("areaku_layer"); } catch (e) {}
  const st = { pos: C.DEFAULT_CENTER.slice(), radius: C.DEFAULT_RADIUS_KM, cat: "semua", onlyOpen: false, q: "", sel: null, layer: T[savedLayer] ? savedLayer : "jalan" };
  const LL = (lat, lng) => [lng, lat];
  paintIcons();

  // ---------- peta dasar: 3 pilihan gratis. Label satelit baru muncul saat cukup dekat (tidak raksasa di bola dunia)
  const ras = (tiles, attr) => ({ type: "raster", tiles, tileSize: 256, maxzoom: 18, attribution: attr });
  const LAYER_IDS = { jalan: ["jalan"], satelit: ["satelit", "satRoad", "satName"], osm: ["osm"] };
  const vis = (id) => ({ visibility: LAYER_IDS[st.layer].includes(id) ? "visible" : "none" });
  const map = new maplibregl.Map({
    container: "map", maxZoom: 20, minZoom: .8, attributionControl: { compact: true },
    center: reduce ? LL(...st.pos) : [112, -4], zoom: reduce ? 16 : 1.3,
    style: {
      version: 8, projection: { type: "globe" },
      sky: { "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 5, 1, 7, 0] },
      sources: { jalan: ras(T.jalan.url, T.jalan.attr), satelit: ras(T.satelit.url, T.satelit.attr), satRoad: ras([T.satelit.over[0]], ""), satName: ras([T.satelit.over[1]], ""), osm: Object.assign(ras(T.osm.url, T.osm.attr), { maxzoom: 19 }) },
      layers: [{ id: "bg", type: "background", paint: { "background-color": "#cfe5ec" } },
        { id: "jalan", type: "raster", source: "jalan", layout: vis("jalan") }, { id: "satelit", type: "raster", source: "satelit", layout: vis("satelit") },
        { id: "satRoad", type: "raster", source: "satRoad", minzoom: 9, layout: vis("satRoad") }, { id: "satName", type: "raster", source: "satName", minzoom: 6, layout: vis("satName") },
        { id: "osm", type: "raster", source: "osm", layout: vis("osm") }]
    }
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "bottom-right");
  map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-right");
  const basePad = () => wide() ? { top: 90, bottom: 10, left: $("panel").classList.contains("min") ? 0 : 400, right: 70 } : { top: 84, bottom: 164, left: 0, right: 0 };
  map.setPadding(basePad()); addEventListener("resize", () => map.setPadding(basePad()));
  // kamera yang memperlihatkan seluruh lingkaran radius (semua "tempat di sekitarmu" terlihat)
  const radiusCam = () => {
    const [la, ln] = st.pos, dLa = st.radius / 111.32, dLn = st.radius / (111.32 * Math.cos(la * Math.PI / 180));
    const c = map.cameraForBounds([[ln - dLn, la - dLa], [ln + dLn, la + dLa]], { padding: 24 });
    return { center: LL(la, ln), zoom: Math.min(17, Math.max(13, c && c.zoom ? c.zoom : 16)) };
  };
  const pad = () => Object.assign(basePad(), wide() && st.sel ? { right: 470 } : {});

  // radius & rute
  function circle(lat, lng, km) {
    const pts = [], dLat = km / 110.574, dLng = km / (111.32 * Math.cos(lat * Math.PI / 180));
    for (let i = 0; i <= 64; i++) { const a = i / 64 * 2 * Math.PI; pts.push([lng + dLng * Math.cos(a), lat + dLat * Math.sin(a)]); }
    return { type: "Feature", geometry: { type: "Polygon", coordinates: [pts] } };
  }
  const setData = (id, d) => { const s = map.getSource(id); if (s) s.setData(d); };
  const hideSplash = () => { $("splash").classList.add("out"); };
  setTimeout(hideSplash, 7000);
  map.on("load", () => {
    map.addSource("radius", { type: "geojson", data: circle(...st.pos, st.radius) });
    map.addLayer({ id: "radius-fill", type: "fill", source: "radius", paint: { "fill-color": "#d9707c", "fill-opacity": .06 } });
    map.addLayer({ id: "radius-line", type: "line", source: "radius", paint: { "line-color": "#d9707c", "line-width": 1.5, "line-dasharray": [3, 3] } });
    map.addSource("route", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({ id: "route-case", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#fff", "line-width": 10 } });
    map.addLayer({ id: "route", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#2f6fe0", "line-width": 6 } });
    hideSplash(); render();
    if (!reduce) setTimeout(() => { FX.whoosh(); map.flyTo(Object.assign(radiusCam(), { duration: 3600, essential: true })); }, 400);
    try { if (!localStorage.getItem("areaku_tips")) setTimeout(() => $("tips").hidden = false, 4200); } catch (e) {}
  });
  const tipsDone = () => { if ($("tips").hidden) return; $("tips").hidden = true; try { localStorage.setItem("areaku_tips", "1"); } catch (e) {} };
  $("tipsOk").onclick = () => { tipsDone(); FX.click(); };

  // ---------- penanda (disimpan per id, jadi bisa bergerak halus saat gerobak berjalan)
  let markerHit = 0;
  const MK = new Map();
  const el = (cls, html) => { const d = document.createElement("div"); d.className = cls; if (html) d.innerHTML = html; return d; };
  const radar = new maplibregl.Marker({ element: el("mk-wrap", '<div class="radar"></div>'), opacityWhenCovered: "0" }).setLngLat(LL(...st.pos)).addTo(map);
  const me = new maplibregl.Marker({ element: el("mk-wrap", '<div class="me-dot"></div>'), opacityWhenCovered: "0" }).setLngLat(LL(...st.pos)).addTo(map);
  function glide(m, to) {
    const from = m.getLngLat(); if (Math.abs(from.lng - to[0]) + Math.abs(from.lat - to[1]) < 1e-7) return;
    if (reduce || Math.abs(from.lng - to[0]) + Math.abs(from.lat - to[1]) > .05) return m.setLngLat(to);
    const t0 = performance.now(), d = 900;
    const step = (t) => { const k = Math.min(1, (t - t0) / d), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; m.setLngLat([from.lng + (to[0] - from.lng) * e, from.lat + (to[1] - from.lat) * e]); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function upsert(id, html, pos, z, off) {
    let m = MK.get(id);
    if (!m) {
      const e = el("mk"); e.addEventListener("click", (ev) => { ev.stopPropagation(); markerHit = Date.now(); FX.pop(); select(id, false); });
      m = { mk: new maplibregl.Marker({ element: e, anchor: "bottom", opacityWhenCovered: "0" }).setLngLat(pos).addTo(map), html: "" }; MK.set(id, m);
    } else glide(m.mk, pos);
    if (m.html !== html) { m.mk.getElement().innerHTML = html; m.html = html; }
    m.mk.getElement().style.zIndex = z; m.seen = true;
    const o = off || [0, 0]; if (!m.off || m.off[0] !== o[0] || m.off[1] !== o[1]) { m.mk.setOffset(o); m.off = o; }
  }
  const placeHTML = (p, big) => `<div class="ppin ${UI.PLACE[p.type].grp}${big ? " big" : ""}${UI.ohOpen(p.oh) === false ? " shut" : ""}">${ICON(UI.PLACE[p.type].ic, 17)}</div>`;

  // ---------- simulasi gerobak keliling (demo). Pedagang sungguhan: posisi dari GPS HP lewat dashboard.
  const roam = {};
  async function roamStart(v) {
    if (roam[v.id] || reduce) return; const spots = (v.slots || []).map(s => [s.lat, s.lng]); if (spots.length < 2) return;
    roam[v.id] = { path: null, i: 0, dir: 1 };
    const r = await UI.walkRoute(spots[0], spots[1]); roam[v.id].path = r ? r.coords : [LL(...spots[0]), LL(...spots[1])];
    roam[v.id].i = roam[v.id].path.findIndex(c => Math.abs(c[1] - v.lat) + Math.abs(c[0] - v.lng) < .0006); if (roam[v.id].i < 0) roam[v.id].i = 0;
  }
  setInterval(() => {
    Object.entries(roam).forEach(([id, r]) => {
      const v = Store.vendor(id); if (!r.path || !v || !v.open || v.live) return;
      r.i += r.dir; if (r.i >= r.path.length - 1 || r.i <= 0) r.dir *= -1; r.pos = r.path[Math.max(0, Math.min(r.path.length - 1, r.i))];
      const m = MK.get(id); if (m) glide(m.mk, r.pos);
    });
  }, 1500);
  const posOf = (v) => roam[v.id] && roam[v.id].pos && v.open && !v.live ? [roam[v.id].pos[1], roam[v.id].pos[0]] : [v.lat, v.lng];

  // ---------- filter
  const cats = [["semua", "Semua", ""], ["areaku", "Gerobak & PKL", "gerobak"], ["kuliner", "Kuliner", "resto"], ["pasar", "Pasar", "pasar"], ["kios", "Kios & toko", "kios"]];
  $("chips").innerHTML = cats.map(([k, l, ic]) => `<button class="chip" type="button" data-k="${k}" aria-pressed="${k === "semua"}">${ic ? ICON(ic, 16) : ""}${l}</button>`).join("");
  $("chips").onclick = (e) => { const b = e.target.closest(".chip"); if (!b) return; FX.click(); st.cat = b.dataset.k; [...$("chips").children].forEach(c => c.setAttribute("aria-pressed", c === b)); render(); };
  $("radius").oninput = (e) => { st.radius = +e.target.value; $("radiusOut").textContent = UI.km(st.radius); render(); };
  $("onlyOpen").onclick = (e) => { FX.click(); st.onlyOpen = !st.onlyOpen; e.currentTarget.setAttribute("aria-checked", st.onlyOpen); render(); };

  const match = (txt) => !st.q || txt.toLowerCase().includes(st.q);
  function vendors() {
    return Store.publicVendors().map(v => { const p = posOf(v); return Object.assign({}, v, { kind: "v", lat: p[0], lng: p[1], km: Store.distanceKm(st.pos, p) }); })
      .filter(v => (st.cat === "semua" || st.cat === "areaku") && (!st.onlyOpen || v.open) && match(v.name + " " + v.menu.map(m => m.n).join(" ")));
  }
  function placesAll() {
    return Store.places().map(p => Object.assign({}, p, { kind: "p", open: UI.ohOpen(p.oh), km: Store.distanceKm(st.pos, [p.lat, p.lng]) }))
      .filter(p => UI.PLACE[p.type] && (st.cat === "semua" || st.cat === UI.PLACE[p.type].grp) && (!st.onlyOpen || p.open === true) && match(p.name + " " + UI.PLACE[p.type].label));
  }
  const status = (open) => open === null ? '<span class="pill">Cek jam</span>' : `<span class="pill ${open ? "open" : "closed"}">${open ? "Buka" : "Tutup"}</span>`;
  const rowV = (x) => `<li><button class="item${st.sel === x.id ? " on" : ""}${x.open ? "" : " closed"}" type="button" data-id="${x.id}">
      <span class="thumb ${UI.CAT[x.category].cls}">${ICON(UI.CAT[x.category].ic, 24)}</span>
      <span><h3>${UI.esc(x.name)}${x.pro ? '<span class="pill pro">PRO</span>' : ""}${x.live || (roam[x.id] && x.open) ? '<span class="pill live">Keliling</span>' : ""}</h3><p>${x.rating ? "★ " + String(x.rating).replace(".", ",") + " · " : ""}${UI.esc(x.note || x.hours)}</p></span>
      <span class="meta">${UI.km(x.km)}${status(x.open)}</span></button></li>`;
  const rowP = (x) => `<li><button class="item real${st.sel === x.id ? " on" : ""}" type="button" data-id="${x.id}">
      <span class="thumb place ${UI.PLACE[x.type].grp}">${ICON(UI.PLACE[x.type].ic, 20)}</span>
      <span><h3>${UI.esc(x.name)}</h3><p>${UI.PLACE[x.type].label}${x.road ? " · " + UI.esc(x.road) : ""}</p></span>
      <span class="meta">${UI.km(x.km)}${status(x.open)}</span></button></li>`;

  let lastOpen = null;
  function render() {
    const vs = vendors(), ps = placesAll();
    const nv = vs.filter(v => v.km <= st.radius).sort((a, b) => (b.open - a.open) || ((b.pro && b.open) - (a.pro && a.open)) || a.km - b.km);
    const np = ps.filter(p => p.km <= st.radius).sort((a, b) => a.km - b.km).slice(0, 60);
    const openV = nv.filter(x => x.open).length;
    $("count").textContent = `${nv.length + np.length} tempat di sekitarmu`; $("panelCount").textContent = `${nv.length + np.length} tempat`;
    $("sub").textContent = `${openV} gerobak buka · ${np.length} toko & warung · radius ${UI.km(st.radius)}`;
    $("list").innerHTML = (nv.length ? `<li class="sec"><span>Gerobak & PKL di AREAKU</span><span>${openV} buka</span></li>` + nv.map(rowV).join("") : "") +
      (np.length ? `<li class="sec"><span>Toko & warung di peta</span><span>${np.length}</span></li>` + np.map(rowP).join("") : "") ||
      `<li class="empty">${st.q ? `Tidak ada yang cocok dengan “${UI.esc(st.q)}”.<br>Tekan <b>Enter</b> untuk mencarinya sebagai tempat.` : "Belum ada tempat yang cocok di sekitar sini.<br>Perbesar radius atau ganti kategori."}</li>`;
    MK.forEach(m => m.seen = false);
    if (map.getZoom() >= 12) ps.forEach(p => upsert(p.id, placeHTML(p, st.sel === p.id), LL(p.lat, p.lng), st.sel === p.id ? 4 : 1));
    // gerobak yang mangkal di titik yang sama: dijajarkan sedikit supaya pinnya tidak bertumpuk
    const groups = []; vs.forEach(v => { const g = groups.find(g => Math.abs(g.lat - v.lat) < 0.0003 && Math.abs(g.lng - v.lng) < 0.0003); if (g) g.ids.push(v.id); else groups.push({ lat: +v.lat, lng: +v.lng, ids: [v.id] }); });
    const offOf = (v) => { const g = groups.find(g => g.ids.includes(v.id)); if (g.ids.length < 2) return [0, 0]; const i = g.ids.indexOf(v.id); return [Math.round((i - (g.ids.length - 1) / 2) * 44), 0]; };
    vs.forEach(v => { upsert(v.id, UI.pinHTML(v, st.sel === v.id), LL(v.lat, v.lng), st.sel === v.id ? 6 : 3, offOf(v)); if (v.open && C.DEMO_ROAM && C.DEMO_ROAM.includes(v.id)) roamStart(v); });
    MK.forEach((m, id) => { if (!m.seen) { m.mk.remove(); MK.delete(id); } });
    me.setLngLat(LL(...st.pos)); radar.setLngLat(LL(...st.pos)); setData("radius", circle(...st.pos, st.radius));
    // kabar: gerobak yang baru saja buka
    const nowOpen = new Set(vs.filter(v => v.open).map(v => v.id));
    if (lastOpen) nowOpen.forEach(id => { if (!lastOpen.has(id)) { const v = Store.vendor(id); UI.toast(`${v.name} baru buka di dekatmu!`, "gerobak"); FX.chime(); } });
    lastOpen = nowOpen;
    if (st.sel) detail();
  }
  let band = null;
  map.on("zoomend", () => { const b = map.getZoom() >= 12; if (b !== band) { band = b; render(); } $("btnArea").hidden = map.getZoom() < 13; radar.getElement().style.display = map.getZoom() < 12 ? "none" : ""; });
  $("list").onclick = (e) => { const b = e.target.closest(".item"); if (b) { FX.pop(); select(b.dataset.id, true); } };

  const item = (id) => id && id[0] === "p" ? Store.place(id) : Store.vendor(id);
  function select(id, fly) {
    st.sel = id; const x = item(id); if (!x) return; tipsDone();
    if (id[0] === "v") Store.addView(id);
    const p = id[0] === "v" ? posOf(x) : [x.lat, x.lng];
    if (fly) map.flyTo({ center: LL(...p), zoom: Math.max(map.getZoom(), 17), duration: reduce ? 0 : 900, padding: pad() });
    if (!wide()) setSheet(false);
    render();
  }

  function detail() {
    const id = st.sel, box = $("detail"), x = item(id);
    if (!x) { box.hidden = true; document.body.classList.remove("has-detail"); return; }
    const p = id[0] === "v" ? posOf(x) : [x.lat, x.lng];
    const km = Store.distanceKm(st.pos, p), walk = Math.max(1, Math.round(km * 1000 / 75));
    const gm = `<div class="acts"><a class="btn small" style="flex:1" href="${UI.gmapsDir(st.pos, p[0], p[1])}" target="_blank" rel="noopener">${ICON("route", 16)}Rute di Google Maps</a><a class="btn small" href="${UI.streetView(p[0], p[1])}" target="_blank" rel="noopener">${ICON("eye", 16)}Street View</a></div>`;
    box.hidden = false; document.body.classList.add("has-detail");
    if (id[0] === "p") {
      const P = UI.PLACE[x.type], open = UI.ohOpen(x.oh);
      box.innerHTML = `
        <header><span class="thumb place ${P.grp}" style="width:58px;height:58px;border-radius:18px">${ICON(P.ic, 28)}</span>
          <div><h2>${UI.esc(x.name)}</h2><div class="tags">${open === null ? '<span class="pill">Jam belum diketahui</span>' : status(open)}<span class="pill">${P.label}</span></div></div>
          <button class="x" id="dClose" type="button" aria-label="Tutup">${ICON("close", 16)}</button></header>
        <div class="facts"><span class="fact">${ICON("walk", 15)}${UI.km(km)} · ${walk} mnt</span>${x.oh ? `<span class="fact">${ICON("clock", 15)}${UI.esc(UI.ohText(x.oh))}</span>` : ""}${x.road ? `<span class="fact">${ICON("home", 15)}${UI.esc(x.road)}</span>` : ""}</div>
        <a class="btn gbtn" href="${UI.gmapsPlace(x.name, x.lat, x.lng)}" target="_blank" rel="noopener">${ICON("external", 16)}Foto, ulasan & jam di Google Maps</a>
        <div class="acts"><button class="btn primary" id="dRoute" type="button">${ICON("route", 18)}Petunjuk arah</button></div>${gm}
        <p class="muted" style="font-size:12px">Data toko dari OpenStreetMap. Belum terdaftar di AREAKU, pemiliknya bisa daftar gratis.</p>`;
    } else {
      const fav = Store.favorites().includes(x.id), DN = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
      const days = (d) => d.length === 7 ? "Setiap hari" : d.length === 6 && !d.includes(0) ? "Sen–Sab" : d.map(i => DN[i]).join(", ");
      const moving = x.live || (roam[x.id] && x.open);
      box.innerHTML = `
        <header><span class="thumb ${UI.CAT[x.category].cls}" style="width:58px;height:58px;border-radius:18px">${ICON(UI.CAT[x.category].ic, 30)}</span>
          <div><h2>${UI.esc(x.name)}</h2><div class="tags">${status(x.open)}${x.pro ? `<span class="pill pro">${ICON("crown", 13)}Pro</span>` : ""}<span class="pill">${UI.CAT[x.category].label}</span>
            ${x.rating ? `<span class="muted" style="font-size:13px;font-weight:600;display:flex;gap:3px;align-items:center">${ICON("star", 14)}${String(x.rating).replace(".", ",")} (${x.reviews})</span>` : ""}</div></div>
          <button class="x" id="dClose" type="button" aria-label="Tutup">${ICON("close", 16)}</button></header>
        <div class="note${moving ? " live" : ""}">${ICON(moving ? "route" : "home", 16)}${moving ? (x.live ? "Sedang keliling, posisi langsung dari GPS pedagang" : "Sedang keliling antara titik mangkalnya") : UI.esc(x.note || "")}</div>
        <div class="facts"><span class="fact">${ICON("walk", 15)}${UI.km(km)} · ${walk} mnt</span><span class="fact">${ICON("clock", 15)}${UI.esc(x.hours || "-")}</span></div>
        ${(x.slots || []).length ? `<div><p class="eyebrow" style="margin-bottom:8px">Jadwal mangkal</p><div class="menu">${x.slots.map(s => `<div><span>${days(s.days)} · ${s.from.replace(":", ".")}–${s.to.replace(":", ".")}</span><b>${UI.esc(s.place)}</b></div>`).join("")}</div></div>` : ""}
        <div><p class="eyebrow" style="margin-bottom:8px">Menu hari ini</p><div class="menu">${x.menu.map(m => `<div><span class="${m.ok ? "" : "habis"}">${UI.esc(m.n)}${m.ok ? "" : " (habis)"}</span><b>${UI.rp(m.p)}</b></div>`).join("") || '<div class="muted">Menu belum diisi</div>'}</div></div>
        ${x.pro ? `<div class="voucher">${ICON("ticket", 18)}Voucher Pro Pembeli: potongan Rp2.000 di lapak ini</div>` : ""}
        <div class="acts">
          <button class="btn primary" id="dRoute" type="button">${ICON("route", 18)}Petunjuk arah</button>
          <button class="btn" id="dFav" type="button" aria-pressed="${fav}">${ICON("heart", 18)}${fav ? "Tersimpan" : "Simpan"}</button>
          <button class="btn" id="dReport" type="button" title="Laporkan" aria-label="Laporkan lapak">${ICON("flag", 18)}</button>
        </div>${gm}`;
      $("dFav").onclick = () => Auth.need("Masuk dulu untuk menyimpan pedagang favorit.", () => { const r = Store.toggleFavorite(x.id); if (!r.ok) { UI.toast(r.msg); $("dlgPro").showModal(); return; } FX.pop(); UI.toast(r.fav ? "Disimpan ke favorit" : "Dihapus dari favorit", "heart"); detail(); });
      $("dReport").onclick = () => Auth.need("Masuk dulu untuk melaporkan lapak.", () => { $("repTxt").value = "Lokasi tidak sesuai di peta"; $("dlgRep").dataset.id = x.id; $("dlgRep").showModal(); });
    }
    $("dClose").onclick = () => { FX.click(); closeDetail(); };
    $("dRoute").onclick = () => route(x, p);
  }
  $("repSend").onclick = () => { const t = $("repTxt").value.trim(); if (t) { Store.report($("dlgRep").dataset.id, t); UI.toast("Terima kasih, laporan dikirim ke admin", "check"); } $("dlgRep").close(); };

  // ---------- rute jalan kaki
  async function route(x, p) {
    const card = $("routeCard"); card.hidden = false; card.innerHTML = "<span>Mencari rute…</span>";
    const r = await UI.walkRoute(st.pos, p), coords = r ? r.coords : [LL(...st.pos), LL(...p)];
    const dist = r ? r.dist : Store.distanceKm(st.pos, p) * 1000, dur = Math.max(dist / 1.25, r ? r.dur : 0);
    setData("route", { type: "Feature", geometry: { type: "LineString", coordinates: coords } });
    const b = coords.reduce((bb, c) => bb.extend(c), new maplibregl.LngLatBounds(coords[0], coords[0]));
    map.fitBounds(b, { padding: Object.assign(pad(), { top: 190, bottom: 40 }), maxZoom: 18, duration: reduce ? 0 : 800 });
    FX.whoosh();
    card.innerHTML = `${ICON("walk", 26)}<span><b>${Math.max(1, Math.round(dur / 60))} menit</b><br><small style="color:var(--mint)">${UI.km(dist / 1000)} ke ${UI.esc(x.name)}</small></span><a class="btn small" href="${UI.gmapsDir(st.pos, p[0], p[1])}" target="_blank" rel="noopener">Google Maps</a><button class="btn small" id="endRoute" type="button">Akhiri</button>`;
    $("endRoute").onclick = clearRoute;
  }
  function closeDetail() { st.sel = null; $("detail").hidden = true; document.body.classList.remove("has-detail"); clearRoute(); render(); }
  function clearRoute() { setData("route", { type: "FeatureCollection", features: [] }); $("routeCard").hidden = true; }

  // ---------- tombol peta
  $("btnLocate").onclick = () => {
    FX.click(); if (!navigator.geolocation) return UI.toast("Browser tidak mendukung lokasi");
    navigator.geolocation.getCurrentPosition(p => { st.pos = [p.coords.latitude, p.coords.longitude]; map.flyTo({ center: LL(...st.pos), zoom: 17, duration: reduce ? 0 : 1200 }); UI.toast(`Lokasimu ditemukan (akurasi ±${Math.round(p.coords.accuracy)} m)`, "locate"); render(); },
      () => UI.toast("Izin lokasi ditolak, memakai titik Kampus UDINUS"), { timeout: 8000 });
  };
  const lm = $("layerMenu");
  lm.innerHTML = Object.entries(T).map(([k, v]) => `<button type="button" data-k="${k}" class="lyr ${k}"><span class="sw"></span>${v.label}</button>`).join("");
  const markLayer = () => lm.querySelectorAll(".lyr").forEach(b => b.setAttribute("aria-pressed", b.dataset.k === st.layer));
  lm.onclick = (e) => {
    const b = e.target.closest(".lyr"); if (!b) return; st.layer = b.dataset.k; FX.click();
    Object.values(LAYER_IDS).flat().forEach(id => map.getLayer(id) && map.setLayoutProperty(id, "visibility", vis(id).visibility));
    try { localStorage.setItem("areaku_layer", st.layer); } catch (e) {} markLayer(); lm.hidden = true;
  };
  $("btnLayer").onclick = () => { FX.click(); lm.hidden = !lm.hidden; markLayer(); };
  markLayer();
  $("btnGlobe").onclick = () => { if (pop) pop.remove(); FX.whoosh(); map.flyTo({ center: map.getCenter(), zoom: 1.3, pitch: 0, bearing: 0, duration: reduce ? 0 : 2200 }); };
  $("btnHome").onclick = () => { FX.whoosh(); map.flyTo(Object.assign(radiusCam(), { pitch: 0, bearing: 0, duration: reduce ? 0 : 2400 })); };
  const ab = $("btnArea");
  ab.onclick = () => Auth.need("Masuk dulu untuk mencari toko di area lain.", async () => {
    const b = map.getBounds(); ab.disabled = true;
    const list = await UI.fetchPlaces(b.getWest().toFixed(4), b.getSouth().toFixed(4), b.getEast().toFixed(4), b.getNorth().toFixed(4), (i, n) => { ab.textContent = `Memuat toko asli… ${Math.round(i / n * 100)}%`; });
    const n = Store.addPlaces(list); ab.disabled = false; ab.innerHTML = ICON("search", 16) + "Cari toko di area ini";
    const c = map.getCenter(); st.pos = [c.lat, c.lng]; render();
    UI.toast(list.length ? `${n} toko baru dimuat dari peta` : "Gagal memuat toko. Cek koneksi, lalu coba lagi.", "kios");
  });

  // ---------- panel
  const setPanel = (min) => { $("panel").classList.toggle("min", min); document.body.classList.toggle("panel-min", min); $("panelOpen").hidden = !min; map.setPadding(basePad()); };
  $("panelMin").onclick = () => { FX.click(); setPanel(true); };
  $("panelOpen").onclick = () => { FX.click(); setPanel(false); };
  // ---------- HP: panel daftar sebagai bottom sheet (ketuk / tarik pegangan)
  function setSheet(open) { if (wide()) return; $("panel").classList.toggle("open", open); document.body.classList.toggle("sheet-open", open); if (!open) $("list").scrollTop = 0; }
  const sheetOpen = () => $("panel").classList.contains("open");
  $("sheetHandle").onclick = () => { FX.click(); setSheet(!sheetOpen()); };
  $("count").onclick = () => { if (!wide()) setSheet(!sheetOpen()); };
  (() => { // tarik ke atas = buka, tarik ke bawah = tutup
    let y0 = null; const zone = $("panel");
    zone.addEventListener("pointerdown", (e) => { if (wide() || e.target.closest(".chips, input, .switch, .list")) return; y0 = e.clientY; });
    zone.addEventListener("pointerup", (e) => { if (y0 === null) return; const dy = e.clientY - y0; y0 = null; if (dy < -36) setSheet(true); else if (dy > 36) setSheet(false); });
    zone.addEventListener("pointercancel", () => { y0 = null; });
    // daftar sudah di paling atas lalu ditarik ke bawah = tutup
    let ly = null; $("list").addEventListener("touchstart", (e) => { ly = $("list").scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    $("list").addEventListener("touchend", (e) => { if (ly !== null && e.changedTouches[0].clientY - ly > 70) setSheet(false); ly = null; }, { passive: true });
    // kartu detail: tarik ke bawah untuk menutup
    let dy0 = null; const d = $("detail");
    d.addEventListener("touchstart", (e) => { dy0 = d.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    d.addEventListener("touchend", (e) => { if (dy0 !== null && e.changedTouches[0].clientY - dy0 > 80 && st.sel) closeDetail(); dy0 = null; }, { passive: true });
  })();
  addEventListener("resize", () => { if (wide()) { $("panel").classList.remove("open"); document.body.classList.remove("sheet-open"); } });
  if (!wide()) $("q").placeholder = "Cari jajanan…";

  // ---------- cari (wajib masuk)
  const sug = $("sug"); let placeMarker = null;
  function hideSug() { sug.hidden = true; }
  const lockUI = () => { $("qLock").hidden = !!Store.user(); };
  $("q").addEventListener("focus", () => { if (!Store.user()) { $("q").blur(); Auth.need("Masuk dulu untuk mencari jajanan & tempat.", () => { lockUI(); acct(); $("q").focus(); }); } });
  $("q").oninput = (e) => { st.q = e.target.value.trim().toLowerCase(); render(); suggest(); };
  $("q").onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); placeSearch(e.target.value.trim()); } if (e.key === "Escape") hideSug(); };
  document.addEventListener("click", (e) => { if (!e.target.closest(".search")) hideSug(); if (!e.target.closest("#layerMenu, #btnLayer")) $("layerMenu").hidden = true; if (!e.target.closest(".wrapnav")) { $("soundMenu").hidden = true; const m = document.querySelector("#acct .pop-menu"); if (m) m.hidden = true; } });
  function suggest() {
    const raw = $("q").value.trim(); if (!raw) return hideSug();
    const hits = vendors().concat(placesAll()).sort((a, b) => a.km - b.km).slice(0, 5);
    sug.innerHTML = hits.map(x => `<button type="button" data-id="${x.id}">${ICON(x.kind === "v" ? UI.CAT[x.category].ic : UI.PLACE[x.type].ic, 20)}<span><b>${UI.esc(x.name)}</b><small>${x.kind === "v" ? "AREAKU · " + UI.CAT[x.category].label : UI.PLACE[x.type].label} · ${UI.km(x.km)}</small></span></button>`).join("") +
      `<button type="button" data-place="1">${ICON("home", 20)}<span><b>Cari “${UI.esc(raw)}” di peta</b><small>Jalan, kampus, kota, negara… (Enter)</small></span></button>`;
    sug.hidden = false;
  }
  sug.onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return; FX.click();
    if (b.dataset.id) { hideSug(); $("q").value = ""; st.q = ""; select(b.dataset.id, true); }
    else if (b.dataset.place) placeSearch($("q").value.trim());
    else if (b.dataset.lat) { hideSug(); goPlace(+b.dataset.lat, +b.dataset.lng, b.dataset.name, b.dataset.z); }
  };
  async function placeSearch(q) {
    if (!q) return; sug.hidden = false; sug.innerHTML = '<p class="sug-note">Mencari tempat…</p>';
    try {
      const c = map.getCenter(), res = await UI.geocode(q, [c.lat, c.lng]);
      sug.innerHTML = res.length ? res.map(r => `<button type="button" data-lat="${r.lat}" data-lng="${r.lon}" data-z="${r.place_rank < 10 ? 5 : r.place_rank < 17 ? 12 : 17}" data-name="${UI.esc(r.display_name)}">${ICON("home", 20)}<span><b>${UI.esc(r.name || r.display_name.split(",")[0])}</b><small>${UI.esc(r.display_name.split(",").slice(1, 4).join(","))}</small></span></button>`).join("")
        : '<p class="sug-note">Tempat tidak ditemukan. Coba nama jalan, kota, atau negara.</p>';
    } catch (e) { sug.innerHTML = '<p class="sug-note">Pencarian tempat butuh koneksi internet.</p>'; }
  }
  function goPlace(lat, lng, name, z) {
    if (placeMarker) placeMarker.remove();
    placeMarker = new maplibregl.Marker({ element: el("mk-wrap", '<div class="place-pin"></div>'), anchor: "bottom", opacityWhenCovered: "0" }).setLngLat(LL(lat, lng)).addTo(map);
    $("q").value = ""; st.q = ""; render(); FX.whoosh();
    map.once("moveend", () => placePopup({ lat, lng }, name));
    map.flyTo({ center: LL(lat, lng), zoom: +z || 17, duration: reduce ? 0 : 1600, padding: pad() });
  }

  // ---------- klik di mana saja → info tempat asli
  let pop = null;
  map.on("click", (e) => {
    if (Date.now() - markerHit < 400) return; hideSug(); $("layerMenu").hidden = true;
    if (st.sel) { closeDetail(); return; } // ketuk peta = tutup kartu dulu, ketuk lagi = info alamat
    placePopup(e.lngLat);
  });
  // tombol Esc: tutup yang paling atas dulu (menu, popup alamat, kartu detail)
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
    if (!$("layerMenu").hidden) { $("layerMenu").hidden = true; return; }
    if (!$("soundMenu").hidden) { $("soundMenu").hidden = true; return; }
    if (pop && pop.isOpen()) { pop.remove(); return; }
    if (st.sel) closeDetail();
  });
  async function placePopup(ll, known) {
    const lat = (+ll.lat).toFixed(6), lng = (+ll.lng).toFixed(6);
    const html = (title, addr) => `<div class="pp"><b>${UI.esc(title)}</b><small>${UI.esc(addr)}</small><small>${lat}, ${lng}</small>
      <div class="pp-acts"><a class="btn small" href="${UI.gmaps(lat, lng)}" target="_blank" rel="noopener">Google Maps</a><a class="btn small" href="${UI.streetView(lat, lng)}" target="_blank" rel="noopener">Street View</a></div>
      <button class="btn small primary pp-here" type="button">${ICON("locate", 16)}Jadikan lokasiku</button></div>`;
    const wire = () => { const b = pop.getElement() && pop.getElement().querySelector(".pp-here"); if (b) b.onclick = () => { st.pos = [+lat, +lng]; pop.remove(); FX.pop(); UI.toast("Lokasimu dipindah ke titik ini", "locate"); render(); }; };
    if (pop) pop.remove();
    pop = new maplibregl.Popup({ maxWidth: "290px", className: "areaku-pop", offset: 14 }).setLngLat(LL(+lat, +lng)).setHTML(html(known ? known.split(",")[0] : "Memuat nama tempat…", known || "")).addTo(map); wire();
    document.body.classList.add("pop-open"); { const me = pop; pop.on("close", () => { if (me === pop || !pop || !pop.isOpen()) document.body.classList.remove("pop-open"); }); }
    if (known) return; const mine = pop;
    try { const r = await UI.reverse(lat, lng), a = r.address || {};
      const title = r.name || a.road || a.neighbourhood || a.village || a.city || a.country || "Titik di peta"; if (mine !== pop) return;
      pop.setHTML(html(title, [a.road && a.road !== title ? a.road : "", a.village || a.suburb, a.city || a.county || a.state, a.country].filter(Boolean).join(", "))); wire();
    } catch (e) { if (mine === pop) { pop.setHTML(html("Titik di peta", "Nama tempat muncul saat online")); wire(); } }
  }

  // ---------- akun, suara, favorit, Pro
  // ---------- HP: menu ☰ (akun, favorit, Pro, APK, kontak, pedagang, suara)
  function openMenu() {
    const u = Store.user(), inApp = document.documentElement.classList.contains("in-app");
    const it = (id, ic, t, sub, cls = "") => `<button class="mm-item ${cls}" type="button" data-act="${id}"><span class="mi">${ICON(ic, 20)}</span><span class="grow">${t}${sub ? `<small>${sub}</small>` : ""}</span></button>`;
    $("mobSheet").innerHTML = (u
      ? `<div class="mm-acc"><span class="av">${UI.esc(u.name[0].toUpperCase())}</span><span class="grow" style="flex:1;min-width:0"><b>${UI.esc(u.name)}</b><small>${UI.esc(u.email)}${u.pro ? " · Pro Pembeli" : ""}</small></span><button class="btn small" type="button" data-act="out">${ICON("logout", 16)}Keluar</button></div>`
      : it("in", "user", "Masuk dengan Google", "Untuk cari jajanan & simpan favorit", "pink"))
      + it("fav", "heart", "Pedagang favorit")
      + it("pro", "crown", "Pro Pembeli", "Rp5.000/bulan · coba gratis 7 hari")
      + (inApp ? "" : `<a class="mm-item" href="${UI.esc(C.APK_URL)}" download data-act="apk"><span class="mi" style="background:var(--salmon);color:#fff">${ICON("download", 20)}</span><span class="grow">Download APK Android<small>Pasang AREAKU di HP</small></span></a>`)
      + it("kontak", "mail", "Kontak & media sosial", "Email, YouTube, Instagram")
      + `<a class="mm-item" href="pedagang/index.html"><span class="mi">${ICON("gerobak", 20)}</span><span class="grow">Untuk pedagang<small>Daftarkan lapakmu, gratis</small></span></a>`
      + `<div class="mm-item" style="cursor:default"><span class="mi">${ICON("sound", 20)}</span><span class="grow">Efek suara</span><button class="switch" type="button" role="switch" data-act="snd" aria-checked="${FX.sound}" aria-label="Efek suara"></button></div>`
      + `<div class="mm-item" style="cursor:default"><span class="mi">${ICON("music", 20)}</span><span class="grow">Musik santai</span><button class="switch" type="button" role="switch" data-act="mus" aria-checked="${FX.music}" aria-label="Musik santai"></button></div>`;
    $("mobMenu").hidden = false;
  }
  const closeMenu = () => { $("mobMenu").hidden = true; };
  $("btnMenu").onclick = () => { FX.click(); openMenu(); };
  $("mobMenu").onclick = (e) => {
    if (e.target === $("mobMenu")) return closeMenu();
    const b = e.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act;
    if (a === "snd") { FX.setSound(!FX.sound); b.setAttribute("aria-checked", FX.sound); soundIcon(); return; }
    if (a === "mus") { FX.setMusic(!FX.music); b.setAttribute("aria-checked", FX.music); soundIcon(); return; }
    if (a === "apk") { closeMenu(); UI.toast("Mengunduh AREAKU.apk… buka file-nya setelah selesai", "download"); return; }
    closeMenu();
    if (a === "in") Auth.open({ role: "buyer", onDone: () => { acct(); lockUI(); render(); } });
    if (a === "out") { Store.logout(); UI.toast("Kamu sudah keluar"); acct(); lockUI(); $("q").value = ""; st.q = ""; render(); }
    if (a === "fav") $("btnFav").click();
    if (a === "pro") $("btnPro").click();
    if (a === "kontak") $("btnApp").click();
  };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("mobMenu").hidden) closeMenu(); });

  function acct() {
    const u = Store.user(), box = $("acct");
    if (!u) { box.innerHTML = `<button class="btn small dark" id="btnIn" type="button">${ICON("user", 18)}<span class="label">Masuk</span></button>`; $("btnIn").onclick = () => Auth.open({ role: "buyer", onDone: () => { acct(); lockUI(); render(); } }); return; }
    box.innerHTML = `<button class="avatar" id="btnMe" type="button" aria-label="Akun saya">${UI.esc(u.name[0].toUpperCase())}</button>
      <div class="pop-menu glass" hidden><b>${UI.esc(u.name)}</b><small class="muted">${UI.esc(u.email)}<br>${UI.esc(u.phone || "")}</small>
        ${u.pro ? `<span class="pill pro">${ICON("crown", 13)}Pro Pembeli aktif</span>` : ""}
        <button class="btn small" id="btnOut" type="button">${ICON("logout", 16)}Keluar</button></div>`;
    $("btnMe").onclick = () => { FX.click(); const m = box.querySelector(".pop-menu"); m.hidden = !m.hidden; };
    $("btnOut").onclick = () => { Store.logout(); UI.toast("Kamu sudah keluar"); acct(); lockUI(); $("q").value = ""; st.q = ""; render(); };
  }
  const soundIcon = () => { $("btnSound").innerHTML = ICON(FX.sound || FX.music ? "sound" : "mute", 20); $("swSound").setAttribute("aria-checked", FX.sound); $("swMusic").setAttribute("aria-checked", FX.music); };
  $("btnSound").onclick = () => { $("soundMenu").hidden = !$("soundMenu").hidden; };
  $("swSound").onclick = () => { FX.setSound(!FX.sound); soundIcon(); };
  $("swMusic").onclick = () => { FX.setMusic(!FX.music); soundIcon(); };
  soundIcon();
  document.querySelectorAll("[data-close]").forEach(b => b.onclick = () => b.closest("dialog").close());
  $("btnApp").onclick = () => { FX.pop(); About.open(""); };
  $("dlApk").href = C.APK_URL; $("dlApk").addEventListener("click", () => UI.toast("Mengunduh AREAKU.apk… buka file-nya setelah selesai", "download"));
  $("btnPro").onclick = () => Auth.need("Masuk dulu untuk mencoba Pro Pembeli.", () => { acct(); $("dlgPro").showModal(); });
  $("btnProGo").onclick = () => { Store.setBuyerPro(true); $("dlgPro").close(); FX.chime(); UI.toast("Pro Pembeli aktif · gratis 7 hari", "crown"); acct(); render(); };
  $("btnFav").onclick = () => Auth.need("Masuk dulu untuk melihat favoritmu.", () => {
    acct(); const f = Store.favorites().map(id => Store.vendor(id)).filter(Boolean);
    $("favList").innerHTML = f.length ? f.map(v => `<button class="item${v.open ? "" : " closed"}" type="button" data-id="${v.id}"><span class="thumb ${UI.CAT[v.category].cls}">${ICON(UI.CAT[v.category].ic, 22)}</span><span><h3>${UI.esc(v.name)}</h3><p>${v.open ? "Buka sekarang" : "Tutup"} · ${UI.esc(v.note || v.hours)}</p></span></button>`).join("")
      : '<p class="empty">Belum ada favorit. Buka detail lapak lalu tekan Simpan.</p>';
    $("dlgFav").showModal();
  });
  $("favList").onclick = (e) => { const b = e.target.closest(".item"); if (!b) return; $("dlgFav").close(); select(b.dataset.id, true); };
  acct(); lockUI();

  // ---------- real-time: posisi & status pedagang dari tab/HP lain (demo: antar-tab), dan jadwal tiap menit
  window.addEventListener("storage", (e) => { if (e.key === "areaku_db_v3") { Store.refresh(); render(); } });
  setInterval(render, 60000);
})();
