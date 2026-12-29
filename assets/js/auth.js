// =====================================================================
// AREAKU · Masuk dengan akun Google + nomor HP (dipakai pembeli, pedagang, admin)
// - Jika GOOGLE_CLIENT_ID di config.js diisi: tombol resmi "Sign in with Google" (Google Identity Services).
// - Jika kosong (mode demo): pilih akun demo atau ketik alamat Gmail.
// - Setelah Google, pembeli & pedagang WAJIB mengisi nomor HP/WhatsApp.
// - Admin: hanya email yang sidiknya ada di ADMIN_HASHES yang bisa masuk.
// Catatan produksi: verifikasi token Google di server (Supabase signInWithIdToken),
// karena pengecekan di browser saja bisa diakali.
// =====================================================================
(function () {
  const C = window.AREAKU_CONFIG, esc = (s) => UI.esc(s);
  const DEMO = {
    buyer: [{ email: "amelia.jajan@gmail.com", name: "Amelia" }, { email: "rania.udinus@gmail.com", name: "Rania" }],
    seller: [{ email: "basreng.udin@areaku.id", name: "Mang Udin" }, { email: "leker.arifin@areaku.id", name: "Arifin" }, { email: "cimol.ahmad@areaku.id", name: "Ahmad Suberno" }],
    admin: [{ email: "admin@areaku.id", name: "Admin AREAKU" }]
  };
  const TITLE = { buyer: "Masuk untuk mulai jajan", seller: "Masuk sebagai pedagang", admin: "Masuk" };
  let dlg, opts, demoPick = false, gisReady = false, onGoogle = null, gisLoad = null;
  // muat skrip Google sekali saja, walau jendela masuk dibuka berkali-kali
  const loadGis = () => gisLoad || (gisLoad = new Promise((ok, no) => {
    if (window.google && google.accounts && google.accounts.id) return ok();
    const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true;
    s.onload = () => ok(); s.onerror = () => { gisLoad = null; no(); }; document.head.appendChild(s);
  }));

  function ui() {
    if (dlg) return dlg;
    dlg = document.createElement("dialog"); dlg.className = "auth-dlg"; dlg.setAttribute("aria-label", "Masuk");
    document.body.appendChild(dlg); return dlg;
  }
  function decodeJwt(t) { const p = t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"); return JSON.parse(decodeURIComponent(escape(atob(p)))); }

  function stepGoogle() {
    const role = opts.role, real = !!C.GOOGLE_CLIENT_ID, inApp = /AreakuApp/i.test(navigator.userAgent); demoPick = false;
    dlg.innerHTML = `<button class="x auth-x" type="button" aria-label="Tutup">${ICON("close", 18)}</button>
      <div class="auth-logo"><img src="${opts.base || ""}assets/img/logo.png" alt=""></div>
      <h2>${TITLE[role]}</h2>
      <p class="muted">${esc(opts.reason || (role === "seller" ? "Pakai akun Google, lalu nomor HP untuk dihubungi pembeli." : role === "admin" ? "Khusus tim AREAKU." : "Cukup pakai akun Google dan nomor HP. Gratis."))}</p>
      ${real ? `<p class="auth-legal">Dengan masuk, kamu menyetujui <a href="${opts.base || ""}ketentuan.html" target="_blank">Ketentuan Layanan</a> dan <a href="${opts.base || ""}privasi.html" target="_blank">Kebijakan Privasi</a> AREAKU.</p>${inApp ? `<button class="btn block gbtn" id="appG" type="button"><svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Lanjutkan dengan Google</button>` : `<div id="gsiBtn" class="gsi"></div>`}
` : `
        <div class="demo-accts">${DEMO[role].map(a => `<button class="acct" type="button" data-email="${esc(a.email)}" data-name="${esc(a.name)}"><span class="av">${esc(a.name[0])}</span><span><b>${esc(a.name)}</b><small>${esc(a.email)}</small></span></button>`).join("")}</div>
        <form class="auth-row" id="gForm"><input class="input" id="gEmail" type="email" required placeholder="atau tulis email Google-mu" autocomplete="email"><button class="btn dark" type="submit">Lanjut</button></form>
        <p class="auth-note">${ICON("lock", 14)} Mode demo: tombol Google resmi aktif setelah <code>GOOGLE_CLIENT_ID</code> diisi di config.js.</p>`}
      <p class="err" id="aErr"></p>`;
    dlg.querySelector(".auth-x").onclick = () => dlg.close();
    if (real && inApp) {
      // Di dalam APK: Google tidak mengizinkan login lewat WebView, jadi login dilakukan oleh aplikasi (google_sign_in)
      dlg.querySelector("#appG").onclick = async () => {
        const err = dlg.querySelector("#aErr"), b = dlg.querySelector("#appG"); err.textContent = "";
        if (!window.flutter_inappwebview) { err.textContent = "Aplikasi belum siap. Coba lagi sebentar."; return; }
        b.disabled = true;
        try { const r = await window.flutter_inappwebview.callHandler("googleSignIn"); b.disabled = false;
          if (r && r.email) done({ email: r.email, name: r.name || r.email.split("@")[0], picture: r.picture || "" }); else if (r && r.error) err.textContent = r.error;
        } catch (e) { b.disabled = false; err.textContent = "Login Google gagal. Coba lagi."; }
      };
    } else if (real) {
      const box = dlg.querySelector("#gsiBtn");
      const go = () => {
        if (!dlg.contains(box)) return; // jendela sudah diganti, jangan gambar di tempat lama
        if (!gisReady) { google.accounts.id.initialize({ client_id: C.GOOGLE_CLIENT_ID, callback: (r) => { const p = decodeJwt(r.credential); if (onGoogle) onGoogle({ email: p.email, name: p.name, picture: p.picture }); } }); gisReady = true; }
        onGoogle = done;
        box.innerHTML = ""; // pastikan hanya ada satu tombol Google
        google.accounts.id.renderButton(box, { theme: "outline", size: "large", shape: "pill", text: "continue_with", locale: "id", width: 300 });
      };
      loadGis().then(go, () => { dlg.querySelector("#aErr").textContent = "Tombol Google gagal dimuat. Cek koneksi internet lalu coba lagi."; });
    } else {
      dlg.querySelectorAll(".acct").forEach(b => b.onclick = () => done({ email: b.dataset.email, name: b.dataset.name }));
      dlg.querySelector("#gForm").onsubmit = (e) => { e.preventDefault(); const em = dlg.querySelector("#gEmail").value.trim(); done({ email: em, name: em.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, c => c.toUpperCase()) }); };
    }
  }

  async function done(profile) {
    if (opts.role === "admin") {
      if (!await Store.isAdminEmail(profile.email)) { dlg.querySelector("#aErr").textContent = "Akun ini tidak punya akses."; if (window.FX) FX.off(); return; }
      Store.signIn(profile, "admin"); finish(); return;
    }
    const u = Store.signIn(profile, opts.role);
    if (!u.phone) stepPhone(u); else finish();
  }

  function stepPhone(u) {
    dlg.innerHTML = `<div class="auth-logo ok">${ICON("phone", 28)}</div>
      <h2>Halo, ${esc(u.name.split(" ")[0])}!</h2>
      <p class="muted">${opts.role === "seller" ? "Nomor HP/WhatsApp wajib, supaya pembeli & admin bisa menghubungi lapakmu." : "Satu langkah lagi: nomor HP/WhatsApp untuk notifikasi pedagang favorit & voucher."}</p>
      <form id="pForm" class="phone-form">
        <label class="field">Nomor HP / WhatsApp<span class="phone"><span>+62</span><input id="pNum" inputmode="numeric" autocomplete="tel-national" required placeholder="812 3456 7890" value="${C.GOOGLE_CLIENT_ID && !demoPick ? "" : opts.role === "seller" ? "81234567890" : "85712345678"}"></span></label>
        <label class="check"><input type="checkbox" id="pOk" required checked> Saya setuju dengan ketentuan & privasi AREAKU.</label>
        <p class="err" id="pErr"></p>
        <button class="btn primary block" type="submit">Simpan & lanjut</button>
      </form>`;
    dlg.querySelector("#pForm").onsubmit = (e) => {
      e.preventDefault(); let n = dlg.querySelector("#pNum").value.replace(/\D/g, "").replace(/^62/, "").replace(/^0/, "");
      if (!/^8\d{8,11}$/.test(n)) { dlg.querySelector("#pErr").textContent = "Nomor belum benar. Contoh: 812 3456 7890"; return; }
      Store.setPhone("+62" + n); finish();
    };
  }

  function finish() { demoPick = false; if (window.FX) FX.chime(); dlg.close(); const cb = opts.onDone; opts = null; if (cb) cb(Store.user()); }

  window.Auth = {
    open(o) { opts = o || { role: "buyer" }; ui(); stepGoogle(); if (!dlg.open) dlg.showModal(); },
    // jalankan fn jika sudah masuk; kalau belum, minta masuk dulu lalu lanjutkan
    need(reason, fn, base) { const u = Store.user(); if (u) return fn(u); Auth.open({ role: "buyer", reason, onDone: fn, base }); }
  };
})();
