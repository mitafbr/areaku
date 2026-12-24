// AREAKU · Beranda pedagang: tombol ON/OFF, posisi GPS yang ikut berjalan, menu, jadwal, profil
(function () {
  const $ = (id) => document.getElementById(id);
  let v = Store.me();
  if (!v) { location.href = "index.html"; return; }
  paintIcons();
  const h = new Date().getHours();
  $("greet").textContent = h < 11 ? "Selamat pagi," : h < 15 ? "Selamat siang," : h < 19 ? "Selamat sore," : "Selamat malam,";
  if (new URLSearchParams(location.search).get("baru")) UI.toast("Lapak tersimpan! Menunggu verifikasi admin.", "check");

  function header() {
    v = Store.me();
    $("owner").textContent = v.owner; $("shopName").textContent = v.name + " · " + UI.CAT[v.category].label + (v.pro ? " · Pro" : "");
    $("verifyBanner").hidden = v.verified; $("sViews").textContent = v.views; $("sFavs").textContent = v.favs; $("sRate").textContent = v.rating ? String(v.rating).replace(".", ",") : "-";
  }

  // ---------- peta posisi gerobak (mengikuti saat bergerak)
  let mini = null, pin = null, trail = null, tripM = 0, last = null;
  function showMap() {
    if (!mini) { mini = L.map("mini", { zoomControl: false, attributionControl: false }); UI.baseMap(mini, "jalan"); trail = L.polyline([], { color: "#2f6fe0", weight: 5, opacity: .8 }).addTo(mini); }
    mini.setView([v.lat, v.lng], 17); setTimeout(() => mini.invalidateSize(), 60);
    if (pin) pin.remove(); pin = L.marker([v.lat, v.lng], { icon: UI.pinIcon(v, true) }).addTo(mini);
  }
  function place(lat, lng) {
    if (last) tripM += Store.distanceKm(last, [lat, lng]) * 1000; last = [lat, lng];
    v = Store.moveMe(lat, lng) || v;
    if (pin) pin.setLatLng([lat, lng]); if (trail) trail.addLatLng([lat, lng]); if (mini) mini.panTo([lat, lng], { animate: true });
    $("lastSeen").textContent = "Diperbarui " + new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    $("trip").textContent = UI.km(tripM / 1000) + " keliling";
  }
  function status() {
    const on = v.open && v.manualDay === new Date().toDateString(), el = $("status");
    el.classList.toggle("on", on); $("power").setAttribute("aria-checked", on);
    $("powerTxt").textContent = on ? "Lapak ON" : "Lapak OFF";
    $("statusTxt").textContent = on ? "Posisimu tampil dan ikut bergerak di peta pembeli." : "Geser ke ON saat mulai jualan. GPS HP dipakai selama lapak ON.";
    $("mini").hidden = !on; $("liveRow").hidden = !on;
    if (on) showMap();
  }

  // ---------- ON/OFF + GPS terus-menerus (watchPosition)
  let watch = null, sim = null;
  const stopGps = () => { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; stopSim(); };
  function startGps() {
    if (!navigator.geolocation) return;
    watch = navigator.geolocation.watchPosition(p => {
      const np = [p.coords.latitude, p.coords.longitude];
      if (!last || Store.distanceKm(last, np) * 1000 > 8) place(...np); // kirim saat bergeser > 8 m (hemat baterai & kuota)
    }, () => {}, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
  }
  $("power").onclick = () => {
    if ($("power").getAttribute("aria-checked") === "true") { Store.setOpen(false); stopGps(); FX.off(); v = Store.me(); status(); UI.toast("Lapak OFF. Terima kasih sudah berjualan hari ini!", "power"); return; }
    $("status").classList.add("loading");
    const go = (lat, lng, msg) => { $("status").classList.remove("loading"); Store.setOpen(true, lat, lng); v = Store.me(); tripM = 0; last = lat != null ? [lat, lng] : null; status(); FX.on(); UI.toast(msg, "power"); if (lat != null) startGps(); };
    if (!navigator.geolocation) return go(null, null, "Lapak ON (lokasi dari jadwal mangkal)");
    navigator.geolocation.getCurrentPosition(p => go(p.coords.latitude, p.coords.longitude, "Lapak ON! Posisimu ikut berjalan di peta pembeli."),
      () => go(v.lat, v.lng, "Izin GPS ditolak, memakai titik mangkal terakhir"), { enableHighAccuracy: true, timeout: 10000 });
  };
  // demo di laptop: jalankan gerobak mengikuti jalan sungguhan
  function stopSim() { if (sim) { clearInterval(sim); sim = null; $("simBtn").innerHTML = ICON("route", 16) + "Simulasi keliling"; } }
  if (/[?&]tes=1/.test(location.search)) $("simBtn").hidden = false; // tombol simulasi hanya untuk uji coba: dashboard.html?tes=1
  $("simBtn").onclick = async () => {
    if (sim) return stopSim();
    const from = [v.lat, v.lng], to = [v.lat + .0028, v.lng - .0024];
    $("simBtn").disabled = true; const r = await UI.walkRoute(from, to); $("simBtn").disabled = false;
    const path = (r ? r.coords : [[from[1], from[0]], [to[1], to[0]]]).map(c => [c[1], c[0]]); let i = 0, dir = 1;
    $("simBtn").innerHTML = ICON("close", 16) + "Hentikan simulasi";
    sim = setInterval(() => { i += dir; if (i >= path.length - 1 || i <= 0) dir *= -1; place(...path[i]); }, 1200);
  };

  // ---------- menu
  let menu = v.menu.map(m => Object.assign({}, m));
  function drawMenu() {
    $("menuList").innerHTML = menu.map((m, i) => `<div class="menu-row${m.ok ? "" : " off"}" data-i="${i}">
      <input data-f="n" value="${UI.esc(m.n)}" aria-label="Nama menu"><input data-f="p" type="number" min="0" step="500" value="${m.p}" aria-label="Harga">
      <button class="switch" role="switch" data-f="ok" aria-checked="${m.ok}" aria-label="Tersedia"></button><button class="btn small danger del" type="button" data-f="del" aria-label="Hapus">${ICON("close", 14)}</button></div>`).join("") || '<p class="muted">Belum ada menu.</p>';
  }
  $("menuList").oninput = (e) => { const r = e.target.closest(".menu-row"); if (!r) return; const m = menu[r.dataset.i]; if (e.target.dataset.f === "n") m.n = e.target.value; if (e.target.dataset.f === "p") m.p = Number(e.target.value); };
  $("menuList").onclick = (e) => { const b = e.target.closest("[data-f]"), r = e.target.closest(".menu-row"); if (!b || !r) return; const i = +r.dataset.i;
    if (b.dataset.f === "ok") { menu[i].ok = !menu[i].ok; FX.click(); drawMenu(); } if (b.dataset.f === "del") { menu.splice(i, 1); drawMenu(); } };
  $("addMenu").onclick = () => { menu.push({ n: "Menu baru", p: 10000, ok: true }); drawMenu(); };
  $("saveMenu").onclick = () => { Store.updateMe({ menu: menu.filter(m => m.n.trim()) }); FX.pop(); UI.toast("Menu tersimpan", "check"); };

  // ---------- jadwal buka-tutup (bisa lebih dari satu tempat mangkal)
  const DN = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"], ORDER = [1, 2, 3, 4, 5, 6, 0];
  let slots = (v.slots || []).map(s => Object.assign({}, s, { days: s.days.slice() }));
  function drawSlots() {
    $("slots").innerHTML = slots.map((s, i) => `<div class="slot" data-i="${i}">
      <div class="days">${ORDER.map(d => `<button type="button" data-d="${d}" aria-pressed="${s.days.includes(d)}">${DN[d]}</button>`).join("")}</div>
      <div class="two"><label class="field">Buka<input type="time" data-f="from" value="${s.from}"></label><label class="field">Tutup<input type="time" data-f="to" value="${s.to}"></label></div>
      <label class="field">Tempat mangkal<input data-f="place" value="${UI.esc(s.place)}"></label>
      ${slots.length > 1 ? `<button class="btn small danger" type="button" data-del="${i}" style="align-self:flex-start">Hapus jadwal ini</button>` : ""}</div>`).join("");
  }
  $("slots").onclick = (e) => { const r = e.target.closest(".slot"); if (!r) return; const s = slots[r.dataset.i], b = e.target.closest("[data-d]");
    if (b) { const d = +b.dataset.d; s.days = s.days.includes(d) ? s.days.filter(x => x !== d) : s.days.concat(d); drawSlots(); }
    if (e.target.closest("[data-del]")) { slots.splice(+r.dataset.i, 1); drawSlots(); } };
  $("slots").oninput = (e) => { const r = e.target.closest(".slot"); if (r && e.target.dataset.f) slots[r.dataset.i][e.target.dataset.f] = e.target.value; };
  $("addSlot").onclick = () => { slots.push({ days: [0], from: "15:00", to: "21:00", place: "Tempat kedua", lat: v.lat, lng: v.lng }); drawSlots(); };
  $("saveJam").onclick = () => { if (slots.some(s => !s.days.length)) return UI.toast("Pilih minimal satu hari di tiap jadwal"); Store.updateMe({ slots }); FX.pop(); UI.toast("Jadwal tersimpan", "clock"); };

  // ---------- statistik & pro
  function bars() {
    const vals = [40, 55, 48, 70, 20, 92, 81], max = Math.max(...vals);
    $("bars").innerHTML = vals.map((x, i) => `<div class="${x === max ? "top" : ""}"><span>${x}</span><i style="height:0"></i>${DN[ORDER[i]]}</div>`).join("");
    requestAnimationFrame(() => setTimeout(() => $("bars").querySelectorAll("i").forEach((el, i) => el.style.height = (vals[i] / max * 100) + "%"), 50));
  }
  $("proBtn").onclick = () => { Store.updateMe({ pro: true }); header(); FX.chime(); UI.toast("Pro Pedagang aktif · gratis 1 bulan", "crown"); $("proBtn").textContent = "Pro aktif"; };
  if (v.pro) $("proBtn").textContent = "Pro aktif";

  // ---------- profil
  const u = Store.user();
  $("pShop").value = v.name; $("pOwner").value = v.owner; $("pPhone").value = v.phone || (u && u.phone) || ""; $("pCat").value = v.category; $("pEmail").textContent = v.email;
  $("saveProfil").onclick = () => { const ph = $("pPhone").value.trim(); if (!/^\+?\d[\d ]{8,15}$/.test(ph)) return UI.toast("Nomor HP belum benar"); Store.setPhone(ph); Store.updateMe({ name: $("pShop").value.trim() || v.name, owner: $("pOwner").value.trim() || v.owner, phone: ph, category: $("pCat").value }); header(); UI.toast("Profil tersimpan", "check"); };

  // ---------- tab
  $("tabs").onclick = (e) => { const b = e.target.closest("[data-t]"); if (!b) return; FX.click();
    [...$("tabs").children].forEach(x => x.setAttribute("aria-selected", x === b)); document.querySelectorAll("[data-p]").forEach(p => p.hidden = p.dataset.p !== b.dataset.t); if (b.dataset.t === "stat") bars(); };
  $("logout").onclick = () => { if (v.open && !confirm("Lapak masih ON. Tetap keluar? Lapak akan di-OFF-kan.")) return; if (v.open) Store.setOpen(false); stopGps(); Store.logout(); location.href = "index.html"; };

  header(); status(); drawMenu(); drawSlots();
  if (v.open && v.live && v.manualDay === new Date().toDateString()) { last = [v.lat, v.lng]; startGps(); }
})();
