// =====================================================================
// AREAKU · Tautan email
// - Laptop/PC: tautan mailto: dibuka sebagai pesan baru di Gmail (tab baru),
//   karena mailto: tidak bereaksi kalau tidak ada aplikasi email.
// - HP & APK: mailto: dibiarkan, supaya terbuka di aplikasi Gmail/email.
// =====================================================================
(function () {
  const ua = navigator.userAgent;
  const iPad = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/Android|iPhone|iPad|iPod|Mobile|AreakuApp/i.test(ua) || iPad) return;

  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a) return;
    const m = new URL(a.href), q = new URLSearchParams({ view: "cm", fs: "1", to: decodeURIComponent(m.pathname) });
    const su = m.searchParams.get("subject");
    if (su) q.set("su", su);
    a.href = "https://mail.google.com/mail/?" + q;
    a.target = "_blank";
    a.rel = "noopener";
  }, true);
})();
