/* Helmuth Hahn – Interaktionen (ohne Bibliotheken) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header beim Scrollen */
  const header = $('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Mobile Navigation */
  const burger = $('.burger');
  burger?.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('.menu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('nav-open')));

  /* Überschriften wortweise einblenden */
  $$('.split-text').forEach(el => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.append(s); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
  });

  /* Reveal beim Scrollen */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal,.split-text').forEach(el => reduced ? el.classList.add('in') : io.observe(el));

  /* Zahlen hochzählen */
  const fmt = new Intl.NumberFormat('de-DE');
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, dur = 1600, t0 = performance.now();
    const plain = el.hasAttribute('data-plain');
    const tick = t => {
      const k = Math.min(1, (t - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 4)));
      el.firstChild.nodeValue = plain ? v : fmt.format(v);
      if (k < 1) requestAnimationFrame(tick);
    };
    reduced ? (el.firstChild.nodeValue = plain ? to : fmt.format(to)) : requestAnimationFrame(tick);
    cio.unobserve(el);
  }), { threshold: .5 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* Licht-Spot auf Karten */
  $$('.card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  /* Parallax im Seitenkopf */
  const pbg = $('.page-hero .bg');
  if (pbg && !reduced) {
    let raf = 0;
    addEventListener('scroll', () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; pbg.style.transform = `translate3d(0,${Math.min(scrollY, 900) * .25}px,0) scale(1.04)`; });
    }, { passive: true });
  }

  /* Timeline-Linie wächst mit */
  const tl = $('.timeline');
  if (tl && !reduced) {
    const upd = () => {
      const r = tl.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .8)));
      tl.style.setProperty('--p', p.toFixed(3));
    };
    addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* Öffnungszeiten – live (Zeitzone Hamburg) */
  const HOURS = { 1: [7 * 60, 16 * 60], 2: [7 * 60, 16 * 60], 3: [7 * 60, 16 * 60], 4: [7 * 60, 16 * 60], 5: [7 * 60, 15 * 60 + 45] };
  const now = () => {
    const p = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const g = t => p.find(x => x.type === t).value;
    const wd = ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'].indexOf(g('weekday'));
    return { wd, min: +g('hour') * 60 + +g('minute') };
  };
  const updStatus = () => {
    const { wd, min } = now(), h = HOURS[wd];
    let open = false, txt;
    if (h && min >= h[0] && min < h[1]) {
      open = true;
      const last = h[1] - 30;
      txt = min < last ? `Jetzt geöffnet · Annahme bis ${String(last / 60 | 0).padStart(2, '0')}:${String(last % 60).padStart(2, '0')} Uhr` : 'Geöffnet · Annahmeschluss erreicht';
    } else {
      let d = wd, add = 0;
      do { d = (d + 1) % 7; add++; } while (!HOURS[d]);
      if (h && min < h[0]) { d = wd; add = 0; }
      const name = add === 0 ? 'heute' : add === 1 ? 'morgen' : ['So.', 'Mo.', 'Di.', 'Mi.', 'Do.', 'Fr.', 'Sa.'][d];
      txt = `Geschlossen · öffnet ${name} 07:00 Uhr`;
    }
    $$('.status').forEach(s => { s.classList.toggle('open', open); s.classList.toggle('closed', !open); s.querySelector('span').textContent = txt; });
    $$('.hours tr[data-d]').forEach(tr => tr.classList.toggle('today', tr.dataset.d.split(',').includes(String(wd))));
  };
  updStatus(); setInterval(updStatus, 60000);

  /* Galerie-Lightbox */
  const lb = $('.lightbox');
  if (lb) {
    const img = $('img', lb);
    $$('.gallery a').forEach(a => a.addEventListener('click', e => {
      e.preventDefault(); img.src = a.href; img.alt = $('img', a)?.alt || ''; lb.classList.add('on'); $('button', lb).focus();
    }));
    const close = () => lb.classList.remove('on');
    lb.addEventListener('click', e => { if (e.target !== img) close(); });
    addEventListener('keydown', e => e.key === 'Escape' && close());
  }

  /* Waage-Rechner (Metallankauf) */
  const sc = $('.scale');
  if (sc) {
    const r = $('input', sc), out = $('output', sc), lbl = $('[data-cap]', sc);
    const set = () => {
      const v = +r.value; out.textContent = fmt.format(v);
      lbl.textContent = v <= 3000 ? 'Bodenplattformwaage · bis 3.000 kg' : 'Brückenwaage (LKW) · bis 30.000 kg';
    };
    r.addEventListener('input', set); set();
  }

  /* Filter in der Zertifikats-Tabelle */
  const fl = $('.filter');
  if (fl) {
    const rows = $$('.ztab tbody tr');
    fl.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', fl).forEach(x => x.setAttribute('aria-pressed', x === b));
      const f = b.dataset.f;
      rows.forEach(tr => tr.hidden = f !== 'all' && !tr.dataset.tags.includes(f));
    });
  }

  /* Kontaktformular → E-Mail-Programm (Beispiel ohne Server) */
  const form = $('form.contact');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form);
    const body = `Name: ${d.get('name')}\nTelefon: ${d.get('tel') || '-'}\nE-Mail: ${d.get('mail')}\nAnliegen: ${d.get('topic')}\n\n${d.get('msg')}`;
    location.href = `mailto:info@helmuthhahn.de?subject=${encodeURIComponent('Anfrage über die Webseite: ' + d.get('topic'))}&body=${encodeURIComponent(body)}`;
  });

  /* Jahr im Footer */
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
})();
