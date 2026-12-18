/* Startseiten-Hero: Jubiläumsanimation „100 Jahre“
   Schrott (Muttern, Scheiben, Bleche, Kupferrohre, Kabelringe, Messing-Fittings …) fliegt
   von der LKW-Waage zur „100“ zusammen, Glutwelle + Funken, Glanz, die Waage zählt herunter
   und zeigt am Ende „JUBILÄUM 100 Jahre“. Läuft einmal (ca. 8 s) und bleibt dann stehen –
   wie das Header-GIF auf helmuthhahn.de, hier aber live und an jede Bildschirmgröße angepasst. */
(() => {
  const cv = document.getElementById('scrap');
  if (!cv) return;
  const hero = cv.parentElement;
  const DUR = 7.8;

  // Layout passend zur Hero-Größe berechnen (alle x-Werte relativ zur Mitte, wie im GIF-Renderer)
  function makeLayout() {
    const r = cv.getBoundingClientRect();
    const W = Math.max(320, Math.round(r.width)), H = Math.max(420, Math.round(r.height)), CX = W / 2;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (W > 1100) {
      const u = Math.min(W * .3, 470);                       // Breite der „100“
      const nx = W - Math.max(W * .05, (W - Math.min(W, 1240)) / 2) - u * .78;
      const ny = H * .3;
      const platY = Math.min(H - 70, ny + u * .7);
      const x0 = nx - u * .62, x1 = nx + u * .22;
      return { W, H, CX, dpr, maxParts: 1500, gewicht: 100000,
        num: { x: nx - CX, y: ny, w: u, h: u * .354 },
        label: { align: 'center', x: nx - CX, s1: u * .085, s2: u * .042, y1: ny + u * .28, y2: ny + u * .345 },
        heap: { x0: x0 + 30 - CX, x1: x1 - 10 - CX, floor: platY, h: u * .2 },
        plat: { x0: x0 - CX, x1: x1 - CX, y: platY, h: Math.max(11, u * .032) },
        disp: { x: x1 + u * .1 - CX, y: platY - u * .36, w: u * .36, foot: platY + Math.max(11, u * .032) },
        ctrl: { x: nx - u * .2 - CX, y: ny - u * .45 },
        arc: [0, 0], glow: { x: nx - CX, y: ny, r: u * 1.5 }, sparkFloor: ny + u * .3 };
    }
    // Tablet/Handy: Zahl oben, Waage darunter, Text folgt unterhalb
    const u = Math.min(W * .78, 440);
    const ny = 92 + u * .177;
    const y1 = ny + u * .177 + u * .1, y2 = y1 + u * .075;
    const platY = y2 + u * .2;
    const lay = { W, H, CX, dpr, maxParts: 1100, gewicht: 100000,
      num: { x: 0, y: ny, w: u, h: u * .354 },
      label: { align: 'center', x: 0, s1: u * .095, s2: u * .05, y1, y2 },
      heap: { x0: -u * .5, x1: u * .5, floor: platY, h: u * .13 },
      plat: { x0: -u * .55, x1: u * .55, y: platY, h: Math.max(10, u * .035) },
      disp: null, ctrl: null, arc: [u * .06, u * .2], glow: { x: 0, y: ny, r: u * 1.1 }, sparkFloor: platY - 4 };
    hero.style.setProperty('--numh', Math.round(platY + lay.plat.h + 28) + 'px');
    return lay;
  }

  // Renderer (aus dem GIF-Generator übernommen)
  function build(LAY) {
    const W = LAY.W, H = LAY.H, DPR = LAY.dpr, CX = LAY.CX;
    const ctx = cv.getContext('2d');
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  let seed = 1926;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rand = (a,b) => a + rnd()*(b-a);
  const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const ease = x => x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x+2,3)/2;
  const mix = (a,b,k) => [a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k];
  const rgb = (c,m=1) => `rgb(${Math.min(255,c[0]*m)|0},${Math.min(255,c[1]*m)|0},${Math.min(255,c[2]*m)|0})`;
  function rr(c,x,y,w,h,r){ c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
  
  const M = {
    kupfer:[[190,112,58],[176,96,46],[204,128,72]], messing:[[206,170,78],[190,152,62],[218,184,98]],
    alu:[[200,205,210],[184,190,196],[214,218,222]], stahl:[[128,135,143],[110,117,125],[146,152,160]],
    rost:[[142,80,44],[120,68,40],[160,94,52]]
  };
  const TYPES = [[10,['stahl','messing']],[7,['stahl','alu','messing']],[10,['stahl','alu','rost','kupfer']],[7,['stahl','messing']],
    [14,['stahl','alu','rost']],[12,['kupfer']],[8,['kupfer']],[8,['messing']],[8,['alu']],[8,['stahl','alu','rost']],[8,['stahl','rost']]];
  const TW = TYPES.reduce((a,t)=>a+t[0],0);
  const pickType = () => { let r = rnd()*TW; for (let i=0;i<TYPES.length;i++){ r -= TYPES[i][0]; if (r<0) return i; } return 0; };
  const pick = a => a[(rnd()*a.length)|0];
  
  // ---------- Hintergrund ----------
  const bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
  {
    const b = bg.getContext('2d'); b.setTransform(DPR,0,0,DPR,0,0);
    b.fillStyle = '#0b0f18'; b.fillRect(0,0,W,H);
    const gx = CX + LAY.glow.x, gy = LAY.glow.y, gr = LAY.glow.r;
    const g = b.createRadialGradient(gx,gy,0,gx,gy,gr);
    g.addColorStop(0,'rgba(34,68,140,.85)'); g.addColorStop(.5,'rgba(20,38,80,.5)'); g.addColorStop(1,'rgba(11,15,24,0)');
    b.fillStyle = g; b.fillRect(0,0,W,H);
    const P = LAY.plat;
    if (P){
      const x0 = CX+P.x0, x1 = CX+P.x1, y = P.y, h = P.h;
      const fg = b.createRadialGradient((x0+x1)/2, y, 0, (x0+x1)/2, y, (x1-x0)*.7);
      fg.addColorStop(0,'rgba(150,85,35,.16)'); fg.addColorStop(1,'rgba(150,85,35,0)');
      b.fillStyle = fg; b.fillRect(0, 0, W, H);
      b.fillStyle = '#26282c';
      b.beginPath(); b.moveTo(x0-h*3,y+h); b.lineTo(x0,y); b.lineTo(x0,y+h); b.closePath(); b.fill();
      b.beginPath(); b.moveTo(x1+h*3,y+h); b.lineTo(x1,y); b.lineTo(x1,y+h); b.closePath(); b.fill();
      const pg = b.createLinearGradient(0,y,0,y+h);
      pg.addColorStop(0,'#5b6067'); pg.addColorStop(.18,'#3c4046'); pg.addColorStop(1,'#25282c');
      b.fillStyle = pg; b.fillRect(x0,y,x1-x0,h);
      b.strokeStyle = 'rgba(0,0,0,.55)'; b.lineWidth = 1;
      const seg = Math.max(40,(x1-x0)/6);
      for (let x = x0+seg; x < x1-4; x += seg){ b.beginPath(); b.moveTo(x+.5,y+1); b.lineTo(x+.5,y+h); b.stroke(); }
      b.strokeStyle = 'rgba(255,255,255,.07)';
      for (let x = x0+4; x < x1-4; x += 6){ b.beginPath(); b.moveTo(x,y+h*.35); b.lineTo(x+2.5,y+h*.65); b.stroke(); }
      const sw = Math.max(14,h*1.6);
      for (const xs of [x0, x1-sw]){
        b.save(); b.beginPath(); b.rect(xs,y,sw,h*.28); b.clip();
        b.fillStyle = '#d8a420'; b.fillRect(xs,y,sw,h*.28); b.fillStyle = '#1c1c1c';
        for (let k=-h; k<sw+h; k+=h*.6){ b.beginPath(); b.moveTo(xs+k,y); b.lineTo(xs+k+h*.3,y); b.lineTo(xs+k,y+h*.28); b.lineTo(xs+k-h*.3,y+h*.28); b.fill(); }
        b.restore();
      }
    }
    const D = LAY.disp;
    if (D){
      const px = CX + D.x + D.w/2;
      b.fillStyle = '#34373c'; b.fillRect(px-3, D.y + D.w*.44, 6, D.foot - D.y - D.w*.44);
      b.fillStyle = '#26282c'; b.fillRect(px-12, D.foot-4, 24, 4);
    }
  }
  
  // ---------- Zahl abtasten ----------
  const N = LAY.num;
  const off = document.createElement('canvas'); off.width = W; off.height = H;
  const o = off.getContext('2d');
  const font = s => `900 ${s}px "Arial Black","Arial Bold",Impact,sans-serif`;
  let fs = 400; o.font = font(fs);
  let m = o.measureText('100');
  let gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  fs *= Math.min(N.w / m.width, N.h / gh);
  o.font = font(fs); m = o.measureText('100');
  gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  o.fillStyle = '#fff'; o.textBaseline = 'alphabetic'; o.textAlign = 'left';
  const nx0 = CX + N.x - m.width/2, ny1 = N.y + gh/2;
  o.fillText('100', nx0 - m.actualBoundingBoxLeft*0, ny1 - m.actualBoundingBoxDescent);
  const d = o.getImageData(0,0,W,H).data;
  let step = Math.max(3, Math.round(fs/34)), pts;
  const collect = s => { pts = []; for (let y=0;y<H;y+=s) for (let x=0;x<W;x+=s) if (d[(y*W+x)*4+3] > 128) pts.push([x,y]); };
  collect(step); while (pts.length > LAY.maxParts) { step++; collect(step); }
  const NX0 = Math.min(...pts.map(q=>q[0])), NX1 = Math.max(...pts.map(q=>q[0]));
  const NY0 = Math.min(...pts.map(q=>q[1])), NY1 = Math.max(...pts.map(q=>q[1]));
  
  const Hp = LAY.heap;
  const hx0 = CX + Hp.x0, hx1 = CX + Hp.x1, mc = (hx0+hx1)/2, mwid = (hx1-hx0)*.4;
  const parts = pts.map(([x,y]) => {
    const type = pickType();
    const big = (type===4||type===10) ? rand(1.05,1.3) : 1;
    const hx = rand(hx0,hx1);
    const mound = Hp.h*Math.exp(-Math.pow((hx-mc)/mwid,2));
    const p = {
      tx: x + rand(-step*.15,step*.15), ty: y + rand(-step*.15,step*.15),
      hx, hy: Hp.floor - 2 - rnd()*mound,
      s: step*rand(.55,.78)*big, type, c: pick(M[pick(TYPES[type][1])]), br: rand(.85,1.12),
      rf: rand(0,Math.PI*2), spin: rand(-8,8), arc: rand(LAY.arc[0], LAY.arc[1]),
      d1: ((x-NX0)/(NX1-NX0))*.9 + rnd()*.25, landed:false
    };
    // Kontrollpunkt der Flugbahn (Bogen außen um den Slider-Text herum)
    if (LAY.ctrl){ p.cx = CX + LAY.ctrl.x + rand(-20,20); p.cy = LAY.ctrl.y + rand(-20,20); }
    return p;
  });
  // Haufen: große Teile nach hinten
  parts.sort((a,b)=>a.hy-b.hy);
  
  let sparks = [];
  function spark(x,y,n,pw){ for (let i=0;i<n;i++){ if (sparks.length>500) return; const an = rand(-Math.PI*.95,-Math.PI*.05), v = rand(60,240)*pw; sparks.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,l:rand(.35,.9)}); } }
  
  function shape(x,y,s,a,type,col){
    ctx.save(); ctx.translate(x,y); ctx.rotate(a);
    const c = rgb(col), dk = rgb(col,.55), hl = rgb(col,1.3);
    ctx.fillStyle = c; ctx.beginPath();
    switch(type){
      case 0: for (let i=0;i<6;i++){ const q=i*Math.PI/3; ctx.lineTo(Math.cos(q)*s,Math.sin(q)*s); } ctx.closePath(); ctx.moveTo(s*.42,0); ctx.arc(0,0,s*.42,0,Math.PI*2,true); ctx.fill('evenodd'); break;
      case 1: ctx.arc(0,0,s,0,Math.PI*2); ctx.moveTo(s*.4,0); ctx.arc(0,0,s*.4,0,Math.PI*2,true); ctx.fill('evenodd'); break;
      case 2: ctx.moveTo(s,-s*.3); ctx.lineTo(-s*.8,-s*.75); ctx.lineTo(-s*.4,s*.85); ctx.closePath(); ctx.fill(); break;
      case 3: ctx.rect(-s,-s*.26,s*2,s*.52); ctx.rect(-s,-s*.62,s*.5,s*1.24); ctx.fill(); break;
      case 4: ctx.rect(-s*1.15,-s*.75,s*2.3,s*1.5); for (const hx of [-.78,.78]) for (const hy of [-.42,.42]){ ctx.moveTo(s*hx+s*.14,s*hy); ctx.arc(s*hx,s*hy,s*.14,0,Math.PI*2,true); } ctx.fill('evenodd'); ctx.fillStyle = hl; ctx.fillRect(-s*1.15,-s*.75,s*2.3,s*.14); break;
      case 5: ctx.rect(-s*1.2,-s*.28,s*2.4,s*.56); ctx.fill(); ctx.fillStyle = hl; ctx.fillRect(-s*1.2,-s*.2,s*2.4,s*.12); ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(s*1.2,0,s*.14,s*.28,0,0,Math.PI*2); ctx.fill(); break;
      case 6: ctx.strokeStyle = c; ctx.lineWidth = s*.2; ctx.arc(0,0,s*.85,0,Math.PI*2); ctx.stroke(); ctx.beginPath(); ctx.arc(s*.08,0,s*.55,0,Math.PI*2); ctx.stroke(); ctx.strokeStyle = dk; ctx.lineWidth = s*.1; ctx.beginPath(); ctx.arc(s*.04,0,s*.7,0,Math.PI*2); ctx.stroke(); break;
      case 7: ctx.rect(-s,-s*.3,s*2,s*.6); ctx.rect(-s*.3,-s*.3,s*.6,s*1.2); ctx.fill(); ctx.fillStyle = dk; ctx.fillRect(-s,-s*.3,s*.18,s*.6); ctx.fillRect(s*.82,-s*.3,s*.18,s*.6); ctx.fillRect(-s*.3,s*.72,s*.6,s*.18); break;
      case 8: rr(ctx,-s*.6,-s*.95,s*1.2,s*1.9,s*.18); ctx.fill(); ctx.fillStyle = dk; ctx.fillRect(-s*.6,-s*.8,s*1.2,s*.1); ctx.fillRect(-s*.6,s*.7,s*1.2,s*.1); ctx.fillStyle = hl; ctx.fillRect(-s*.35,-s*.6,s*.14,s*1.2); break;
      case 9: ctx.moveTo(-s*1.1,-s*.8); ctx.lineTo(-s*.75,-s*.8); ctx.lineTo(-s*.75,s*.45); ctx.lineTo(s*1.1,s*.45); ctx.lineTo(s*1.1,s*.8); ctx.lineTo(-s*1.1,s*.8); ctx.closePath(); ctx.fill(); break;
      case 10: ctx.rect(-s*1.3,-s*.5,s*2.6,s*.18); ctx.rect(-s*1.3,s*.32,s*2.6,s*.18); ctx.fill(); ctx.fillStyle = dk; ctx.fillRect(-s*1.3,-s*.32,s*2.6,s*.64); ctx.fillStyle = hl; ctx.fillRect(-s*1.3,-s*.5,s*2.6,s*.06); break;
    }
    ctx.restore();
  }
  
  let shown = LAY.gewicht, shownTarget = LAY.gewicht;
  function drawDisplay(kg, jub){
    const D = LAY.disp, x = CX + D.x, y = D.y, w = D.w, h = w*.44;
    ctx.fillStyle = '#1d1f22'; ctx.beginPath(); rr(ctx,x-4,y-4,w+8,h+8,6); ctx.fill();
    ctx.fillStyle = '#060606'; ctx.beginPath(); rr(ctx,x,y,w,h,3); ctx.fill();
    ctx.fillStyle = '#7d848c';
    ctx.font = `600 ${Math.round(h*.17)}px "Segoe UI",Roboto,Arial,sans-serif`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(jub ? 'JUBILÄUM' : 'LKW-WAAGE', x+h*.14, y+h*.1);
    const unit = jub ? 'Jahre' : 'kg';
    ctx.textAlign = 'right'; ctx.fillText(unit, x+w-h*.14, y+h*.1);
    const uw = ctx.measureText(unit).width;
    ctx.fillStyle = Math.abs(kg - shownTarget) < 25 ? '#46d36b' : '#2a3a2e';
    ctx.beginPath(); ctx.arc(x+w-h*.14-uw-h*.13, y+h*.19, h*.05, 0, Math.PI*2); ctx.fill();
    const txt = jub ? '100' : kg.toLocaleString('de-DE');
    ctx.font = `700 ${Math.round(h*.46)}px "Consolas","Courier New",monospace`;
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'right';
    ctx.shadowColor = 'rgba(255,80,30,.85)'; ctx.shadowBlur = h*.18;
    ctx.fillStyle = '#ff5a2a'; ctx.fillText(txt, x+w-h*.14, y+h*.86);
    ctx.shadowBlur = 0;
  }
  
  function drawLabel(a){
    if (a <= 0) return;
    const L = LAY.label;
    ctx.save(); ctx.globalAlpha = a;
    const dy = (1-a)*10;
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = L.align;
    const x = CX + L.x;
    ctx.fillStyle = '#e8edf5';
    ctx.font = `700 ${L.s1}px "Segoe UI","Helvetica Neue",Arial,sans-serif`;
    ctx.letterSpacing = (L.s1*.18)+'px';
    ctx.fillText('JAHRE', x + (L.align==='center' ? L.s1*.09 : 0), L.y1 + dy);
    ctx.fillStyle = '#6aa6ff';
    ctx.font = `500 ${L.s2}px "Segoe UI","Helvetica Neue",Arial,sans-serif`;
    ctx.letterSpacing = (L.s2*.14)+'px';
    ctx.fillText('1926 – 2026', x + (L.align==='center' ? L.s2*.07 : 0), L.y2 + dy);
    ctx.restore();
  }
  
  let lastT = 0;
  function renderAt(t){
    const dt = Math.max(0, t - lastT); lastT = t;
    ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(bg,0,0); ctx.setTransform(DPR,0,0,DPR,0,0);
    const glows = []; let onScale = 0;
    const bw = NX1-NX0;
    for (const p of parts){
      let k = ease(clamp((t-.5-p.d1)/1.6)), x, y, heat = 0, sh = 0;
      if (p.cx !== undefined){
        const u = 1-k;
        x = u*u*p.hx + 2*u*k*p.cx + k*k*p.tx;
        y = u*u*p.hy + 2*u*k*p.cy + k*k*p.ty;
      } else {
        x = p.hx + (p.tx-p.hx)*k;
        y = p.hy + (p.ty-p.hy)*k - Math.sin(k*Math.PI)*p.arc;
      }
      const a = p.rf + p.spin*(1-k);
      if (k < .01) onScale++;
      if (k >= 1 && !p.landed){ p.landed = true; if (rnd() < .2) spark(x,y,2,.5); }
      if (t > 3 && t < 5.4){
        const wx = NX0 - bw*.3 + (t-3)/1.3*(bw*1.6);
        heat = Math.max(0, 1 - Math.abs(p.tx-wx)/(bw*.22));
        if (p.tx < wx) heat = Math.max(heat, Math.max(0,1-(wx-p.tx)/(bw*.9))*.35);
        if (heat > .8 && rnd() < .035) spark(x,y,1,1);
      }
      if (t > 5.2 && t < 7.6){
        const u = p.tx + p.ty*.5, u0 = NX0 + NY0*.5, u1 = NX1 + NY1*.5, pos = u0 - 60 + (t-5.2)/2.2*(u1-u0+120);
        sh = Math.max(0, 1 - Math.abs(u-pos)/45);
      }
      let col = p.c.map(v => v*p.br*(.6+.4*k));
      if (heat > 0){
        col = mix(col,[255,150,50],Math.min(1,heat*1.4));
        if (heat > .6) col = mix(col,[255,245,215],(heat-.6)/.4);
        if (heat > .3) glows.push([x,y,p.s,heat]);
      }
      if (sh > 0) col = col.map(v => Math.min(255, v + 110*sh));
      shape(x,y,p.s,a,p.type,col);
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const [x,y,s,h] of glows){ ctx.fillStyle = `rgba(255,130,40,${h*.18})`; ctx.beginPath(); ctx.arc(x,y,s*2.6,0,Math.PI*2); ctx.fill(); }
    ctx.lineWidth = 1.3;
    for (let i = sparks.length-1; i >= 0; i--){
      const s = sparks[i];
      s.vy += 600*dt; s.x += s.vx*dt; s.y += s.vy*dt; s.l -= dt;
      if (s.l <= 0 || s.y > LAY.sparkFloor){ sparks.splice(i,1); continue; }
      ctx.strokeStyle = `hsla(${35+s.l*15},100%,${60+s.l*20}%,${Math.min(1,s.l*1.4)})`;
      ctx.beginPath(); ctx.moveTo(s.x,s.y); ctx.lineTo(s.x-s.vx*.03,s.y-s.vy*.03); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    if (LAY.disp){
      shownTarget = Math.round(LAY.gewicht * onScale / parts.length / 20) * 20;
      shown += (shownTarget - shown) * Math.min(1, dt*6);
      if (Math.abs(shownTarget - shown) < 10) shown = shownTarget;
      const jub = t > 5.0 && shownTarget === 0 && !(t < 5.5 && ((t*8)|0) % 2);
      drawDisplay(Math.round(shown/20)*20, jub);
    }
    drawLabel(clamp((t-3.8)/1));
    return parts.length;
  }
    return renderAt;
  }

  let render = null, raf = 0, t0 = 0, done = false, running = false;
  function frame(now) {
    const t = Math.min(DUR, (now - t0) / 1000);
    render(t);
    if (t < DUR) raf = requestAnimationFrame(frame); else { done = true; running = false; }
  }
  function play() {
    cancelAnimationFrame(raf);
    let lay = makeLayout();
    if (lay.W <= 1100) lay = makeLayout();            // 2. Durchlauf nach Platzreservierung
    render = build(lay);
    if (done) { // nach Größenänderung: Endbild zeigen
      for (let t = 0; t <= DUR; t += 1 / 30) render(t);
      return;
    }
    running = true; t0 = performance.now(); raf = requestAnimationFrame(frame);
  }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (!running) { done = true; play(); } }, 250); });
  const go = () => play();
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
})();
