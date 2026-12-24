// AREAKU · Ikon SVG (garis, 24×24). Satu gaya untuk semua: pin, daftar, tombol.
(function () {
  const P = {
    // jenis usaha
    gerobak: '<path d="M5.2 3.5h11.6l1.7 3.5h-15z"/><path d="M3.5 7c0 1 .8 1.7 1.75 1.7S7 8 7 7c0 1 .8 1.7 1.75 1.7S10.5 8 10.5 7c0 1 .8 1.7 1.75 1.7S14 8 14 7c0 1 .8 1.7 1.75 1.7S17.5 8 17.5 7"/><path d="M5 8.7V12M16 8.7V12"/><circle cx="10.5" cy="10.3" r=".9"/><path d="M3.5 12h14v4.5h-14z"/><path d="M17.5 13.5H20l1.5-2"/><circle cx="7" cy="19" r="2"/><circle cx="14.5" cy="19.4" r="1.4"/>',
    pkl: '<path d="M3 8 5 4h14l2 4"/><path d="M3 8c0 1.4 1 2.2 2.25 2.2S7.5 9.4 7.5 8c0 1.4 1 2.2 2.25 2.2S12 9.4 12 8c0 1.4 1 2.2 2.25 2.2S16.5 9.4 16.5 8c0 1.4 1 2.2 2.25 2.2S21 9.4 21 8"/><path d="M5 10.2V20M19 10.2V20M3.5 20h17"/><path d="M8 15h8v5H8z"/>',
    pasar_kaget: '<path d="M2 10 5.5 5 9 10z"/><path d="M15 10l3.5-5L22 10z"/><path d="M8.5 9 12 4l3.5 5"/><path d="M3 10v9M8 10v9M16 10v9M21 10v9M2 19h20"/><path d="M10 14h4v5h-4z"/>',
    resto: '<path d="M3.5 12h17a8.5 7 0 0 1-17 0z"/><path d="M8 20h8"/><path d="M14 3.5 18 10M17.5 3 19.5 10"/><path d="M8.5 9.5c-.8-1 .8-2 0-3M11.5 9.5c-.8-1 .8-2 0-3"/>',
    cepat_saji: '<path d="M4 10a8 5 0 0 1 16 0z"/><path d="M3.5 13.5h17"/><path d="M4 16.5h16l-1 3H5z"/><path d="M9 7h.01M13 6.5h.01M15.5 8h.01"/>',
    kafe: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3"/><path d="M3 21h14"/>',
    roti: '<path d="M5 19V11a4 4 0 0 1-1-7.5C6 2.5 8 3 9 4c1.5-1.5 4.5-1.5 6 0 1-1 3-1.5 5-.5a4 4 0 0 1-1 8v8z"/><path d="M9 9l1 2M14 8.5l1 2"/>',
    pasar: '<path d="M2.5 9 12 3.5 21.5 9"/><path d="M4 9v11M20 9v11M2.5 20h19"/><path d="M8 20v-6h8v6"/><path d="M7 11.5h10"/>',
    kios: '<path d="M4 10v10h16V10"/><path d="M3 4h18l1 5H2z"/><path d="M2 9c0 1.2 1 2 2 2s2-.8 2-2c0 1.2 1 2 2 2s2-.8 2-2c0 1.2 1 2 2 2s2-.8 2-2c0 1.2 1 2 2 2s2-.8 2-2c0 1.2 1 2 2 2s2-.8 2-2"/><path d="M10 20v-5h4v5"/>',
    swalayan: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M9 12a3 3 0 0 0 6 0"/>',
    // antarmuka
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    locate: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/>',
    home: '<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0C18.5 14.9 12 21 12 21z"/><circle cx="12" cy="10" r="2.4"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/>',
    crown: '<path d="m3 8 4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
    route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="m9 21 2.5-6 2.5 2v4M7 12l3-4h4l2 4 2 1M11.5 15 10 8"/>',
    star: '<path d="m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.5-5-2.6-5 2.6 1-5.5-4.1-4 5.6-.8z"/>',
    sound: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    mute: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="m16 10 4 4M20 10l-4 4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5a8 8 0 0 1 16 0"/>',
    logout: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
    power: '<path d="M12 3v8"/><path d="M7 5.8a8 8 0 1 0 10 0"/>',
    phone: '<path d="M6 3h4l1.5 4.5-2.5 1.5a11 11 0 0 0 6 6l1.5-2.5L21 14v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10.2 9.3 4.6 2.7-4.6 2.7z"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.8"/><path d="M17 7h.01"/>',
    download: '<path d="M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5"/><path d="M4.5 16v2.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V16"/>',
    smartphone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    ticket: '<path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 1 0-4V4H3z" transform="translate(0 2)"/><path d="M14 6v2M14 11v2M14 16v2"/>'
  };
  window.ICON = (name, size, cls) => `<svg class="ic${cls ? " " + cls : ""}" width="${size || 20}" height="${size || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.pkl}</svg>`;
  // isi semua elemen <i data-ic="nama"> di halaman
  window.paintIcons = (root) => (root || document).querySelectorAll("[data-ic]").forEach(el => { el.innerHTML = ICON(el.dataset.ic, +el.dataset.size || 20); });
})();
