// AREAKU · Panel admin (admin bisa mengatur semuanya)
(function () {
  if (!Store.isAdmin()) { location.href = "index.html"; return; }
  const $ = (id) => document.getElementById(id), view = $("view");
  if (window.paintIcons) paintIcons();
  let current = "ringkasan", q = "", filter = "semua", map = null;

  const badges = () => { const d = Store.all(); $("bPending").textContent = d.vendors.filter(v => !v.verified).length; $("bReport").textContent = d.reports.filter(r => r.status === "baru").length; };
  const statusPill = (v) => v.suspended ? '<span class="pill bad">Dinonaktifkan</span>' : !v.verified ? '<span class="pill warn">Menunggu verifikasi</span>' : v.open ? '<span class="pill open">● Buka</span>' : '<span class="pill closed">Tutup</span>';

  const V = {
    ringkasan() {
      const d = Store.all(), rev = Store.revenue(), pending = d.vendors.filter(v => !v.verified), reports = d.reports.filter(r => r.status === "baru");
      view.innerHTML = `
        <div class="head"><div><p class="eyebrow" style="color:var(--salmon)">Ruang tim</p><h1>Ringkasan hari ini</h1></div><span class="muted">${new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span></div>
        <div class="kpis">
          <div class="kpi card dark"><b>${d.vendors.filter(v => v.open && v.verified && !v.suspended).length}</b><small>pedagang sedang buka</small></div>
          <div class="kpi card"><b>${d.vendors.length}</b><small>pedagang terdaftar</small></div>
          <div class="kpi card"><b>${d.users.filter(u => u.role !== "seller").length}</b><small>pembeli terdaftar</small></div>
          <div class="kpi card" style="background:var(--mint-soft)"><b>${UI.rp(rev.total)}</b><small>pendapatan bulan ini</small></div>
        </div>
        <div class="grid2">
          <div class="box card"><h2 style="font-size:20px">Peta semua lapak</h2><div id="adminMap"></div></div>
          <div class="box card"><h2 style="font-size:20px">Perlu ditinjau</h2>
            ${pending.map(v => `<div class="queue"><span><b>${UI.esc(v.name)}</b><br><small class="muted">Pedagang baru · ${UI.esc(v.owner)}</small></span><button class="btn small" style="background:var(--open);color:#fff;border:0" data-act="verify" data-id="${v.id}">Setujui</button></div>`).join("")}
            ${reports.map(r => `<div class="queue"><span><b>Laporan: ${UI.esc(r.reason)}</b><br><small style="color:var(--danger)">${UI.esc((Store.vendor(r.vendorId) || {}).name || "Lapak dihapus")} · oleh ${UI.esc(r.by)}</small></span><button class="btn small" data-go="laporan">Tinjau</button></div>`).join("")}
            ${!pending.length && !reports.length ? '<p class="muted">Semua beres. Tidak ada antrean.</p>' : ""}
            <div class="queue" style="background:var(--bg)"><span><b>Langganan aktif</b><br><small class="muted">${rev.proSellers} Pro Pedagang · ${rev.proBuyers} Pro Pembeli · ${UI.rp(rev.spons)} sponsor</small></span></div>
          </div>
        </div>`;
      setTimeout(() => {
        map = L.map("adminMap", { zoomControl: true }).setView(AREAKU_CONFIG.DEFAULT_CENTER, 15);
        const base = UI.baseMap(map);
        L.control.layers(Object.fromEntries(Object.entries(UI.LAYERS).map(([k, l]) => [l.label, base.layers[k]])), null, { position: "topright" }).addTo(map);
        d.vendors.filter(v => !v.suspended).forEach(v => L.marker([v.lat, v.lng], { icon: UI.pinIcon(v) }).bindPopup(`<b>${UI.esc(v.name)}</b><br>${v.open ? "Buka" : "Tutup"}${v.verified ? "" : " · belum diverifikasi"}<br><a href="${UI.gmaps(v.lat, v.lng)}" target="_blank" rel="noopener">Cek di Google Maps ↗</a>`).addTo(map));
      }, 30);
    },
    pedagang() {
      const d = Store.all();
      const list = d.vendors.filter(v => (filter === "semua" || (filter === "pending" && !v.verified) || (filter === "aktif" && v.verified && !v.suspended) || (filter === "nonaktif" && v.suspended) || (filter === "pro" && v.pro))
        && (!q || (v.name + v.owner + v.email).toLowerCase().includes(q)));
      view.innerHTML = `
        <div class="head"><h1>Kelola pedagang</h1><div class="tools"><input class="input" id="q" placeholder="Cari nama lapak, pemilik, email…" value="${UI.esc(q)}">
          <select class="input" id="flt" style="width:auto"><option value="semua">Semua</option><option value="pending">Menunggu verifikasi</option><option value="aktif">Aktif</option><option value="nonaktif">Dinonaktifkan</option><option value="pro">Pro</option></select></div></div>
        <div class="box card table-wrap"><table><thead><tr><th>Lapak</th><th>Pemilik</th><th>Jenis</th><th>Status</th><th>Paket</th><th>Rating</th><th>Aksi</th></tr></thead><tbody>
          ${list.map(v => `<tr><td><b>${UI.esc(v.name)}</b><br><small class="muted">${UI.esc(v.email)}</small></td><td>${UI.esc(v.owner)}<br><small class="muted">${UI.esc(v.phone)}</small></td><td><span style="display:flex;gap:6px;align-items:center">${ICON(UI.CAT[v.category].ic, 18)}${UI.CAT[v.category].label}</span></td>
            <td>${statusPill(v)}</td><td>${v.pro ? '<span class="pill pro">Pro</span>' : '<span class="muted">Gratis</span>'}</td><td>${v.rating ? "★ " + String(v.rating).replace(".", ",") : "–"}</td>
            <td><div class="acts">${!v.verified ? `<button class="btn small" style="background:var(--open);color:#fff;border:0" data-act="verify" data-id="${v.id}">Setujui</button>` : ""}
              <button class="btn small" data-act="${v.suspended ? "unsuspend" : "suspend"}" data-id="${v.id}">${v.suspended ? "Aktifkan" : "Nonaktifkan"}</button>
              <button class="btn small" data-act="pro" data-id="${v.id}">${v.pro ? "Cabut Pro" : "Beri Pro"}</button>
              ${v.open ? `<button class="btn small" data-act="close" data-id="${v.id}">Tutup paksa</button>` : ""}
              <button class="btn small danger" data-act="delete" data-id="${v.id}">Hapus</button></div></td></tr>`).join("") || '<tr><td colspan="7" class="muted">Tidak ada pedagang yang cocok.</td></tr>'}
        </tbody></table></div>`;
      $("flt").value = filter;
      $("q").oninput = (e) => { q = e.target.value.toLowerCase(); const pos = e.target.selectionStart; V.pedagang(); $("q").focus(); $("q").setSelectionRange(pos, pos); };
      $("flt").onchange = (e) => { filter = e.target.value; V.pedagang(); };
    },
    pengguna() {
      const d = Store.all();
      view.innerHTML = `<div class="head"><h1>Pengguna (pembeli)</h1></div>
        <div class="box card table-wrap"><table><thead><tr><th>Nama</th><th>Email</th><th>Bergabung</th><th>Paket</th><th>Aksi</th></tr></thead><tbody>
        ${d.users.filter(u => u.role !== "seller").map(u => `<tr><td><b>${UI.esc(u.name)}</b></td><td>${UI.esc(u.email)}<br><small class="muted">${UI.esc(u.phone || "")}</small></td><td>${UI.esc(u.joined)}</td><td>${u.pro ? '<span class="pill pro">Pro Pembeli</span>' : '<span class="muted">Gratis</span>'}</td>
          <td><div class="acts"><button class="btn small" data-act="upro" data-id="${u.id}">${u.pro ? "Cabut Pro" : "Beri Pro"}</button><button class="btn small danger" data-act="udel" data-id="${u.id}">Hapus</button></div></td></tr>`).join("")}
        </tbody></table></div>`;
    },
    laporan() {
      const d = Store.all();
      view.innerHTML = `<div class="head"><h1>Laporan dari pembeli</h1></div>
        <div class="box card table-wrap"><table><thead><tr><th>Waktu</th><th>Lapak</th><th>Laporan</th><th>Pelapor</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
        ${d.reports.map(r => { const v = Store.vendor(r.vendorId); return `<tr><td>${UI.esc(r.at)}</td><td><b>${UI.esc(v ? v.name : "Lapak dihapus")}</b></td><td>${UI.esc(r.reason)}</td><td>${UI.esc(r.by)}</td>
          <td>${r.status === "baru" ? '<span class="pill warn">Baru</span>' : r.status === "selesai" ? '<span class="pill open">Selesai</span>' : '<span class="pill closed">Ditolak</span>'}</td>
          <td><div class="acts">${r.status === "baru" ? `<button class="btn small" style="background:var(--open);color:#fff;border:0" data-act="rdone" data-id="${r.id}">Selesai</button><button class="btn small" data-act="rreject" data-id="${r.id}">Tolak</button>${v ? `<button class="btn small danger" data-act="suspend" data-id="${v.id}">Nonaktifkan lapak</button>` : ""}` : "–"}</div></td></tr>`; }).join("") || '<tr><td colspan="6" class="muted">Belum ada laporan.</td></tr>'}
        </tbody></table></div>`;
    },
    sponsor() {
      const d = Store.all();
      view.innerHTML = `<div class="head"><h1>Sponsor & voucher</h1></div>
        <form class="box card inline" id="fs"><label class="field">Nama sponsor<input id="sName" required placeholder="Toko Grosir Bahan Bakso"></label>
          <label class="field">Paket<select id="sPkg"><option>Barter</option><option>Mitra Lokal</option><option>Mitra Utama</option></select></label>
          <label class="field">Biaya/bulan<input id="sFee" type="number" min="0" step="10000" value="100000"></label>
          <label class="field">Voucher untuk pembeli<input id="sVoucher" placeholder="Diskon Rp2.000 di lapak mitra"></label><button class="btn primary" type="submit">Tambah</button></form>
        <div class="box card table-wrap"><table><thead><tr><th>Sponsor</th><th>Paket</th><th>Biaya</th><th>Voucher</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
        ${d.sponsors.map(s => `<tr><td><b>${UI.esc(s.name)}</b></td><td>${UI.esc(s.pkg)}</td><td>${UI.rp(s.fee)}</td><td>${UI.esc(s.voucher)}</td><td>${s.active ? '<span class="pill open">Aktif</span>' : '<span class="pill closed">Nonaktif</span>'}</td>
          <td><div class="acts"><button class="btn small" data-act="stoggle" data-id="${s.id}">${s.active ? "Nonaktifkan" : "Aktifkan"}</button><button class="btn small danger" data-act="sdel" data-id="${s.id}">Hapus</button></div></td></tr>`).join("")}
        </tbody></table></div>`;
      $("fs").onsubmit = (e) => { e.preventDefault(); Store.adminAddSponsor({ name: $("sName").value.trim(), pkg: $("sPkg").value, fee: Number($("sFee").value), voucher: $("sVoucher").value.trim() }); UI.toast("Sponsor ditambahkan"); V.sponsor(); };
    },
    pengaturan() {
      const P = AREAKU_CONFIG.PRICES;
      view.innerHTML = `<div class="head"><h1>Pengaturan</h1></div>
        <div class="box card"><h2 style="font-size:20px">Harga paket</h2><p>Pro Pedagang <b>${UI.rp(P.proSeller)}</b>/bulan · Sorot harian <b>${UI.rp(P.spotlightDay)}</b> · Pro Pembeli <b>${UI.rp(P.proBuyer)}</b>/bulan atau <b>${UI.rp(P.proBuyer3)}</b>/3 bulan.</p><p class="muted">Ubah di <code>assets/js/config.js</code> → <code>PRICES</code>.</p></div>
        <div class="box card"><h2 style="font-size:20px">Akses ruang tim</h2><p>Email admin: <b>${(AREAKU_CONFIG.ADMIN_EMAILS || []).map(UI.esc).join(", ")}</b></p><p class="muted">Ubah di <code>config.js</code> → <code>ADMIN_EMAILS</code>.</p></div>
        <div class="box card"><h2 style="font-size:20px">Reset data contoh</h2><p class="muted">Mengembalikan semua pedagang, pengguna, laporan, dan sponsor contoh.</p><button class="btn danger" data-act="reset" style="align-self:flex-start">Reset data contoh</button></div>`;
    }
  };

  function go(v) { current = v; document.querySelectorAll("#nav button").forEach(b => b.setAttribute("aria-current", b.dataset.v === v)); if (map) { map.remove(); map = null; } V[v](); badges(); }
  $("nav").onclick = (e) => { const b = e.target.closest("button"); if (b) go(b.dataset.v); };
  view.onclick = (e) => {
    const g = e.target.closest("[data-go]"); if (g) return go(g.dataset.go);
    const b = e.target.closest("[data-act]"); if (!b) return; const id = b.dataset.id, a = b.dataset.act, d = Store.all();
    const v = id && Store.vendor(id);
    if (a === "verify") { Store.adminUpdateVendor(id, { verified: true }); UI.toast("Pedagang disetujui & tampil di peta"); }
    if (a === "suspend") { Store.adminUpdateVendor(id, { suspended: true, open: false }); UI.toast("Lapak dinonaktifkan"); }
    if (a === "unsuspend") { Store.adminUpdateVendor(id, { suspended: false }); UI.toast("Lapak diaktifkan kembali"); }
    if (a === "pro") { Store.adminUpdateVendor(id, { pro: !v.pro }); UI.toast(v.pro ? "Pro dicabut" : "Pro diberikan"); }
    if (a === "close") { Store.adminUpdateVendor(id, { open: false }); UI.toast("Lapak ditutup oleh admin"); }
    if (a === "delete") { if (!confirm("Hapus lapak ini permanen?")) return; Store.adminDeleteVendor(id); UI.toast("Lapak dihapus"); }
    if (a === "upro") { const u = d.users.find(x => x.id === id); Store.adminUpdateUser(id, { pro: !u.pro }); }
    if (a === "udel") { if (!confirm("Hapus pengguna ini?")) return; Store.adminDeleteUser(id); }
    if (a === "rdone") Store.adminResolveReport(id, "selesai");
    if (a === "rreject") Store.adminResolveReport(id, "ditolak");
    if (a === "stoggle") { const s = d.sponsors.find(x => x.id === id); Store.adminUpdateSponsor(id, { active: !s.active }); }
    if (a === "sdel") Store.adminDeleteSponsor(id);
    if (a === "reset") { if (!confirm("Kembalikan semua data contoh? Data yang kamu tambahkan akan hilang.")) return; Store.resetDemo(); UI.toast("Data contoh dikembalikan"); }
    go(current);
  };
  $("logout").onclick = () => { Store.logout(); location.href = "index.html"; };
  window.addEventListener("storage", (e) => { if (e.key === "areaku_db_v3") { Store.refresh(); go(current); } });
  go("ringkasan");
})();
