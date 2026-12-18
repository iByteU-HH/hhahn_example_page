/* Startseiten-Hero: Schrott fliegt zur „100“ zusammen (Canvas, ohne Bibliotheken)
   – Teile: Muttern, Scheiben, Bleche, Kupferrohre, Kabelringe, Messing-Fittings …
   – danach Glut-Welle, Funken und Glanz; anschließend ruhiges Schimmern
   – respektiert prefers-reduced-motion (zeigt direkt das Endbild) */
(() => {
  const cv = document.getElementById('scrap');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, DPR, parts, sparks, NX0, NX1, NY0, NY1, label, t0, lastT, raf, done = false, mx = 0, my = 0;

  let seed = 1926;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rand = (a, b) => a + rnd() * (b - a);
  const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const rgb = (c, m = 1) => `rgb(${Math.min(255, c[0] * m) | 0},${Math.min(255, c[1] * m) | 0},${Math.min(255, c[2] * m) | 0})`;
  function rr(c, x, y, w, h, r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  const M = {
    kupfer: [[190, 112, 58], [176, 96, 46], [204, 128, 72]], messing: [[206, 170, 78], [190, 152, 62], [218, 184, 98]],
    alu: [[200, 205, 210], [184, 190, 196], [214, 218, 222]], stahl: [[128, 135, 143], [110, 117, 125], [146, 152, 160]],
    rost: [[142, 80, 44], [120, 68, 40], [160, 94, 52]]
  };
  const TYPES = [[10, ['stahl', 'messing']], [7, ['stahl', 'alu', 'messing']], [10, ['stahl', 'alu', 'rost', 'kupfer']], [7, ['stahl', 'messing']],
    [14, ['stahl', 'alu', 'rost']], [12, ['kupfer']], [8, ['kupfer']], [8, ['messing']], [8, ['alu']], [8, ['stahl', 'alu', 'rost']], [8, ['stahl', 'rost']]];
  const TW = TYPES.reduce((a, t) => a + t[0], 0);
  const pickType = () => { let r = rnd() * TW; for (let i = 0; i < TYPES.length; i++) { r -= TYPES[i][0]; if (r < 0) return i; } return 0; };
  const pick = a => a[(rnd() * a.length) | 0];

  function layout() {
    const r = cv.getBoundingClientRect();
    W = Math.max(320, r.width); H = Math.max(400, r.height);
    DPR = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    seed = 1926;
    const wide = W > 1100;
    // Ziel-Box der „100“
    const bw = wide ? Math.min(W * .36, 600) : Math.min(W * .78, 460);
    const bh = bw * .42;
    const cx = wide ? W - Math.max(W * .06, (W - Math.min(W, 1240)) / 2 + 20) - bw / 2 : W * .5;
    const cy = wide ? H * .36 : 92 + bh * .5;
    label = { x: cx, y: cy + bh * .5 + Math.max(26, bw * .07), s1: Math.max(14, bw * .05), s2: Math.max(11, bw * .032) };
    cv.parentElement.style.setProperty('--numh', wide ? '0px' : Math.round(label.y + label.s1 * 1.35 + label.s2 + 24) + 'px');

    const off = document.createElement('canvas'); off.width = Math.ceil(W); off.height = Math.ceil(H);
    const o = off.getContext('2d');
    const font = s => `900 ${s}px "Arial Black","Arial Bold","Inter Display",Impact,sans-serif`;
    let fs = 400; o.font = font(fs);
    let m = o.measureText('100'), gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    fs *= Math.min(bw / m.width, bh / gh); o.font = font(fs); m = o.measureText('100');
    gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    o.fillStyle = '#fff';
    o.fillText('100', cx - m.width / 2, cy + gh / 2 - m.actualBoundingBoxDescent);
    const d = o.getImageData(0, 0, off.width, off.height).data;
    const maxParts = wide ? 1400 : 800;
    let step = Math.max(3, Math.round(fs / 34)), pts;
    const collect = s => { pts = []; for (let y = 0; y < off.height; y += s) for (let x = 0; x < off.width; x += s) if (d[(y * off.width + x) * 4 + 3] > 128) pts.push([x, y]); };
    collect(step); while (pts.length > maxParts) { step++; collect(step); }
    NX0 = Math.min(...pts.map(q => q[0])); NX1 = Math.max(...pts.map(q => q[0]));
    NY0 = Math.min(...pts.map(q => q[1])); NY1 = Math.max(...pts.map(q => q[1]));

    // Schrotthaufen unten (rechts auf Desktop, mittig auf Mobil)
    const hx0 = wide ? W * .52 : W * .05, hx1 = wide ? W * 1.02 : W * .95, floor = H + 6, hh = H * (wide ? .14 : .1);
    const mc = (hx0 + hx1) / 2, mw = (hx1 - hx0) * .4;
    parts = pts.map(([x, y]) => {
      const type = pickType();
      const big = (type === 4 || type === 10) ? rand(1.05, 1.3) : 1;
      const hx = rand(hx0, hx1);
      return {
        tx: x + rand(-step * .15, step * .15), ty: y + rand(-step * .15, step * .15),
        hx, hy: floor - rnd() * hh * Math.exp(-Math.pow((hx - mc) / mw, 2)),
        s: step * rand(.55, .78) * big, type, c: pick(M[pick(TYPES[type][1])]), br: rand(.85, 1.12),
        rf: rand(0, Math.PI * 2), spin: rand(-8, 8), arc: rand(H * .12, H * .32),
        d1: ((x - NX0) / (NX1 - NX0)) * .9 + rnd() * .25, landed: false, z: rand(.4, 1)
      };
    }).sort((a, b) => a.hy - b.hy);
    sparks = [];
  }

  function spark(x, y, n, pw) { for (let i = 0; i < n; i++) { if (sparks.length > 400) return; const an = rand(-Math.PI * .95, -Math.PI * .05), v = rand(60, 240) * pw; sparks.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, l: rand(.35, .9) }); } }

  function shape(x, y, s, a, type, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    const c = rgb(col), dk = rgb(col, .55), hl = rgb(col, 1.3);
    ctx.fillStyle = c; ctx.beginPath();
    switch (type) {
      case 0: for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3; ctx.lineTo(Math.cos(q) * s, Math.sin(q) * s); } ctx.closePath(); ctx.moveTo(s * .42, 0); ctx.arc(0, 0, s * .42, 0, Math.PI * 2, true); ctx.fill('evenodd'); break;
      case 1: ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.moveTo(s * .4, 0); ctx.arc(0, 0, s * .4, 0, Math.PI * 2, true); ctx.fill('evenodd'); break;
      case 2: ctx.moveTo(s, -s * .3); ctx.lineTo(-s * .8, -s * .75); ctx.lineTo(-s * .4, s * .85); ctx.closePath(); ctx.fill(); break;
      case 3: ctx.rect(-s, -s * .26, s * 2, s * .52); ctx.rect(-s, -s * .62, s * .5, s * 1.24); ctx.fill(); break;
      case 4: ctx.rect(-s * 1.15, -s * .75, s * 2.3, s * 1.5); for (const hx of [-.78, .78]) for (const hy of [-.42, .42]) { ctx.moveTo(s * hx + s * .14, s * hy); ctx.arc(s * hx, s * hy, s * .14, 0, Math.PI * 2, true); } ctx.fill('evenodd'); ctx.fillStyle = hl; ctx.fillRect(-s * 1.15, -s * .75, s * 2.3, s * .14); break;
      case 5: ctx.rect(-s * 1.2, -s * .28, s * 2.4, s * .56); ctx.fill(); ctx.fillStyle = hl; ctx.fillRect(-s * 1.2, -s * .2, s * 2.4, s * .12); ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(s * 1.2, 0, s * .14, s * .28, 0, 0, Math.PI * 2); ctx.fill(); break;
      case 6: ctx.strokeStyle = c; ctx.lineWidth = s * .2; ctx.arc(0, 0, s * .85, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(s * .08, 0, s * .55, 0, Math.PI * 2); ctx.stroke(); break;
      case 7: ctx.rect(-s, -s * .3, s * 2, s * .6); ctx.rect(-s * .3, -s * .3, s * .6, s * 1.2); ctx.fill(); ctx.fillStyle = dk; ctx.fillRect(-s, -s * .3, s * .18, s * .6); ctx.fillRect(s * .82, -s * .3, s * .18, s * .6); break;
      case 8: rr(ctx, -s * .6, -s * .95, s * 1.2, s * 1.9, s * .18); ctx.fill(); ctx.fillStyle = dk; ctx.fillRect(-s * .6, -s * .8, s * 1.2, s * .1); ctx.fillRect(-s * .6, s * .7, s * 1.2, s * .1); ctx.fillStyle = hl; ctx.fillRect(-s * .35, -s * .6, s * .14, s * 1.2); break;
      case 9: ctx.moveTo(-s * 1.1, -s * .8); ctx.lineTo(-s * .75, -s * .8); ctx.lineTo(-s * .75, s * .45); ctx.lineTo(s * 1.1, s * .45); ctx.lineTo(s * 1.1, s * .8); ctx.lineTo(-s * 1.1, s * .8); ctx.closePath(); ctx.fill(); break;
      case 10: ctx.rect(-s * 1.3, -s * .5, s * 2.6, s * .18); ctx.rect(-s * 1.3, s * .32, s * 2.6, s * .18); ctx.fill(); ctx.fillStyle = dk; ctx.fillRect(-s * 1.3, -s * .32, s * 2.6, s * .64); break;
    }
    ctx.restore();
  }

  function bg() {
    const lg = ctx.createLinearGradient(0, 0, W, H); lg.addColorStop(0, '#0c1a3c'); lg.addColorStop(1, '#0a1430');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
    const gx = (NX0 + NX1) / 2, gy = (NY0 + NY1) / 2;
    const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(W, H) * .6);
    g.addColorStop(0, 'rgba(48,96,190,.85)'); g.addColorStop(.45, 'rgba(24,52,112,.55)'); g.addColorStop(1, 'rgba(12,26,60,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // feines Raster wie Riffelblech
    ctx.strokeStyle = 'rgba(160,200,255,.05)'; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); ctx.stroke(); }
  }

  function label_(a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const dy = (1 - a) * 10;
    ctx.fillStyle = '#ece6dc'; ctx.font = `700 ${label.s1}px "Inter Display","Segoe UI",Arial,sans-serif`;
    ctx.letterSpacing = (label.s1 * .3) + 'px';
    ctx.fillText('JAHRE', label.x + label.s1 * .15, label.y + dy);
    ctx.fillStyle = '#8cb8ff'; ctx.font = `500 ${label.s2}px "Inter","Segoe UI",Arial,sans-serif`;
    ctx.letterSpacing = (label.s2 * .2) + 'px';
    ctx.fillText('1926 – 2026', label.x + label.s2 * .1, label.y + label.s1 * 1.35 + dy);
    ctx.restore();
  }

  function frame(t, dt) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    bg();
    const glows = [], bw = NX1 - NX0, final = t > 7.8;
    // sanftes Schimmern im Ruhezustand
    const idle = final ? ((t - 7.8) % 6) / 6 : -1;
    for (const p of parts) {
      const k = ease(clamp((t - .4 - p.d1) / 1.6));
      let x = p.hx + (p.tx - p.hx) * k, y = p.hy + (p.ty - p.hy) * k - Math.sin(k * Math.PI) * p.arc, heat = 0, sh = 0;
      if (final) { x += mx * 6 * p.z; y += my * 6 * p.z; }
      const a = p.rf + p.spin * (1 - k);
      if (k >= 1 && !p.landed) { p.landed = true; if (rnd() < .15) spark(x, y, 2, .5); }
      if (t > 3 && t < 5.4) {
        const wx = NX0 - bw * .3 + (t - 3) / 1.3 * (bw * 1.6);
        heat = Math.max(0, 1 - Math.abs(p.tx - wx) / (bw * .22));
        if (p.tx < wx) heat = Math.max(heat, Math.max(0, 1 - (wx - p.tx) / (bw * .9)) * .35);
        if (heat > .8 && rnd() < .03) spark(x, y, 1, 1);
      }
      const u = p.tx + p.ty * .5, u0 = NX0 + NY0 * .5, u1 = NX1 + NY1 * .5;
      if (t > 5.2 && t < 7.6) { const pos = u0 - 60 + (t - 5.2) / 2.2 * (u1 - u0 + 120); sh = Math.max(0, 1 - Math.abs(u - pos) / 45); }
      if (idle >= 0 && idle < .45) { const pos = u0 - 80 + idle / .45 * (u1 - u0 + 160); sh = Math.max(0, 1 - Math.abs(u - pos) / 60) * .6; }
      let col = p.c.map(v => v * p.br * (.6 + .4 * k));
      if (heat > 0) {
        col = mix(col, [255, 150, 50], Math.min(1, heat * 1.4));
        if (heat > .6) col = mix(col, [255, 245, 215], (heat - .6) / .4);
        if (heat > .3) glows.push([x, y, p.s, heat]);
      }
      if (sh > 0) col = col.map(v => Math.min(255, v + 110 * sh));
      shape(x, y, p.s, a, p.type, col);
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, s, h] of glows) { ctx.fillStyle = `rgba(255,130,40,${h * .18})`; ctx.beginPath(); ctx.arc(x, y, s * 2.6, 0, Math.PI * 2); ctx.fill(); }
    ctx.lineWidth = 1.3;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.vy += 600 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.l -= dt;
      if (s.l <= 0 || s.y > H) { sparks.splice(i, 1); continue; }
      ctx.strokeStyle = `hsla(${35 + s.l * 15},100%,${60 + s.l * 20}%,${Math.min(1, s.l * 1.4)})`;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * .03, s.y - s.vy * .03); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    label_(clamp((t - 3.8) / 1));
  }

  function loop(now) {
    const t = (now - t0) / 1000, dt = Math.min(.05, Math.max(0, t - lastT)); lastT = t;
    frame(t, dt);
    raf = requestAnimationFrame(loop);
  }

  function start(skip) {
    cancelAnimationFrame(raf);
    layout(); if (W <= 1100) layout(); // 2. Durchlauf: Höhe nach Platzreservierung
    if (reduced) { parts.forEach(p => p.landed = true); frame(9.9, 0); return; }
    t0 = performance.now() - (skip ? 9000 : 0); lastT = skip ? 9 : 0;
    raf = requestAnimationFrame(loop);
  }

  // Nur animieren, wenn sichtbar (spart Akku)
  new IntersectionObserver(([e]) => {
    if (reduced) return;
    if (!e.isIntersecting) cancelAnimationFrame(raf);
    else if (t0) { raf = requestAnimationFrame(loop); }
  }).observe(cv);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => start(true), 200); });
  (document.fonts?.ready || Promise.resolve()).then(() => start(false));
})();
