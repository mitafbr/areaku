// AREAKU · Suara kecil & musik santai (dibuat langsung dengan Web Audio, tanpa file lagu).
// Default MATI. Pengguna menyalakannya sendiri lewat tombol speaker; pilihannya diingat.
(function () {
  const get = (k) => { try { return localStorage.getItem(k) === "1"; } catch (e) { return false; } };
  const put = (k, v) => { try { localStorage.setItem(k, v ? "1" : "0"); } catch (e) {} };
  let ctx = null, master = null, musicTimer = null, step = 0;
  const ac = () => {
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination); }
    if (ctx.state === "suspended") ctx.resume(); return ctx;
  };
  function tone(f, dur, o) {
    o = o || {}; const c = ac(); if (!c) return;
    const t = c.currentTime + (o.at || 0), osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || "sine"; osc.frequency.setValueAtTime(f, t); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol || .06, t + (o.att || .01)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    osc.connect(g); g.connect(o.out || master); osc.start(t); osc.stop(t + dur + .05);
  }
  // musik: progresi akor lembut (Cmaj7 – Am7 – Fmaj7 – G6), pelan dan pelan sekali volumenya
  const CH = [[261.6, 329.6, 392, 493.9], [220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 329.6]];
  function bar() {
    const c = ac(); if (!c) return; const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1100; lp.connect(master);
    const ch = CH[step++ % CH.length];
    ch.forEach((f, i) => tone(f, 3.6, { vol: .018, att: .9, type: i % 2 ? "triangle" : "sine", out: lp }));
    tone(ch[0] / 2, 3.4, { vol: .03, att: .2, out: lp });
    [0, .75, 1.5, 2.25].forEach((t, i) => tone(ch[(i + step) % 4] * 2, .5, { at: t + .1, vol: .012, type: "triangle", out: lp }));
  }
  window.FX = {
    get sound() { return get("areaku_sound"); },
    get music() { return !!musicTimer; },
    setSound(v) { put("areaku_sound", v); if (v) this.pop(); },
    setMusic(v) { put("areaku_music", v); if (v && !musicTimer) { bar(); musicTimer = setInterval(bar, 3000); } if (!v && musicTimer) { clearInterval(musicTimer); musicTimer = null; } },
    wantsMusic: () => get("areaku_music"),
    click() { if (this.sound) tone(1200, .05, { type: "triangle", vol: .03 }); },
    pop() { if (this.sound) { tone(520, .12, { to: 880, vol: .05 }); } },
    chime() { if (this.sound) [660, 880, 1320].forEach((f, i) => tone(f, .5, { at: i * .09, vol: .045 })); },
    whoosh() { if (this.sound) tone(220, .45, { to: 900, type: "sine", vol: .025, att: .2 }); },
    on() { if (this.sound) { tone(440, .14, { vol: .05 }); tone(660, .2, { at: .1, vol: .05 }); } },
    off() { if (this.sound) { tone(660, .14, { vol: .05 }); tone(392, .2, { at: .1, vol: .05 }); } }
  };
})();
