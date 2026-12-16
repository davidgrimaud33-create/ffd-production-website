# Präsentationsseite „Dem Schweigen so nah – Der Film“ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eine eigenständige deutsche Präsentationsseite `public/der-film.html`, die Geldgeber (Männer ab 45) in sechs Stationen durch den Film führt und in jeder Station eine zweite Ebene (gezeigt / gespürt) sichtbar macht, mit Farbwechsel Gold → Kalt, sich öffnender Tür, Doppelporträts und Einladung zum Unterstützen.

**Architecture:** Statisches HTML mit vollständigem Inhalt ohne JavaScript; eigenes Stylesheet `css/film.css` und Skript `js/film.js`, die nur auf dieser Seite geladen werden (die übrige Website bleibt unberührt). Bewegung mit den lokalen Kopien von GSAP/ScrollTrigger/Lenis, ausschließlich als Verbesserung über einem fertigen statischen Zustand. Bilder werden einmalig mit Higgsfield erzeugt und als JPG in `public/img/film/` abgelegt.

**Tech Stack:** HTML, CSS (Variablen), Vanilla JS, GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.14 (`public/vendor/`), Tests mit `node:test` + playwright-core (Chrome) über `tests/helpers.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-16-dssn-praesentation-design.md`

## Global Constraints

- Keine externen Ressourcen: alle Schriften, Skripte, Bilder vom eigenen Server (Test: `external` aus `openPage` bleibt leer).
- `<meta name="robots" content="noindex">` im Kopf der Seite.
- Nur Deutsch, `<html lang="de">`. Kein Link von anderen Seiten auf `der-film.html`, bis FR/EN existieren (sonst bricht `tests/fr.test.mjs`).
- Palette: Grund `#121212`, Fläche `#1C1C1B`, Linie `#2E2E2C`, Text `#EDE8E0`, Text leise `#A8A49C`, Titel-Rot `#D2232C` (nur „SCHWEIGEN“ im Titel, ≥ 24 px), Aktion `#B01B23` / Hover `#8E141A` (nur Button „Jetzt unterstützen“), Abendgold `#C98A4B`, Nebelgrau `#8C8C88` (nicht für Text), Hilfe-Fläche `#1E292D`. Neu: warmer Grund `#1A1612` (Stationen 01–02), kühler Grund `#131A1D` (Stationen 04–05).
- Schriften: Oswald 200–400 Versalien, Laufweite 0,14em (Titel, Überschriften); Inter (Fließtext 17 px / 28 px, Mobil 16 px); Source Serif 4 kursiv nur für innere Sätze/Zitate, mit 2-px-Linie in Abendgold davor. Alle aus `public/fonts/`.
- Keine Rundungen außer Buttons (4 px), keine Schatten, keine Verläufe als Schmuck.
- Ohne JS und mit `prefers-reduced-motion: reduce` sind alle Inhalte statisch sichtbar; Animationen nur per `gsap.from`/`gsap.to` nach dem Laden, nie per CSS vorab ausgeblendet.
- Bilder: JPG, Breite ≤ 1800 px, Datei < 250 KB, Bildunterschrift „Moodbild · KI-generiert, kein Filmstill“, keine Gesichter.
- Entwurfsleiste oben: „Entwurf · Texte noch nicht mit Farouk abgestimmt“; alle Entwurfstexte im Quelltext mit `<!-- ENTWURF -->` vor dem jeweiligen Abschnitt.
- Commit-Nachrichten auf Deutsch, mit `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Higgsfield: Modell `cinematic_studio_2_5`, 1k, 2 Credits pro Bild, Obergrenze 40 Credits für den ganzen Plan; vor Überschreiten David fragen.

## Review Focus

1. **Handy mit 390 px Breite:** Doppelporträts und Gegensatzpaare stehen untereinander, keine waagerechte Scrollleiste, Schrift ≥ 16 px. → Test `mobile ohne Überlauf` in Task 1.
2. **Bedienung ohne Maus (Touch, Tastatur):** die zweite Ebene der Porträts öffnet per Tippen bzw. Enter/Leertaste, nicht nur per Hover. → Test `zweite Ebene per Tastatur` in Task 3.
3. **Ohne JavaScript:** Tür offen, alle sechs Stationen, beide Ebenen jedes Porträts lesbar. → Test `ohne JS alles sichtbar` in Task 1.
4. **Reduzierte Bewegung:** kein Pinning, keine Bewegung, Inhalte sofort sichtbar, Farbwechsel als harte Abschnittsfarben. → Test `reduzierte Bewegung` in Task 4.
5. **Direkter Aufruf eines Ankers** (`/der-film#tuer`): Seite springt an die richtige Stelle, Tür ist dort nicht verschlossen. → Test `Anker tuer` in Task 4.

---

## Datei-Übersicht

| Datei | Aufgabe |
|---|---|
| `public/der-film.html` | Gesamter Inhalt, sechs Stationen, Kopf mit Wortmarke und Rückweg, Fuß mit Impressum/Datenschutz |
| `public/css/film.css` | Schrift-Einbindung (Oswald, Source Serif 4, Inter über `fonts.css`), Palette, Layout, Zustände ohne JS |
| `public/js/film.js` | Lenis, Farbdramaturgie, Tür, Einblendungen, Umschalter der Doppelporträts |
| `public/img/film/*.jpg` | 10 Moodbilder |
| `tests/film.test.mjs` | Tests dieser Seite |

Stations-IDs (Abschnitte `<section class="station" id="…" data-mood="warm|tuer|kalt|neutral">`):
`fassade` (warm), `maenner` (warm), `tuer` (tuer), `dahinter` (kalt), `zeile` (kalt), `mitschreiben` (neutral).

---

### Task 1: Seite mit vollständigem Inhalt, Gestaltung ohne Bewegung

**Files:**
- Create: `public/der-film.html`, `public/css/film.css`
- Test: `tests/film.test.mjs`

**Interfaces:**
- Produces: Klassen/Attribute, die Task 3 und 4 nutzen: `section.station[data-mood]`, `.tuer` (Container der Tür) mit `.tuer__fluegel` (Türblatt) und `.tuer__spalt` (Lichtspalt), `figure.figur` mit `.figur__gezeigt` und `.figur__gespuert` sowie `button.figur__umschalter[aria-pressed][aria-controls]`, `.paar` (Gegensatzpaar) mit `.paar__gezeigt` und `.paar__verdraengt`, `.reveal` (Elemente, die Task 4 einblendet). CSS-Variable `--station-bg` auf `body`. Ohne JS: Klasse `js` fehlt auf `<html>`, alle Ebenen offen.
- Bilder-Platzhalter: `<img src="/img/film/<name>.jpg" …>` mit den Namen aus Task 2; bis Task 2 liegt dort für jede Datei eine Kopie von `public/img/plakat-dem-schweigen-so-nah.jpg` (wird in Task 2 ersetzt).

- [ ] **Step 1: Write the failing tests** in `tests/film.test.mjs` (Muster wie `structure.test.mjs`: `startServer` in `before`, `openPage` je Test):

```js
const P = '/der-film.html';
const IDS = ['fassade', 'maenner', 'tuer', 'dahinter', 'zeile', 'mitschreiben'];

test('sechs Stationen in Reihenfolge', …)        // $$eval('section.station', s => s.map(e => e.id)) deepEqual IDS
test('keine externen Ressourcen, noindex', …)     // external.length === 0; meta[name=robots] content === 'noindex'
test('Titel und Rot nur zweimal', …)              // h1 enthält 'Dem' 'Schweigen' 'so nah'; genau 1 Element mit color rgb(210, 35, 44) (das Wort Schweigen) und genau 1 Link mit background rgb(176, 27, 35)
test('Unterstützen führt zur Projektseite', …)    // a.cta[href="/dem-schweigen-so-nah#unterstuetzen"] Text 'Jetzt unterstützen'
test('Hilfetelefon', …)                           // #zeile enthält '116 016'; Box-Hintergrund rgb(30, 41, 45)
test('BKA-Zahl mit Quelle', …)                    // #zeile enthält '265.942' und 'Bundeskriminalamt'
test('Zeitplan nur gesicherte Daten', …)          // #mitschreiben enthält 'Ende April bis Mai 2027'; kein weiteres Jahr außer 2027 im Zeitplan (/20(2[89]|3\d)/ nicht vorhanden)
test('Entwurfsleiste', …)                         // .entwurf sichtbar, Text beginnt mit 'Entwurf'
test('Bilder gekennzeichnet', …)                  // jede figure mit img hat figcaption mit 'KI-generiert, kein Filmstill' ODER liegt in .moodboard, das einen Satz mit 'KI-generiert' trägt; jedes img hat nichtleeres alt
test('Impressum und Datenschutz erreichbar', …)   // a[href="/#impressum"], a[href="/datenschutz.html"], Link zurück a[href="/dem-schweigen-so-nah"]
test('ohne JS alles sichtbar', …)                 // openPage(js:false): jede .figur__gespuert und .paar__verdraengt hat offsetHeight > 0 und opacity '1'; .tuer__fluegel transform 'none' oder Spalt-Breite ≥ 40 % der Tür
test('mobile ohne Überlauf', …)                   // width 390: document.documentElement.scrollWidth <= 390; getComputedStyle(p).fontSize >= 16px für alle p in main
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd tests && node --test film.test.mjs`
Expected: FAIL (404 auf `/der-film.html`)

- [ ] **Step 3: Write `public/der-film.html`**

Kopf wie die Projektseite (Meta, `noindex`, `fonts.css`, `film.css`, `<script>document.documentElement.classList.add('js')</script>`), aber ohne `style.css`/`main.js`. Kopfzeile: Wortmarke „FFD Production“ → `/`, rechts „← Zum Projekt“ → `/dem-schweigen-so-nah`. Darunter `.entwurf`. `<main>` mit den sechs Stationen. Fuß: Impressum (`/#impressum`), Datenschutz (`/datenschutz.html`), „© 2026 FFD Production“. Skripte am Ende: `/vendor/lenis.min.js`, `/vendor/gsap.min.js`, `/vendor/ScrollTrigger.min.js`, `/js/film.js` (Datei darf in Task 1 leer sein).

Texte (alle Entwurf, wörtlich übernehmen; Farouk prüft später):

**01 · fassade** (Label „Ein Kurzfilm von Farouk El-Khalili &amp; Simone Geißler · in Vorproduktion“)
- `h1`: `Dem <span class="rot">Schweigen</span> so nah` (Darstellung in Versalien per CSS, Filmtitel `lang="de"` ist Seitensprache)
- Lead: „Jörg wird 48. Die letzten Gäste bleiben, die Gläser sind halb voll, es wird gelacht. Ein guter Abend unter Freunden.“
- Bild `fest-tisch.jpg` (breit).
- Zweite Ebene als Paar: gezeigt „Ein fester Händedruck.“ / gespürt „Wovon an diesem Abend niemand spricht.“
- Logline (klein, Text leise): „Als eine Polizistin ins Haus eines langjährigen Familienfreundes gerufen wird, glaubt sie an dessen Ehefrau Spuren von Misshandlung zu sehen. Kann sie ihrem Instinkt trauen oder steigert sie sich hinein, weil sie an das familiäre Trauma erinnert wird, dem sie selbst einmal entkommen musste?“

**02 · maenner** (`h2` „Die Männer“)
- Einleitung: „Zwei Männer, die einander vertrauen. Der eine hat dem anderen das Leben gerettet. Beide haben früh gelernt, was ein Mann nicht zeigt.“
- Vier `figure.figur` (Jörg und Thomas groß nebeneinander, Steffi und Renée kleiner darunter). Je: Name + Alter, Rolle (gezeigt), innerer Satz (gespürt, Source Serif kursiv), Bild gezeigt / Bild gespürt (nur Jörg und Thomas haben zwei Bilder):
  - **Jörg, 48** · „Kriminalpolizist. Gastgeber, Ehemann, der Retter.“ · „Ich darf nicht wanken.“ · Bilder `joerg-gezeigt.jpg` / `joerg-gespuert.jpg`
  - **Thomas, 42** · „Jörgs Kollege. Er verdankt ihm sein Leben.“ · „In unserem Haus hat man gelernt, nichts zu hören.“ · Bilder `thomas-gezeigt.jpg` / `thomas-gespuert.jpg`
  - **Steffi, 45** · „Polizistin, Thomas’ Schwester. Sie hat gelernt, genau hinzusehen.“ · „Ich kenne diese Stille.“ · Bild `steffi.jpg`
  - **Renée, 45** · „Jörgs Frau.“ · „Wenn ich schweige, bleibt alles, wie es ist.“ · Bild `renee.jpg`
- Umschalter-Text: „Was er nicht sagt“ (bei Steffi/Renée „Was sie nicht sagt“).

**03 · tuer** (`h2` „Die Tür“)
- „Am nächsten Tag: ein abgebrochener Notruf. Die Adresse ist nicht unbekannt.“
- Tür-Grafik `.tuer` mit Bild `tuer.jpg` dahinter (zeigt sich durch den Spalt).
- Schlüsselszene (`blockquote`): „Jörg öffnet die Tür, überrascht, mit Blut an der Hand. Renée sei die Treppe hinuntergestürzt, sagt er, sie habe sich im Schock verwählt. Er ist besorgt, freundlich, ruhig. Steffi kennt ihn seit Jahren. Und sie besteht darauf, Renée zu sehen.“

**04 · dahinter** (`h2` „Dahinter“)
- „Gewalt beginnt nicht mit dem Schlag. Sie beginnt dort, wo ein Mann aufhört zu spüren.“
- Bild `treppe.jpg` (breit).
- Fünf `.paar` (gezeigt → verdrängt): Härte / Empfindsamkeit · Kontrolle / Einfühlung · Schweigen / Sprache · Stärke / Verletzlichkeit · Selbstzerstörung / das eigene Ich
- „Wer seine eigene Verletzlichkeit nie zeigen durfte, verliert irgendwann das Gespür für die Verletzung des anderen. Auch für die der Frau, die er liebt.“
- Moodboard `.moodboard` mit `fenster.jpg`, `flur.jpg`, `fest-anstossen.jpg` und dem Satz „Die Bilder zeigen die Stimmung des Films. Sie sind KI-generiert; echte Fotos folgen nach dem Dreh.“

**05 · zeile** (`h2` „Eine Zeile mehr“)
- „Häusliche Gewalt ist kein Einzelfall. Sie ist ein Gefüge aus Gewohnheit, Loyalität, Schweigen und Macht, das bis in Behörden und politische Entscheidungen reicht. ‚Dem Schweigen so nah‘ fügt diesem Gefüge eine Zeile hinzu. Erzählt auch aus der Sicht der Männer, die dabei sind und nicht hinsehen können.“
- Zahl: „2024 hat die Polizei in Deutschland 265.942 Opfer häuslicher Gewalt erfasst, mehr als 73 Prozent davon Frauen.“ Quelle klein: „Bundeskriminalamt, Lagebild Häusliche Gewalt 2024 (veröffentlicht am 21.11.2025)“
- Referenzfilme (`h3` „Im Ton verwandt mit“): „Das Fest“ (1998) – ein Familienfest, hinter dessen Fassade die Wahrheit wartet. · „Nach dem Urteil“ (2017) – häusliche Gewalt aus der Sicht des Umfelds. · „Manchester by the Sea“ (2016) – männlicher Schmerz, der keine Sprache findet.
- Hilfebox (Hintergrund `#1E292D`): „Brauchen Sie Hilfe? 116 016 – Hilfetelefon ‚Gewalt gegen Frauen‘: rund um die Uhr, kostenfrei, anonym.“

**06 · mitschreiben** (`h2` „Schreiben Sie diese Zeile mit“)
- „Ein Kurzfilm entsteht nicht allein. Mit Ihrem Beitrag wird diese Geschichte erzählt: vor der Kamera, hinter der Kamera, im Schnitt.“
- Zeitplan (`ol`): Jetzt – Vorproduktion · Ende April bis Mai 2027 – Dreh · Danach – Schnitt, Ton, barrierefreie Fassung, Premiere
- Team (`dl`): Produktion – Farouk El-Khalili · FFD Production · Regie – Farouk El-Khalili, Simone Geißler · Drehbuch – Stine Volkmann
- `a.cta` „Jetzt unterstützen“ → `/dem-schweigen-so-nah#unterstuetzen`; daneben Textlink „Mehr zum Projekt und zu den Dankeschöns“ → `/dem-schweigen-so-nah`.

- [ ] **Step 4: Write `public/css/film.css`**

`@font-face` für Oswald (`oswald-normal-latin*.woff2`, Gewicht 200–400) und Source Serif 4 kursiv (`source-serif-4-italic-latin*.woff2`); Inter kommt aus `css/fonts.css`. Variablen für die Palette aus „Global Constraints“; `body { background: var(--station-bg, #121212) }`; Stationen ohne JS mit eigenem Hintergrund je `data-mood` (warm `#1A1612`, tuer `#121212`, kalt `#131A1D`, neutral `#121212`). Ohne `html.js` sind `.figur__gespuert` und `.paar__verdraengt` offen und die Tür steht offen. Abstände: Abschnitte 120 px (Mobil 64 px), Inhalt max. 1200 px, Seitenrand Mobil 16 px. Doppelporträts ab 900 px nebeneinander, darunter gestapelt.

- [ ] **Step 5: Run tests to verify they pass**

Run: `cd tests && node --test film.test.mjs`
Expected: PASS (alle 12 Tests)

- [ ] **Step 6: Run the whole suite**

Run: `node scripts/build-content.mjs && cd tests && npm test`
Expected: alle bisherigen 100 Tests plus die neuen grün.

- [ ] **Step 7: Commit**

```bash
git add public/der-film.html public/css/film.css public/js/film.js public/img/film tests/film.test.mjs
git commit -m "Präsentationsseite Der Film: Inhalt und Gestaltung ohne Bewegung"
```

---

### Task 2: Moodbilder erzeugen und einbauen

**Files:**
- Create/replace: `public/img/film/{fest-tisch,fest-anstossen,joerg-gezeigt,joerg-gespuert,thomas-gezeigt,thomas-gespuert,steffi,renee,tuer,treppe,fenster,flur}.jpg`
- Test: `tests/film.test.mjs`

**Interfaces:**
- Consumes: Dateinamen aus Task 1.

Es sind 12 Dateinamen, aber nur 11 neue Bilder: `tuer.jpg` ist ein Ausschnitt aus dem Plakat (Lichtspalt rechts, ohne Schrift und Rose), daher 11 × 2 = 22 Credits, mit je einem zweiten Versuch für höchstens 9 Motive ≤ 40 Credits.

Gemeinsamer Stil für jeden Prompt (anhängen): „cinematic still, 35mm film look, low-key lighting, deep shadows, muted palette of near-black, warm amber and off-white, subtle film grain, no faces visible, no text, no logos, realistic, German middle-class home“.

| Datei | Format | Motiv |
|---|---|---|
| fest-tisch | 16:9 | Später Abend, Geburtstagstisch, halb volle Weingläser, Kerze, warmes Bernsteinlicht, Gäste nur als unscharfe Rücken und Hände |
| fest-anstossen | 4:5 | Zwei Männerhände stoßen mit Biergläsern an, eine trägt einen Ehering, warmes Licht |
| joerg-gezeigt | 3:4 | Rücken eines Mannes um die 50 in gutem Hemd, aufrecht am Fenster, Glas in der Hand, warmes Licht |
| joerg-gespuert | 3:4 | Dieselbe Männerhand umklammert den Rand eines Waschbeckens, Knöchel weiß, kaltes Licht |
| thomas-gezeigt | 3:4 | Dienstausweis der Kriminalpolizei und Schlüssel auf dunklem Holztisch neben einer Kaffeetasse, warmes Licht |
| thomas-gespuert | 3:4 | Altes, verblasstes Familienfoto: zwei Kinder auf einer Treppe, Gesichter außerhalb des Bildausschnitts oder unscharf |
| steffi | 4:5 | Polizeimütze auf einem Küchentisch, kühles Morgenlicht |
| renee | 4:5 | Frauenhand am Treppengeländer, Ehering, weiches Licht, keine Verletzung sichtbar |
| treppe | 16:9 | Treppenhaus von oben, leer, kaltes blaugraues Licht |
| fenster | 4:5 | Silhouette eines Mannes nachts an einem Fenster, Regen, Blaugrau |
| flur | 16:9 | Leerer Flur, Tür einen Spalt offen, Licht fällt auf dunkle Fliesen (darf `tuer.jpg` ergänzen) |

- [ ] **Step 1: Write the failing test** `Bilddateien webtauglich`: für jede der 12 Dateien: existiert, Größe < 250 000 Byte, und `sips -g pixelWidth` ≤ 1800 (oder per `naturalWidth` im Browser); und sie ist **nicht** byte-gleich mit `plakat-dem-schweigen-so-nah.jpg` (Platzhalter ersetzt).
- [ ] **Step 2: Run** `cd tests && node --test --test-name-pattern="Bilddateien" film.test.mjs` → FAIL (Platzhalter).
- [ ] **Step 3: Kosten prüfen:** `estimate_image_cost` mit `{model: "cinematic_studio_2_5", resolution: "1k", aspect_ratio}`; Summe ≤ 40 Credits und `balance` ≥ Summe, sonst David fragen.
- [ ] **Step 4: Erzeugen:** `generate_image_batch` mit den 11 Prompts; mit `jobs_wait` warten; Ergebnisse ansehen. Ein Bild mit erkennbarem Gesicht, Text, Blut oder Verletzung wird einmal neu erzeugt (zählt gegen die 40 Credits).
- [ ] **Step 5: Ablegen:** herunterladen, mit `sips -s format jpeg -s formatOptions 80 -Z 1800` umwandeln, Qualität senken bis < 250 KB. `tuer.jpg` aus dem Plakat schneiden (`sips --cropOffset`), ohne Schrift und Rose.
- [ ] **Step 6: Alt-Texte** in `der-film.html` an die tatsächlichen Bilder anpassen (beschreibend, ohne „Bild von“).
- [ ] **Step 7: Run** `cd tests && node --test film.test.mjs` → PASS.
- [ ] **Step 8: Commit** `git commit -m "Präsentationsseite: Moodbilder (KI-generiert)"`

---

### Task 3: Doppelporträts – zweite Ebene umschalten

**Files:**
- Modify: `public/js/film.js`, `public/css/film.css`
- Test: `tests/film.test.mjs`

**Interfaces:**
- Consumes: `figure.figur`, `.figur__gezeigt`, `.figur__gespuert`, `button.figur__umschalter[aria-pressed][aria-controls]` aus Task 1.
- Produces: `function initFiguren(root: Document): void` in `film.js`.

- [ ] **Step 1: Write the failing tests**
  - `zweite Ebene per Klick`: mit JS ist `.figur__gespuert` von Jörg zu Beginn nicht sichtbar (opacity 0 oder `hidden`), `aria-pressed="false"`; nach Klick auf den Umschalter `aria-pressed="true"` und gespürt-Ebene sichtbar (opacity 1); zweiter Klick schließt wieder.
  - `zweite Ebene per Tastatur`: Fokus auf Umschalter, `Enter` öffnet, `Space` schließt.
  - `Hover nur Zugabe`: auf Geräten mit `(hover: hover)` blendet Hover die gespürt-Ebene ein, ohne `aria-pressed` zu ändern; der Text der gespürt-Ebene ist auch geschlossen im Accessibility-Baum (nicht `display:none`, sondern visuell verdeckt), damit Screenreader ihn finden.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement `initFiguren(root)`**: setzt Startzustand nur mit Klasse `js`; Klick/Tastatur toggeln `aria-pressed` und Klasse `is-gespuert` auf `figure`; Überblendung per CSS-Transition 600 ms `ease`, bei reduzierter Bewegung 0 ms.
- [ ] **Step 4: Run** → PASS; danach Gesamtsuite.
- [ ] **Step 5: Commit** `git commit -m "Präsentationsseite: Doppelporträts mit zweiter Ebene"`

---

### Task 4: Bewegung – Lenis, Farbdramaturgie, Tür, Einblendungen

**Files:**
- Modify: `public/js/film.js`, `public/css/film.css`
- Test: `tests/film.test.mjs`

**Interfaces:**
- Consumes: `section.station[data-mood]`, `.tuer`, `.tuer__fluegel`, `.tuer__spalt`, `.reveal`, `--station-bg` aus Task 1; `initFiguren` aus Task 3.
- Produces: `function initBewegung(): void`; Einstieg `document.addEventListener('DOMContentLoaded', () => { initFiguren(document); initBewegung(); })`.

Verhalten (Leitskills: `cinematic-gsap-lenis-motion-system`, Prüfung mit `review-animations`):
- Lenis mit `lerp` 0.08 an ScrollTrigger gekoppelt; Ankerlinks über `lenis.scrollTo()` (Lenis 1.1.14 kennt `anchors` nicht).
- Farbdramaturgie: je Station ein ScrollTrigger, der `--station-bg` auf `body` weich zur Farbe ihres `data-mood` überblendet (1,2 s), statt harter Kanten.
- Tür: Station `tuer` wird gepinnt (Länge 120 % der Fensterhöhe); beim Scrollen dreht `.tuer__fluegel` von geschlossen (Spalt 4 %) auf offen (Spalt ≥ 40 %), `.tuer__spalt` wird heller; danach Schlüsselszene per `gsap.from` (opacity 0 → 1, y 24 → 0).
- `.reveal`: ruhige Einblendung per `gsap.from` (opacity 0, y 24, 0,9 s, `power2.out`), einmalig.
- Gegensatzpaare: das gezeigte Wort erscheint zuerst, das verdrängte 0,4 s später (Stagger).
- `prefers-reduced-motion: reduce`: kein Lenis, kein Pin, keine `from`-Animationen, `--station-bg` folgt nur der aktuellen Station ohne Übergang.

- [ ] **Step 1: Write the failing tests**
  - `Farbwechsel beim Scrollen`: nach Laden `--station-bg` bei `#fassade` ≈ `#1A1612`; nach `scrollIntoView` von `#dahinter` und 1,5 s Warten ≈ `#131A1D` (Vergleich der `getComputedStyle(document.body).backgroundColor` mit Toleranz ±3 je Kanal).
  - `Tür öffnet sich`: vor der Station Spaltbreite < 10 % der Türbreite; nach Scrollen durch die Station ≥ 40 %.
  - `reduzierte Bewegung`: `openPage(reducedMotion: true)`: keine `.pin-spacer` im DOM; alle `.reveal` sofort opacity 1; Tür offen.
  - `Anker tuer`: Aufruf `/der-film.html#tuer` → `#tuer` liegt im Viewport, Schlüsselszene opacity 1 nach 1,5 s.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement `initBewegung()`** in `film.js` wie oben beschrieben.
- [ ] **Step 4: Run** `cd tests && node --test film.test.mjs` → PASS; danach Gesamtsuite.
- [ ] **Step 5: Animationsprüfung** mit Skill `review-animations` auf `film.js`; Befunde P1/P2 sofort beheben, Tests erneut laufen lassen.
- [ ] **Step 6: Commit** `git commit -m "Präsentationsseite: Scrollbewegung, Farbdramaturgie und Tür"`

---

### Task 5: Prüfen und Vorschau für Farouk

**Files:** keine neuen; ggf. kleine Korrekturen in `der-film.html`, `film.css`, `film.js`.

- [ ] **Step 1: Screenshots** Desktop 1440 px und Mobil 390 px (ganze Seite, mit JS und ohne JS) mit playwright-core in den Scratchpad legen, ansehen.
- [ ] **Step 2: Gestaltungskritik** `/critique-screen` auf die Screenshots (bzw. `critique-visual-hierarchy`, `critique-typography`, `critique-color`); P1–P3 beheben. Prüfen gegen die Anti-Ziele: wirkt nichts anklagend oder reißerisch, Schrift ruhig und groß genug.
- [ ] **Step 3: Gesamtsuite** `node scripts/build-content.mjs && cd tests && npm test` → alles grün.
- [ ] **Step 4: Branch pushen** `git push -u origin praesentation-dssn` (löst keinen Live-Deploy aus; die Action läuft nur auf `main`).
- [ ] **Step 5: Vorschau** (kein Live-Gang):

```bash
node scripts/build-content.mjs
CLOUDFLARE_ACCOUNT_ID=341c8e47a293aeb2fd5b9d6c2bb582c3 npx wrangler pages deploy public --project-name ffd-production --branch praesentation-dssn --commit-dirty=true
```
Expected: Vorschau unter `https://praesentation-dssn.ffd-production.pages.dev/der-film` mit Status 200.

- [ ] **Step 6: Übergabe an David:** Vorschau-Link, Liste der Entwurfstexte zur Abstimmung mit Farouk (innere Sätze, Gegensatzpaare, Referenzfilme, Stationstexte), verbrauchte Credits.

Nicht in diesem Plan (folgt nach Farouks Freigabe): FR/EN-Fassungen, Link von der Projektseite, Entfernen der Entwurfsleiste, Merge nach `main`.
