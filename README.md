# Helmuth Hahn GmbH & Co. KG – Beispiel-Relaunch

So könnte **helmuthhahn.de** nach heutigem Stand aussehen: helles Design mit blauen Akzenten, dunkelblauen Kopfbereichen, Animationen und Effekten. Es gibt keinen Baukasten und keine Abhängigkeiten, sondern nur HTML, CSS und JavaScript.

Inhalte und Bilder stammen von der bestehenden Seite, mit Stand 18.12.2026 einschließlich der noch unveröffentlichten Änderungen: Zertifizierungsseite, neue Preise und kein Bleigewichte-Balken mehr.

## Schnellstart

```powershell
# 1. Originalbilder von www.helmuthhahn.de laden (einmalig)
powershell -ExecutionPolicy Bypass -File tools\fetch-images.ps1

# 2. Lokal ansehen
python -m http.server 8080
#  -> http://localhost:8080
```

Alternativ in VS Code: Erweiterung **Live Server** → Rechtsklick auf `index.html` → *Open with Live Server*.

> Ohne Schritt 1 fehlen die Fotos. Nur das Zertifikat-Kopfbild ist schon dabei.
> Unter macOS, Linux oder Git Bash: `bash tools/fetch-images.sh`

## Struktur

```
index.html            Startseite mit Live-Animation „100 Jahre“ (Canvas)
metallankauf.html     inkl. interaktiver Waage (0–30.000 kg)
schrottankauf.html    vier Eisensorten als Karten
angebote.html         Edelstahl 2,50 €/kg, Alu-Bleche 3,50 €/kg, Bleischrot, Galerie mit Lightbox
zertifizierung.html   Tätigkeiten + 16 Abfallschlüssel (mit AVV-Links, Filter, mobile Kartenansicht)
kontakt.html          Live-Status „geöffnet/geschlossen“, Formular (öffnet E-Mail-Programm), Karte per Klick
impressum.html / datenschutz.html
assets/css/style.css  Design-System (Farben, Typo, Komponenten, Responsive)
assets/js/main.js     Reveal-Animationen, Zähler, Parallax, Öffnungszeiten, Lightbox, Filter …
assets/js/hero-scrap.js  Schrott-Partikel fliegen zur „100“, Glutwelle, Funken, Glanz
assets/fonts/         Inter (lokal, SIL OFL), also keine Google Fonts
tools/build.py        erzeugt alle Seiten aus gemeinsamen Bausteinen (Header/Footer)
tools/images.json     Zuordnung Bildname → Original-URL
```

## Inhalte ändern

Texte stehen in `tools/build.py`. Nach einer Änderung:

```bash
python tools/build.py
```

Damit werden alle `*.html` neu erzeugt. Kleine Korrekturen kannst du auch direkt in den HTML-Dateien machen, sie werden aber beim nächsten Build überschrieben.

## Was „nach heutigem Standard“ hier heißt

- **Performance:** kein Framework, Bilder mit `loading="lazy"`, Schrift als Teilmenge (je ca. 30 KB), Hero-Animation pausiert außerhalb des Sichtbereichs
- **Datenschutz:** keine Cookies, kein Tracking, keine externen Requests, Karte erst nach Klick
- **Barrierefreiheit:** semantisches HTML, Skip-Link, Fokus-Stile, `prefers-reduced-motion` schaltet Animationen ab
- **SEO:** individuelle Titel und Beschreibungen, Open Graph, strukturierte Daten (`RecyclingCenter` mit Öffnungszeiten)
- **Modernes CSS/JS:** View Transitions beim Seitenwechsel, scroll-gesteuerter Fortschrittsbalken, `clamp()`-Typografie, Container für Mobil/Tablet/Desktop

## Vor einem echten Livegang

- [ ] **Datenschutzerklärung neu erstellen.** Die alte ist auf das heise-Hosting zugeschnitten.
- [ ] **Impressum rechtlich prüfen.** Der Hinweis auf die EU-OS-Plattform ist entfernt, weil die Plattform eingestellt wurde.
- [ ] **Kontaktformular:** Es öffnet aktuell nur das E-Mail-Programm. Für echten Versand braucht es einen Formular-Dienst oder ein kleines Backend.
- [ ] Bilder ggf. in WebP/AVIF umwandeln und in passenden Größen ausliefern.
- [ ] Hosting und Domain (z. B. Netcup) einrichten, die Domain per AuthCode von heise umziehen.
