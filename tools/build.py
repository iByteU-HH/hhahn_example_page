#!/usr/bin/env python3
"""Erzeugt die statischen HTML-Seiten aus gemeinsamen Bausteinen.
Aufruf:  python tools/build.py   (schreibt *.html ins Projektverzeichnis)"""
from pathlib import Path
from html import escape
import json

ROOT = Path(__file__).resolve().parent.parent
IMG = "assets/img/"

NAV = [("index.html", "Start"), ("metallankauf.html", "Metallankauf"), ("schrottankauf.html", "Schrottankauf"),
       ("angebote.html", "Angebote"), ("zertifizierung.html", "Zertifizierung"), ("kontakt.html", "Kontakt")]

ICON = {
    "arrow": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    "phone": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
    "mail": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>',
    "fax": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7"/><rect x="2" y="9" width="20" height="9" rx="2"/><path d="M6 14h12v8H6z"/></svg>',
    "pin": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    "clock": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
}

LOGO = '''<svg class="brand-mark" viewBox="0 0 48 48" aria-hidden="true">
  <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9cc6ff"/><stop offset=".5" stop-color="#2f74ee"/><stop offset="1" stop-color="#0f2a66"/></linearGradient></defs>
  <circle cx="24" cy="24" r="21" fill="none" stroke="url(#lg)" stroke-width="4"/>
  <path d="M15 14v20M15 24h8M23 14v20M27 14v20M27 24h7M34 14v20" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" fill="none"/>
</svg>'''

def header(active):
    cur = ' aria-current="page"'
    items = "".join(f'<li><a href="{h}"{cur if h == active else ""}>{t}</a></li>' for h, t in NAV)
    return f'''<a class="skip" href="#inhalt">Zum Inhalt springen</a>
<div class="progress" aria-hidden="true"></div>
<header class="site-header">
  <div class="wrap nav">
    <a class="brand" href="index.html" aria-label="Helmuth Hahn – Startseite">{LOGO}
      <span class="brand-text"><b>Helmuth Hahn</b><small>Metallrecycling · seit 1926</small></span></a>
    <nav aria-label="Hauptnavigation"><ul class="menu">{items}</ul></nav>
    <div class="nav-cta">
      <span class="status"><i></i><span>Öffnungszeiten</span></span>
      <a class="btn sm" href="tel:+4940786424">{ICON["phone"]} 040 786424</a>
      <button class="burger" aria-label="Menü" aria-expanded="false"><span></span></button>
    </div>
  </div>
</header>'''

FOOTER = f'''<footer class="site-footer">
  <div class="wrap">
    <div class="foot">
      <div>
        <a class="brand" href="index.html">{LOGO}<span class="brand-text"><b>Helmuth Hahn</b><small>GmbH &amp; Co. KG</small></span></a>
        <p style="margin-top:18px;max-width:34ch">Zertifizierter Entsorgungsfachbetrieb in Hamburg. An- und Verkauf von NE-Metallen und Eisenschrott – seit 1926 in Familienhand.</p>
        <span class="status"><i></i><span>Öffnungszeiten</span></span>
      </div>
      <div><h4>Kontakt</h4><ul>
        <li>Ausschläger Elbdeich 74–78<br>20539 Hamburg</li>
        <li><a href="tel:+4940786424">Tel. 040 786424</a></li>
        <li><a href="tel:+4940786390">Tel. 040 78 63 90</a></li>
        <li>Fax 040 78 53 29</li>
        <li><a href="mailto:info@helmuthhahn.de">info@helmuthhahn.de</a></li></ul></div>
      <div><h4>Öffnungszeiten</h4><ul>
        <li>Mo – Do · 07:00 – 16:00</li><li>Fr · 07:00 – 15:45</li>
        <li class="muted">Annahmeschluss 30 Min. vor Arbeitsende</li>
        <li class="muted">Pausen 09:00–09:20 · 12:00–12:30</li></ul></div>
      <div><h4>Seiten</h4><ul>
        {"".join(f'<li><a href="{h}">{t}</a></li>' for h, t in NAV[1:])}
        <li><a href="impressum.html">Impressum</a></li><li><a href="datenschutz.html">Datenschutz</a></li></ul></div>
    </div>
    <div class="big-word" aria-hidden="true">Helmuth Hahn</div>
    <div class="foot-bottom"><span>© <span data-year>2026</span> Helmuth Hahn GmbH &amp; Co. KG</span><span>Entsorgungsfachbetrieb nach § 56 KrWG · Zertifikat 26/176-6-928</span></div>
  </div>
</footer>
<div class="lightbox" role="dialog" aria-modal="true" aria-label="Bildansicht"><button aria-label="Schließen">✕</button><img alt=""></div>'''

def page(file, title, desc, body, extra_js="", body_class=""):
    html = f'''<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{escape(title)}</title>
<meta name="description" content="{escape(desc)}">
<meta name="theme-color" content="#0f2a66">
<meta property="og:title" content="{escape(title)}">
<meta property="og:description" content="{escape(desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="de_DE">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/interdisplay-800.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="assets/css/style.css">
<script src="assets/js/img-fallback.js"></script>
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"RecyclingCenter","name":"Helmuth Hahn GmbH & Co. KG","foundingDate":"1926","url":"https://www.helmuthhahn.de/","telephone":"+49 40 786424","faxNumber":"+49 40 785329","email":"info@helmuthhahn.de","address":{{"@type":"PostalAddress","streetAddress":"Ausschläger Elbdeich 74-78","postalCode":"20539","addressLocality":"Hamburg","addressCountry":"DE"}},"openingHoursSpecification":[{{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday"],"opens":"07:00","closes":"16:00"}},{{"@type":"OpeningHoursSpecification","dayOfWeek":"Friday","opens":"07:00","closes":"15:45"}}]}}</script>
</head>
<body{' class="' + body_class + '"' if body_class else ''}>
{header(file)}
<main id="inhalt">
{body}
</main>
{FOOTER}
<script src="assets/js/main.js" defer></script>{extra_js}
</body>
</html>
'''
    (ROOT / file).write_text(html, encoding="utf-8")

def page_hero(eyebrow, h1, lead, img, pos="50% 50%", crumbs=None):
    c = f'<div class="crumbs"><a href="index.html">Start</a><span>/</span><span>{crumbs}</span></div>' if crumbs else ""
    return f'''<section class="page-hero">
  <div class="bg" style="background-image:url({IMG}{img});--pos:{pos}"></div>
  <div class="wrap">{c}
    <span class="eyebrow">{eyebrow}</span>
    <h1 class="split-text">{h1}</h1>
    <p class="lead reveal" style="--d:.3s">{lead}</p>
  </div>
</section>'''

def cta(h="Fragen zu Material, Mengen oder Abholung?", p="Rufen Sie uns an oder kommen Sie einfach vorbei – wir begutachten Ihr Material vor Ort und nennen Ihnen den aktuellen Tagespreis."):
    return f'''<section class="section tight"><div class="wrap">
  <div class="cta reveal zoom">
    <span class="eyebrow">Kontakt</span>
    <h2>{h}</h2>
    <p class="lead">{p}</p>
    <div class="actions">
      <a class="btn" href="tel:+4940786424">{ICON["phone"]} 040 786424</a>
      <a class="btn ghost" href="kontakt.html">Anfahrt &amp; Kontakt {ICON["arrow"]}</a>
    </div>
  </div>
</div></section>'''

# Bild-Fallback: fehlt ein Bild lokal (Skript noch nicht ausgeführt), wird es von helmuthhahn.de geladen
_cfg = json.loads((ROOT / "tools" / "images.json").read_text(encoding="utf-8"))
_map = {k: _cfg["base"] + v for k, v in _cfg["images"].items()}
(ROOT / "assets" / "js" / "img-fallback.js").write_text(
    "/* automatisch erzeugt von tools/build.py */\n(() => {\n  const MAP = " + json.dumps(_map, ensure_ascii=False) + ";\n"
    "  const remote = src => MAP[src.split('/').pop().split('?')[0]];\n"
    "  const fix = img => { const r = remote(img.getAttribute('src') || ''); if (r && img.src !== r) img.src = r; };\n"
    "  document.addEventListener('error', e => { if (e.target.tagName === 'IMG') fix(e.target); }, true);\n"
    "  const run = () => {\n  document.querySelectorAll('img').forEach(img => { if (img.complete && img.naturalWidth === 0) fix(img); });\n"
    "  document.querySelectorAll('.gallery a').forEach(a => { const t = new Image(); t.onerror = () => { const r = remote(a.getAttribute('href')); if (r) a.href = r; }; t.src = a.getAttribute('href'); });\n"
    "  document.querySelectorAll('[style*=\"url(\"]').forEach(el => {\n"
    "    const m = el.getAttribute('style').match(/url\\(([^)]+)\\)/); if (!m) return;\n"
    "    const t = new Image(); t.onerror = () => { const r = remote(m[1]); if (r) el.style.backgroundImage = `url(\"${r}\")`; }; t.src = m[1];\n"
    "  });\n  };\n  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', run) : run();\n})();\n", encoding="utf-8")

# ------------------------------------------------------------------ Startseite
MATERIALS = ["Altmetall", "NE-Metalle", "Kupfer", "Messing", "Aluminium", "Blei", "Zink", "Zinn", "Edelstahl V2A / V4A",
             "Kabelschrott", "Eisenschrott", "Containergestellung", "Abholungen", "Bleischrot", "Ballastblei", "Alu-Bleche", "Zerlegematerial"]

def marquee():
    li = "".join(f"<li>{m}</li>" for m in MATERIALS)
    return f'<div class="marquee" aria-label="Unsere Materialien"><div class="marquee-track"><ul>{li}</ul><ul aria-hidden="true">{li}</ul></div></div>'

def service(n, href, img, title, text, d):
    return f'''<a class="card service reveal" style="--d:{d}s" href="{href}">
  <div class="media"><span class="num">{n:02d}</span><img src="{IMG}{img}" alt="" loading="lazy"></div>
  <div class="pad"><h3>{title}</h3><p>{text}</p><span class="more">Mehr erfahren {ICON["arrow"]}</span></div>
</a>'''

index_body = f'''
<section class="hero" aria-label="100 Jahre Helmuth Hahn">
  <canvas id="scrap" aria-hidden="true"></canvas>
  <div class="wrap hero-inner">
    <span class="eyebrow">Entsorgungsfachbetrieb · Hamburg</span>
    <h1 class="split-text">Aus Schrott wird <span class="grad">Wert.</span> Seit 1926.</h1>
    <p class="lead reveal" style="--d:.5s">Die Helmuth Hahn GmbH &amp; Co. KG handelt und verwertet alle Arten von NE-Metallen und Eisenschrott – für Privat und Gewerbe, zu fairen Tagespreisen.</p>
    <div class="hero-actions reveal" style="--d:.7s">
      <a class="btn" href="metallankauf.html">Metall verkaufen {ICON["arrow"]}</a>
      <a class="btn ghost" href="kontakt.html">Kontakt &amp; Anfahrt</a>
      <span class="status"><i></i><span>Öffnungszeiten</span></span>
    </div>
    <div class="hero-meta reveal" style="--d:.9s">
      <div><b>100 Jahre</b>Familienunternehmen</div>
      <div><b>seit 1999</b>Entsorgungsfachbetrieb</div>
      <div><b>bis 30.000 kg</b>geeichte Brückenwaage</div>
    </div>
  </div>
  <span class="scroll-hint" aria-hidden="true"></span>
</section>

{marquee()}

<section class="section">
  <div class="wrap split">
    <div>
      <span class="eyebrow">Über uns</span>
      <h2 class="split-text">Hamburger Familienbetrieb in dritter Generation.</h2>
      <p class="lead reveal">Die Firma wurde 1926 von Helmuth Hahn gegründet. Heute führt sein Enkel Martin Rother den Betrieb am Ausschläger Elbdeich.</p>
      <p class="reveal muted">Als zertifizierter Entsorgungsfachbetrieb seit 1999 gemäß § 56 Kreislaufwirtschaftsgesetz (KrWG) erfüllen wir die gesetzlichen Bestimmungen für das Sammeln, Befördern und Lagern von Abfällen sowie deren Behandlung vor der Verwertung.</p>
      <div class="reveal" style="margin-top:26px;display:flex;gap:12px;flex-wrap:wrap">
        <a class="btn ghost" href="zertifizierung.html">Unsere Zertifizierung {ICON["arrow"]}</a>
      </div>
    </div>
    <div class="stack reveal zoom">
      <div class="frame tall"><img src="{IMG}betrieb-lkw.jpg" alt="LKW und Stapler auf dem Betriebshof von Helmuth Hahn" loading="lazy"></div>
      <div class="frame small wide"><img src="{IMG}messing.jpg" alt="Messing-Schrott" loading="lazy"></div>
    </div>
  </div>
</section>

<section class="section tight"><div class="wrap">
  <div class="stats reveal">
    <div class="stat"><b data-count="100" data-plain>0</b><span>Jahre Erfahrung im Metallhandel</span></div>
    <div class="stat"><b data-count="1999" data-plain>0</b><span>zertifiziert als Entsorgungsfachbetrieb</span></div>
    <div class="stat"><b data-count="30000">0<small>kg</small></b><span>Wiegebereich unserer Brückenwaage</span></div>
    <div class="stat"><b data-count="16" data-plain>0</b><span>zertifizierte Abfallschlüssel nach AVV</span></div>
  </div>
</div></section>

<section class="section alt">
  <div class="wrap">
    <div class="section-head">
      <div><span class="eyebrow">Leistungen</span><h2 class="split-text">Was wir für Sie tun</h2></div>
      <p class="muted reveal">An- und Verkauf von Altmetallen und Eisenschrott. Containergestellung und Abholung in Hamburg und Umgebung.</p>
    </div>
    <div class="grid g4">
      {service(1, "metallankauf.html", "messing.jpg", "Metallankauf", "Die ganze Palette der NE-Metalle (Buntmetalle), Kabelabfälle und Eisenschrott – auch in kleinen Mengen.", 0)}
      {service(2, "schrottankauf.html", "eisen-sv.jpg", "Schrottankauf", "Eisen SV, Mischware leicht, Eisen schwer und Späne – wir sortieren und bewerten fachgerecht.", .08)}
      {service(3, "angebote.html", "angebote-teaser.jpg", "Angebote", "Edelstahl-Nutzmaterial, Alu-Bleche und Bleischrot direkt ab Lager in Hamburg.", .16)}
      {service(4, "zertifizierung.html", "zertifikat-header.jpg", "Zertifizierung", "Entsorgungsfachbetrieb nach § 56 KrWG – alle Tätigkeiten und Abfallarten auf einen Blick.", .24)}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <span class="eyebrow">So einfach geht's</span>
    <h2 class="split-text">Vom Anliefern bis zur Auszahlung</h2>
    <div class="timeline">
      <div class="tl reveal"><b>01</b><h3>Anliefern</h3><p>Kommen Sie während der Öffnungszeiten vorbei – oder wir holen ab bzw. stellen Container.</p></div>
      <div class="tl reveal" style="--d:.1s"><b>02</b><h3>Begutachten</h3><p>Unser Fachpersonal prüft und sortiert das Material und bewertet es nach Sorte.</p></div>
      <div class="tl reveal" style="--d:.2s"><b>03</b><h3>Wiegen</h3><p>Geeichte Bodenplattformwaage bis 3.000 kg und LKW-Brückenwaage bis 30.000 kg.</p></div>
      <div class="tl reveal" style="--d:.3s"><b>04</b><h3>Bezahlen</h3><p>Sofort in bar oder per Überweisung – gegen Ausweis bzw. Gewerbeschein.</p></div>
    </div>
  </div>
</section>

<section class="section alt">
  <div class="wrap split rev">
    <div>
      <span class="eyebrow">Unser Service</span>
      <h2 class="split-text">Containergestellung &amp; Abholung in Hamburg</h2>
      <p class="lead reveal">Sie haben größere Mengen? Wir stellen Container für Eisenschrott oder kleinere Behälter wie Gitterboxen und holen sie nach der Beladung wieder ab.</p>
      <ul class="ticks reveal">
        <li>An- und Verkauf von Altmetallen und Eisenschrott</li>
        <li>Abholung mit eigenem Fuhrpark</li>
        <li>Faire Abrechnung zu aktuellen Tagespreisen</li>
        <li>Gerne geben wir Ihnen Auskunft zu Ihren Fragen</li>
      </ul>
    </div>
    <div class="frame wide reveal zoom"><img src="{IMG}hof-panorama.jpg" alt="Containerplatz auf dem Betriebsgelände" loading="lazy">
      <div class="tag"><b>Ausschläger Elbdeich 74–78</b>20539 Hamburg-Rothenburgsort</div></div>
  </div>
</section>

<section class="section"><div class="wrap">
  <span class="eyebrow">Materialien</span>
  <h2 class="split-text">Das nehmen wir an</h2>
  <div class="pills reveal" style="margin-top:28px">{"".join(f'<span class="pill">{m}</span>' for m in ["Altmetall","NE (Nichteisen)-Metalle","Eisenschrott","Metallhandel","Containergestellung","Abholungen","Ballastblei","Bleischrot","Edelstahl","V2A-Geschirrspüler","Kabelschrott","Nutzmaterial","Alu-Bleche","Chromstahl-Bleche","V2A-Edelstahl-Bleche","Zerlegematerial"])}</div>
</div></section>

{cta()}
'''
page("index.html", "Helmuth Hahn GmbH & Co. KG – Metallrecycling in Hamburg seit 1926",
     "Zertifizierter Entsorgungsfachbetrieb in Hamburg: An- und Verkauf von NE-Metallen und Eisenschrott, Containergestellung und Abholung. Seit 1926.",
     index_body, '\n<script src="assets/js/hero-scrap.js" defer></script>')

# ------------------------------------------------------------------ Metallankauf
metall_body = f'''
{page_hero("Ankauf", "Metallankauf zu aktuellen Tagespreisen", "Der Metallhandel umfasst die ganze Palette von NE-Metallen (Buntmetalle), Kabelabfällen, Batterien und Eisenschrott.", "messing-gross.jpg", crumbs="Metallankauf")}

<section class="section">
  <div class="wrap split">
    <div>
      <span class="eyebrow">Wir kaufen Ihr Altmetall</span>
      <h2 class="split-text">Gute Preise dank langjähriger Partner.</h2>
      <p class="lead reveal">Bei Anlieferung wird das Material begutachtet, bewertet und gewogen. Der langjährige Kontakt zu renommierten und zertifizierten Endabnehmern versetzt uns in die Lage, Ihnen gute Preise bei der Abrechnung von Metallpartien zu bieten.</p>
      <p class="reveal muted">Für das Entladen, die Aufbereitung, Sortierung und Bearbeitung der Metalle sorgt bewährtes und geschultes Fachpersonal. Metallschrott kaufen wir von Privat und Gewerbe – auch in kleineren Mengen.</p>
    </div>
    <div class="frame tall reveal zoom"><img src="{IMG}kupfer-millberry.jpg" alt="Kupfer Millberry" loading="lazy">
      <div class="tag"><b>Kupfer · Messing · Alu</b>und alle weiteren NE-Metalle</div></div>
  </div>
</section>

<section class="section alt">
  <div class="wrap split rev">
    <div>
      <span class="eyebrow">Geeicht &amp; transparent</span>
      <h2 class="split-text">Wir wiegen alles – vom Eimer bis zum LKW.</h2>
      <p class="lead reveal">Mit unserer elektronischen Bodenplattformwaage (bis 3.000 kg) und der Brückenwaage (bis 30.000 kg) wiegen wir Ihren Metallschrott genau ab.</p>
      <div class="scale reveal" style="margin-top:28px">
        <div class="scale-display"><div class="lbl"><span><i></i><span data-cap>Waage</span></span><span>kg</span></div><output>0</output></div>
        <input type="range" min="0" max="30000" step="20" value="1240" aria-label="Gewicht ausprobieren">
        <div class="row"><span>0 kg</span><span>Ausprobieren: Regler bewegen</span><span>30.000 kg</span></div>
      </div>
    </div>
    <div class="grid g2 reveal zoom">
      <div class="frame tall"><img src="{IMG}bodenwaage.jpg" alt="Brückenwaage auf dem Hof" loading="lazy"></div>
      <div class="frame tall" style="margin-top:40px"><img src="{IMG}plattformwaage.jpg" alt="Bodenplattformwaage mit Material" loading="lazy"></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><div><span class="eyebrow">Gut zu wissen</span><h2 class="split-text">Annahme &amp; Bezahlung</h2></div></div>
    <div class="grid g3">
      <div class="card reveal"><div class="pad"><h3>Ausweis mitbringen</h3><p>Annahme nur gegen Vorlage des Personalausweises (private Kunden) oder eines Gewerbescheins (gewerbliche Kunden).</p></div></div>
      <div class="card reveal" style="--d:.1s"><div class="pad"><h3>Sofort bezahlt</h3><p>Die Bezahlung erfolgt sofort in bar oder per Überweisung.</p></div></div>
      <div class="card reveal" style="--d:.2s"><div class="pad"><h3>Abholung &amp; Container</h3><p>Wir holen Metallschrott mit unserem Fuhrpark ab und stellen Container oder Gitterboxen, die wir nach der Beladung wieder abholen.</p></div></div>
    </div>
    <div class="card reveal" style="margin-top:20px"><div class="pad split" style="gap:30px;align-items:start">
      <div><span class="eyebrow" style="color:var(--danger)">Bitte beachten</span><h3>Keine Annahme von:</h3><p>Diese Materialien können wir leider nicht entgegennehmen.</p></div>
      <ul class="ticks no" style="grid-template-columns:1fr 1fr">
        <li>Staplerbatterien</li><li>Bleibatterien</li><li>Nickel-Cadmium-Batterien</li><li>Computerschrott</li>
        <li>Asbesthaltige Metalle</li><li>Kühlschränke</li><li>Nachtspeicheröfen</li></ul>
    </div></div>
  </div>
</section>
{cta()}
'''
page("metallankauf.html", "Metallankauf in Hamburg – Helmuth Hahn GmbH & Co. KG",
     "Wir kaufen NE-Metalle, Kabelabfälle, Batterien & Eisenschrott zu Tagespreisen an. Auch kleine Mengen & von Privat. Waagen bis 30.000 kg.", metall_body)

# ------------------------------------------------------------------ Schrottankauf
def eisen(img, title, text, d, n):
    return f'''<article class="card service reveal" style="--d:{d}s">
  <div class="media"><span class="num">{n}</span><img src="{IMG}{img}" alt="{title}" loading="lazy"></div>
  <div class="pad"><h3>{title}</h3><p>{text}</p></div>
</article>'''

schrott_body = f'''
{page_hero("Ankauf", "Schrottankauf – vier Sorten Eisen", "Bei der Annahme unterteilen wir Eisenschrott in vier Hauptbereiche. So erhalten Sie für jede Sorte den passenden Preis.", "schrottplatz.jpg", crumbs="Schrottankauf")}
<section class="section"><div class="wrap">
  <div class="section-head"><div><span class="eyebrow">Sortenübersicht</span><h2 class="split-text">Welches Eisen haben Sie?</h2></div>
    <p class="muted reveal">Die richtige Sortierung entscheidet über den Preis – wir beraten Sie gerne vor Ort.</p></div>
  <div class="grid g2">
    {eisen("eisen-sv.jpg", "Eisen SV", "Eisen mit Anhaftung: Das Eisen besteht nicht nur aus reinem Eisen, sondern es können auch andere Materialien daran haften – zum Beispiel Farbe, Rost oder andere Metalle wie Kupfer oder Zink.", 0, "SV")}
    {eisen("eisen-mischware-leicht.jpg", "Eisen Mischware leicht", "Schrott aus verschiedenen Eisenmetallen, z. B. Badewannen, Heizkörper, Rohre und Bleche. „Leicht“, weil sich diese Materialien aufgrund ihrer Größe und Form relativ einfach handhaben lassen.", .1, "ML")}
    {eisen("eisen-schwer.jpg", "Eisen schwer", "Schwere und massive Gegenstände aus Eisen wie Gussheizkörper, Träger, Bremsscheiben, Gussrohre oder Vollmaterial – größer und schwerer als Mischware leicht.", 0, "ES")}
    {eisen("eisenspaene.jpg", "Eisen-Späne", "Späne aus der Metallbearbeitung in Werkstätten oder aus industriellen Prozessen. Ihr Recycling spart wertvolle Ressourcen und reduziert die Umweltbelastung.", .1, "SP")}
  </div>
</div></section>
<section class="section alt"><div class="wrap split">
  <div><span class="eyebrow">Kreislaufwirtschaft</span><h2 class="split-text">Jede Tonne Schrott spart Rohstoffe.</h2>
    <p class="lead reveal">Recyceltes Eisen und Stahl ersetzen Erz und senken den Energiebedarf in der Stahlproduktion deutlich. Als zertifizierter Entsorgungsfachbetrieb sorgen wir dafür, dass Ihr Schrott sauber in den Kreislauf zurückfindet.</p>
    <a class="btn ghost reveal" href="zertifizierung.html">Zur Zertifizierung {ICON["arrow"]}</a></div>
  <div class="frame wide reveal zoom"><img src="{IMG}hof-luftbild.jpg" alt="Betriebsgelände von oben" loading="lazy"></div>
</div></section>
{cta()}
'''
page("schrottankauf.html", "Schrottankauf in Hamburg – Helmuth Hahn GmbH & Co. KG",
     "Beim Schrottankauf unterteilen wir in vier Formen von Eisen: Eisen SV, Mischware leicht, Eisen schwer und Späne.", schrott_body)

# ------------------------------------------------------------------ Angebote
def offer(img, badge, title, lines, price, unit, rev=False):
    media = f'<div class="media"><img src="{IMG}{img}" alt="{title}" loading="lazy"></div>'
    pad = f'''<div class="pad"><span class="badge">{badge}</span><h2 style="margin-top:.5em">{title}</h2>
      <p class="muted">{lines}</p>
      <div class="price"><b>{price}</b><span>{unit}</span></div>
      <p class="price-note">zzgl. 19 % MwSt. · Zwischenverkauf vorbehalten</p></div>'''
    return f'<article class="offer reveal">{pad + media if not rev else media + pad}</article>'

gal = lambda imgs: '<div class="gallery reveal">' + "".join(f'<a href="{IMG}{i}"><img src="{IMG}{i}" alt="{a}" loading="lazy"></a>' for i, a in imgs) + "</div>"

angebote_body = f'''
{page_hero("Direkt ab Lager", "Angebote", "Nutzmaterial und Bleche zu festen Kilopreisen – solange der Vorrat reicht.", "angebote-header.jpg", crumbs="Angebote")}
<section class="section"><div class="wrap">
  {offer("v2a-blech.jpg", "Edelstahl", "Edelstahl V2A / V4A Nutzmaterial", "V2A-Vollmaterial · V2A-Rohre · V2A-Tafeln", "2,50 €", "pro kg")}
  {offer("alu-bleche.jpg", "Aluminium", "Alu-Bleche", "Klein-, Mittel- und Großformat in verschiedenen Stärken", "3,50 €", "pro kg", rev=True)}
</div></section>
<section class="section alt"><div class="wrap">
  <div class="section-head"><div><span class="eyebrow">Galerie</span><h2 class="split-text">Beispiele aus dem Lager</h2></div><p class="muted reveal">Bild antippen zum Vergrößern.</p></div>
  {gal([("v2a-bleche-2.jpg","V2A-Bleche"),("alu-1.jpg","Alu-Bleche"),("v2a-bleche-3.jpg","V2A-Bleche"),("alu-2.jpg","Alu-Bleche"),("alu-3.jpg","Alu-Bleche"),("alu-4.jpg","Alu-Bleche"),("alu-5.jpg","Alu-Bleche"),("alu-6.jpg","Alu-Bleche"),("alu-7.jpg","Alu-Bleche"),("alu-8.jpg","Alu-Bleche")])}
</div></section>
<section class="section"><div class="wrap split">
  <div><span class="eyebrow">Blei</span><h2 class="split-text">Bleischrot in Form von 2,5-mm-Kugeln</h2>
    <p class="lead reveal">Ein vielseitiges Material für Anwendungen im Akustik- und Modellbau. Die kleinen Kugeln bestehen aus recyceltem Blei und sind in Säcken oder Behältern erhältlich.</p>
    <ul class="ticks reveal"><li><span><b>Akustikbau:</b> hohe Dichte – ideal zur Schalldämmung</span></li><li><span><b>Modellbau:</b> Ballast für Modellflugzeuge, -schiffe und -autos</span></li><li>Preis auf Anfrage</li></ul>
    <a class="btn reveal" href="kontakt.html">Bleischrot anfragen {ICON["arrow"]}</a></div>
  <div class="grid g2 reveal zoom">
    <div class="frame tall"><img src="{IMG}bleischrot.jpg" alt="Bleischrot" loading="lazy"></div>
    <div style="display:grid;gap:20px"><div class="frame wide"><img src="{IMG}blei-1.jpg" alt="Blei" loading="lazy"></div><div class="frame wide"><img src="{IMG}blei-2.jpg" alt="Blei" loading="lazy"></div></div>
  </div>
</div></section>
{cta("Interesse an Material?", "Preise freibleibend, Zwischenverkauf vorbehalten. Sprechen Sie uns an – wir reservieren gerne für Sie.")}
'''
page("angebote.html", "Angebote: Edelstahl, Alu-Bleche & Bleischrot – Helmuth Hahn",
     "Edelstahl-Nutzmaterial V2A/V4A ab 2,50 €/kg, Alu-Bleche 3,50 €/kg, Bleischrot 2,5 mm – direkt ab Lager in Hamburg.", angebote_body)

# ------------------------------------------------------------------ Zertifizierung
AVV = "https://www.gesetze-im-internet.de/avv/anlage.html#:~:text="
ROWS = [("12 01 01", "Eisenfeil- und -drehspäne", "", "B"), ("12 01 02", "Eisenstaub und -teilchen", "", "B"),
        ("12 01 03", "NE-Metallfeil- und -drehspäne", "", "B"), ("12 01 04", "NE-Metallstaub und -teilchen", "", "B"),
        ("12 01 13", "Schweißabfälle", "", "B"), ("15 01 04", "Verpackungen aus Metall", "", "B"),
        ("16 02 16", "Aus gebrauchten Geräten entfernte Bauteile mit Ausnahme derjenigen, die unter 16 02 15 fallen", "nur Elektromotoren", ""),
        ("16 06 01*", "Bleibatterien", "gefährlicher Abfall", ""), ("17 04 01", "Kupfer, Bronze, Messing", "", "B"),
        ("17 04 02", "Aluminium", "", "B"), ("17 04 03", "Blei", "", "B"), ("17 04 04", "Zink", "", "B"),
        ("17 04 05", "Eisen und Stahl", "", "B"), ("17 04 06", "Zinn", "", "B"), ("17 04 07", "Gemischte Metalle", "", "B"),
        ("17 04 11", "Kabel mit Ausnahme derjenigen, die unter 17 04 10 fallen", "", "K")]
def zrow(k, n, h, b):
    tags = "sb lh" + (" beh" if b else "")
    beh = {"B": '<span class="yes" title="ja"></span><span class="verf">nur Brennschneiden</span>',
           "K": '<span class="yes" title="ja"></span><span class="verf">nur Kabelschälen</span>', "": '<span class="no">–</span>'}[b]
    hint = f'<span class="hint">{h}</span>' if h else ""
    plain = k.rstrip("*")
    return (f'<tr data-tags="{tags}"><td class="k"><a href="{AVV}{plain.replace(" ", "%20")}" target="_blank" rel="noopener" title="Definition im Abfallverzeichnis (AVV)">{k}</a></td>'
            f'<td class="n">{n}{hint}</td><td class="c" data-l="Sammeln &amp; Befördern"><span class="yes" title="ja"></span></td>'
            f'<td class="c" data-l="Lagern &amp; Handeln"><span class="yes" title="ja"></span></td><td class="c" data-l="Behandeln">{beh}</td></tr>')

zert_body = f'''
{page_hero("Entsorgungsfachbetrieb", "Zertifizierung", "Die Helmuth Hahn GmbH &amp; Co. KG ist als Entsorgungsfachbetrieb nach § 56 KrWG in Verbindung mit der Entsorgungsfachbetriebeverordnung zertifiziert. Hier sehen Sie, welche Tätigkeiten wir für welche Abfallarten ausführen dürfen.", "zertifikat-header.jpg", "80% 50%", crumbs="Zertifizierung")}
<section class="section tight"><div class="wrap">
  <div class="facts reveal">
    <div><small>Zertifiziert durch</small><b>TÜO Dr. Piehl &amp; Gerth GbR</b></div>
    <div><small>Zertifikat-Nr.</small><b>26/176-6-928</b></div>
    <div><small>Gültig bis</small><b>24.12.2027</b></div>
    <div><small>Standort</small><b>Ausschläger Elbdeich 74–78, 20539 Hamburg</b></div>
  </div>
</div></section>
<section class="section tight"><div class="wrap">
  <span class="eyebrow">Tätigkeiten</span><h2 class="split-text">Zertifizierte Tätigkeiten</h2>
  <div class="acts" style="margin-top:28px">
    <div class="act reveal"><b>Sammeln</b><span>nur deutschlandweit, im Werkverkehr</span></div>
    <div class="act reveal" style="--d:.05s"><b>Befördern</b><span>nur deutschlandweit, im Werkverkehr</span></div>
    <div class="act reveal" style="--d:.1s"><b>Lagern</b><span>zur Verwertung und zur Beseitigung</span></div>
    <div class="act reveal" style="--d:.15s"><b>Behandeln</b><span>zur Verwertung und zur Beseitigung: Schrottsortierung und Kabelzerlegung</span></div>
    <div class="act reveal"><b>Verwerten</b><span>vorbereitend</span></div>
    <div class="act reveal" style="--d:.05s"><b>Beseitigen</b><span>vorbereitend</span></div>
    <div class="act reveal" style="--d:.1s"><b>Handeln</b><span>weltweit</span></div>
  </div>
</div></section>
<section class="section"><div class="wrap">
  <div class="section-head"><div><span class="eyebrow">Abfallarten</span><h2 class="split-text">Zertifizierte Abfallarten</h2></div>
    <p class="muted reveal">Ein Klick auf den Abfallschlüssel öffnet die amtliche Definition in der Abfallverzeichnis-Verordnung (AVV).</p></div>
  <div class="filter reveal" role="group" aria-label="Filter">
    <button data-f="all" aria-pressed="true">Alle (16)</button><button data-f="beh" aria-pressed="false">Mit Behandlung (14)</button>
  </div>
  <div class="table-wrap reveal">
    <table class="ztab">
      <thead><tr><th>Abfallschlüssel</th><th>Bezeichnung</th><th class="c">Sammeln &amp; Befördern</th><th class="c">Lagern &amp; Handeln</th><th class="c">Behandeln</th></tr></thead>
      <tbody>{"".join(zrow(*r) for r in ROWS)}</tbody>
    </table>
  </div>
  <p class="muted" style="font-size:.88rem;margin-top:14px">Abfallschlüssel nach <a href="https://www.gesetze-im-internet.de/avv/anlage.html" target="_blank" rel="noopener">Abfallverzeichnis-Verordnung (AVV)</a>. * = gefährlicher Abfall. Das vollständige Zertifikat legen wir Ihnen auf Anfrage gern vor.</p>
</div></section>
{cta("Fragen zu einer bestimmten Abfallart?", "Wir prüfen gern, ob und wie wir Ihr Material annehmen können.")}
'''
page("zertifizierung.html", "Zertifizierung – Entsorgungsfachbetrieb Helmuth Hahn GmbH & Co. KG",
     "Zertifizierter Entsorgungsfachbetrieb nach § 56 KrWG: Übersicht der zertifizierten Tätigkeiten und Abfallarten der Helmuth Hahn GmbH & Co. KG in Hamburg.", zert_body)

# ------------------------------------------------------------------ Kontakt
kontakt_body = f'''
{page_hero("Kontakt", "Wir sind für Sie da.", "Kommen Sie vorbei, rufen Sie an oder schreiben Sie uns – wir melden uns schnellstmöglich zurück.", "hof-gebaeude.jpg", crumbs="Kontakt")}
<section class="section"><div class="wrap contact-grid">
  <div class="card reveal"><div class="pad">
    <h3>Helmuth Hahn GmbH &amp; Co. KG</h3>
    <ul class="info-list" style="margin-top:18px">
      <li><a href="https://www.openstreetmap.org/search?query=Ausschl%C3%A4ger%20Elbdeich%2074%2C%2020539%20Hamburg" target="_blank" rel="noopener">{ICON["pin"]}<span><small>Adresse</small>Ausschläger Elbdeich 74–78, 20539 Hamburg</span></a></li>
      <li><a href="tel:+4940786424">{ICON["phone"]}<span><small>Telefon</small>040 786424</span></a></li>
      <li><a href="tel:+4940786390">{ICON["phone"]}<span><small>Telefon</small>040 78 63 90</span></a></li>
      <li><div>{ICON["fax"]}<span><small>Fax</small>040 78 53 29</span></div></li>
      <li><a href="mailto:info@helmuthhahn.de">{ICON["mail"]}<span><small>E-Mail</small>info@helmuthhahn.de</span></a></li>
    </ul>
    <h3 style="margin-top:34px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">Öffnungszeiten <span class="status"><i></i><span>…</span></span></h3>
    <table class="hours">
      <tr data-d="1,2,3,4"><td>Montag – Donnerstag</td><td>07:00 – 16:00</td></tr>
      <tr data-d="5"><td>Freitag</td><td>07:00 – 15:45</td></tr>
      <tr data-d="6,0"><td>Samstag &amp; Sonntag</td><td>geschlossen</td></tr>
    </table>
    <p class="muted" style="margin-top:14px;font-size:.9rem">Annahmeschluss: 30 Min. vor Arbeitsende · Frühstückspause 09:00–09:20 · Mittagspause 12:00–12:30</p>
  </div></div>
  <div class="card reveal" style="--d:.1s"><div class="pad">
    <h3>Schreiben Sie uns</h3>
    <form class="contact" style="margin-top:18px">
      <label class="f">Name*<input name="name" required autocomplete="name"></label>
      <label class="f">Telefon<input name="tel" type="tel" autocomplete="tel"></label>
      <label class="f full">E-Mail*<input name="mail" type="email" required autocomplete="email"></label>
      <label class="f full">Anliegen<select name="topic"><option>Metall verkaufen</option><option>Schrott verkaufen</option><option>Container / Abholung</option><option>Angebote (Edelstahl, Alu, Blei)</option><option>Sonstiges</option></select></label>
      <label class="f full">Nachricht*<textarea name="msg" required placeholder="Material, ungefähre Menge, Abholadresse …"></textarea></label>
      <label class="consent full"><input type="checkbox" required><span>Ich habe die <a href="datenschutz.html">Datenschutzerklärung</a> zur Kenntnis genommen und stimme der Verarbeitung meiner Angaben zur Beantwortung meiner Anfrage zu.*</span></label>
      <div class="full"><button class="btn" type="submit">Anfrage senden {ICON["arrow"]}</button></div>
    </form>
  </div></div>
</div></section>
<section class="section tight"><div class="wrap">
  <div class="map reveal zoom"><div><div class="pin"></div><h3>Ausschläger Elbdeich 74–78</h3><p class="muted">20539 Hamburg-Rothenburgsort</p>
    <a class="btn" style="margin-top:14px" href="https://www.openstreetmap.org/search?query=Ausschl%C3%A4ger%20Elbdeich%2074%2C%2020539%20Hamburg" target="_blank" rel="noopener">Route planen {ICON["arrow"]}</a>
    <p class="muted" style="font-size:.8rem;margin-top:14px">Karte wird erst nach Klick bei OpenStreetMap geladen – datenschutzfreundlich.</p></div></div>
</div></section>
'''
page("kontakt.html", "Kontakt & Anfahrt – Helmuth Hahn GmbH & Co. KG, Hamburg",
     "Helmuth Hahn GmbH & Co. KG, Ausschläger Elbdeich 74-78, 20539 Hamburg. Telefon 040 786424, info@helmuthhahn.de. Mo–Do 7–16 Uhr, Fr 7–15:45 Uhr.", kontakt_body)

# ------------------------------------------------------------------ Impressum
imp_body = f'''
<section class="section" style="padding-top:150px"><div class="wrap prose">
  <span class="eyebrow">Rechtliches</span><h1 class="split-text">Impressum</h1>
  <p><b>Helmuth Hahn GmbH &amp; Co. KG</b><br>Ausschläger Elbdeich 74–78<br>20539 Hamburg</p>
  <p>Telefon: <a href="tel:+4940786424">+49 40 786424</a><br>Fax: +49 40 78 53 29<br>E-Mail: <a href="mailto:info@helmuthhahn.de">info@helmuthhahn.de</a></p>
  <dl>
    <dt>USt-IdNr.</dt><dd>DE 118857922</dd>
    <dt>Steuernummer</dt><dd>46/628/01440</dd>
    <dt>Handelsregister</dt><dd>Amtsgericht Hamburg, HRA 44272</dd>
    <dt>Entsorgernummer</dt><dd>B01BV02176</dd>
    <dt>Komplementärin</dt><dd>Hamburger Metallverwertung GmbH, vertreten durch den Geschäftsführer Martin Rother</dd>
    <dt>Kommanditisten</dt><dd>Martin Rother, Lieselotte Rother</dd>
    <dt>Geschäftsführer</dt><dd>Martin Rother</dd>
    <dt>Prokurist</dt><dd>Martin Buß</dd>
  </dl>
  <h2>Verbraucherstreitbeilegung</h2>
  <p>Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
  <p class="note">Hinweis zum Beispiel-Relaunch: Der frühere Hinweis auf die EU-Online-Streitbeilegungsplattform (OS-Plattform) ist entfallen, da die Plattform zum 20.07.2025 eingestellt wurde. Bitte vor Veröffentlichung rechtlich prüfen lassen.</p>
</div></section>
'''
page("impressum.html", "Impressum – Helmuth Hahn GmbH & Co. KG", "Impressum der Helmuth Hahn GmbH & Co. KG, Hamburg.", imp_body, body_class="no-hero")

# ------------------------------------------------------------------ Datenschutz
ds_body = f'''
<section class="section" style="padding-top:150px"><div class="wrap prose">
  <span class="eyebrow">Rechtliches</span><h1 class="split-text">Datenschutz</h1>
  <p class="note"><b>Platzhalter.</b> Die bestehende Datenschutzerklärung ist auf das heise-Hosting und dessen Dienste zugeschnitten. Für diesen Neuaufbau ändern sich Hosting, Formular-Verarbeitung und eingesetzte Dienste – die Erklärung muss deshalb vor einer Veröffentlichung neu erstellt bzw. angepasst werden (z. B. mit einem Generator oder durch eine Fachkanzlei).</p>
  <h2>Was diese Beispielseite technisch tut</h2>
  <ul>
    <li>Keine Cookies, kein Tracking, keine Analyse-Tools.</li>
    <li>Schriften (Inter) werden lokal ausgeliefert – keine Verbindung zu Google Fonts.</li>
    <li>Keine eingebetteten Karten: OpenStreetMap wird erst nach Klick in einem neuen Tab geöffnet.</li>
    <li>Das Kontaktformular öffnet lediglich Ihr E-Mail-Programm; es werden keine Daten an einen Server übertragen.</li>
  </ul>
  <h2>Verantwortlicher</h2>
  <p>Helmuth Hahn GmbH &amp; Co. KG, Ausschläger Elbdeich 74–78, 20539 Hamburg · <a href="mailto:info@helmuthhahn.de">info@helmuthhahn.de</a></p>
</div></section>
'''
page("datenschutz.html", "Datenschutz – Helmuth Hahn GmbH & Co. KG", "Datenschutzhinweise der Helmuth Hahn GmbH & Co. KG.", ds_body, body_class="no-hero")

print("Seiten erzeugt:", ", ".join(h for h, _ in NAV), "impressum.html, datenschutz.html")
