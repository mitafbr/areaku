// =====================================================================
// AREAKU · Aplikasi Android & kontak
// - About.open(): jendela "Aplikasi & kontak" (download APK + email, YouTube, Instagram)
// - <div data-about-footer></div>: diisi otomatis dengan kartu download + kontak
// - Di dalam APK (user agent berisi "AreakuApp") tombol download disembunyikan.
// =====================================================================
(function () {
  const C = window.AREAKU_CONFIG, K = C.CONTACT || {}, esc = (s) => UI.esc(s);
  const inApp = /AreakuApp/i.test(navigator.userAgent);
  if (inApp) document.documentElement.classList.add("in-app");

  const links = () => `
    <a class="contact" href="mailto:${esc(K.email)}"><span class="ci mail">${ICON("mail", 20)}</span><span><b>Email</b><small>${esc(K.email)}</small></span></a>
    <a class="contact" href="${esc(K.youtube.url)}" target="_blank" rel="noopener"><span class="ci yt">${ICON("youtube", 20)}</span><span><b>YouTube</b><small>${esc(K.youtube.name)}</small></span></a>
    <a class="contact" href="${esc(K.instagram.url)}" target="_blank" rel="noopener"><span class="ci ig">${ICON("instagram", 20)}</span><span><b>Instagram</b><small>${esc(K.instagram.name)}</small></span></a>`;

  const apk = (base) => inApp ? "" : `
    <div class="apk-card">
      <img src="${base}assets/img/logo.png" alt="" width="56" height="56">
      <div><b>AREAKU untuk Android</b><small>Versi ${esc(C.APK_VERSION || "1.0")} · gratis · GPS untuk pedagang keliling</small></div>
      <a class="btn primary" href="${esc(C.APK_URL)}" download><i data-ic="download" data-size="18"></i>Download APK</a>
    </div>
    <details class="apk-help"><summary>Cara pasang di HP</summary>
      <ol><li>Tekan <b>Download APK</b>, tunggu sampai selesai.</li><li>Buka file <b>AREAKU.apk</b> dari notifikasi atau folder Download.</li><li>Kalau muncul peringatan, pilih <b>Setelan</b> → izinkan <b>Instal dari sumber ini</b>, lalu <b>Instal</b>.</li></ol>
    </details>`;

  let dlg;
  window.About = {
    open(base) {
      base = base || "";
      if (!dlg) { dlg = document.createElement("dialog"); dlg.className = "about-dlg"; dlg.setAttribute("aria-label", "Aplikasi dan kontak AREAKU"); document.body.appendChild(dlg); }
      dlg.innerHTML = `<button class="x auth-x" type="button" aria-label="Tutup">${ICON("close", 18)}</button>
        <p class="eyebrow" style="color:var(--salmon)">${inApp ? "Kontak" : "Aplikasi & kontak"}</p>
        <h2>${inApp ? "Hubungi tim AREAKU" : "Pakai AREAKU di HP"}</h2>
        ${apk(base)}
        <p class="about-sub">Kontak & media sosial</p>
        <div class="contacts">${links()}</div>
        <p class="muted legal" style="font-size:12px;margin-top:12px">AREAKU · Semarang · <a href="${base}privasi.html">Kebijakan Privasi</a> · <a href="${base}ketentuan.html">Ketentuan Layanan</a></p>`;
      dlg.querySelector(".x").onclick = () => dlg.close();
      if (window.paintIcons) paintIcons(dlg);
      if (!dlg.open) dlg.showModal();
    },
    footer(el, base) {
      el.innerHTML = `<div class="about-foot glass">${apk(base)}<div class="contacts row">${links()}</div><p class="muted legal" style="font-size:12px">© 2026 Tim AREAKU · <a href="${base}privasi.html">Kebijakan Privasi</a> · <a href="${base}ketentuan.html">Ketentuan Layanan</a></p></div>`;
      if (window.paintIcons) paintIcons(el);
    }
  };
  document.addEventListener("DOMContentLoaded", () => document.querySelectorAll("[data-about-footer]").forEach(el => About.footer(el, el.dataset.base || "")));
})();
