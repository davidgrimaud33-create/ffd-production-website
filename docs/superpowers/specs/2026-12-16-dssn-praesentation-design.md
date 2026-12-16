# Präsentationsseite „Dem Schweigen so nah“: Design

Stand 16.12.2026 · Branch `praesentation-dssn` · erarbeitet mit David (für Farouk El-Khalili, FFD Production)

## Absicht und das Warum

Farouk will mit dem Kurzfilm „Dem Schweigen so nah“ unsere Gesellschaft für **Empfindsamkeit** gewinnen. Gewalt an Frauen ist für ihn nur der sichtbarste Ausdruck eines tieferen Problems: eines veralteten Männerbilds (stark, unbeugsam, dominant), das vor allem ältere Männer noch tragen. Es lässt männliche Empfindsamkeit nicht zu, führt zu Selbstverleugnung und innerer Spaltung und stumpft die Wahrnehmung so weit ab, dass der Mann Gewalt nicht mehr spürt: gegen sich selbst und vor allem gegen die Frau, die er liebt. Empfindsamkeit und Einfühlung stehen Gewalt, Hass, Selbsthass und der selbst auferlegten Zerstörung des eigenen Ichs gegenüber.

Die neue Seite soll Besucher **durch Gestaltung und Erlebnis** unmittelbar in diese künstlerische Idee einladen, so wie ein Film-Pitch Geldgeber in einen Film hineinzieht.

**Zielgruppe:** mögliche Geldgeber, **Männer ab 45**. Sie sollen
- neugierig werden auf eine Empfindsamkeit, die sie bei sich gespürt, aber nie leben durften;
- im Film einen **Baustein** sehen, der das komplexe Gefüge aus Gewalt und Macht um eine weitere **Zeile** ergänzt, eine Zeile, die auch ein Stück aus ihrer Perspektive erzählt;
- am Ende eingeladen werden, diese Zeile mitzuschreiben (unterstützen).

## Ziele

1. Der Besucher bekommt eine Vorstellung vom **Film**: Verlauf, Aufbau, Entwicklung (Dramaturgie A „Die Tür“).
2. Der Besucher erlebt das **Thema** in jeder Station als zweite Ebene: was ein Mann zeigt und was er spürt (Dramaturgie B „Das Doppelbild“).
3. Der Weg endet in einer klaren, ruhigen Einladung zum Unterstützen.

## Nicht-Ziele

- Kein Ersatz der bestehenden Projektseite `dem-schweigen-so-nah.html`. Sie bleibt für Infos, Dankeschöns und Überweisung.
- Kein Regie-Statement in der Ich-Form (Farouks Entscheidung: Bilder und Figuren tragen die Seite).
- Kein Klangkonzept, kein eigener Abschnitt „Wirkung/Impact“, keine Budgettabelle (bewusst abgewählt).
- Keine 3D-Szene.
- Vorerst nur Deutsch (siehe Einschränkungen).

## Anti-Ziele (wäre ein Fehlschlag, auch wenn es technisch funktioniert)

- Die Seite **klagt Männer an** oder führt mit Täterstatistik und Verletzungen ein. Wer sich ertappt fühlt, macht zu.
- Die Seite wirkt **reißerisch** oder ausbeuterisch beim Thema Gewalt (keine drastischen Verletzungsbilder, kein Blut im Großformat).
- Effekte stehen **über Lesbarkeit und Ruhe**. Die Zielgruppe braucht große, klare Schrift und ein ruhiges Tempo.
- Inhalte sind nur per Hover oder nur mit JavaScript erreichbar.

## Einschränkungen (aus dem Projekt)

- Statische Seite ohne Framework in `public/`, Werkzeuge aus `public/vendor/`: GSAP + ScrollTrigger 3.12.5, Lenis 1.1.14 (genau eine Smooth-Scroll-Bibliothek). Kein npm, kein Bundler, kein CDN.
- **Keine externen Ressourcen** (Datenschutzerklärung). Schriften lokal; `public/fonts/` enthält Inter, Oswald und Source Serif 4 (die beiden letzten werden derzeit nicht geladen, dürfen für diese Seite geladen werden).
- `prefers-reduced-motion` und eine Fassung ohne JavaScript sind Pflicht. Animationen nur per `gsap.from`, nie per CSS vorab ausblenden.
- Die Seite steht auf `noindex`, solange die Website unter pages.dev läuft.
- Laut CLAUDE.md braucht jede Seite eine deutsche, französische und englische Fassung mit identischem Aufbau. **Hier mit David vereinbart:** zuerst nur Deutsch, lokal und als Vorschau; FR/EN werden nachgezogen, bevor die Seite auf `main` geht.
- Gestaltungsregeln von Farouk (`Dem_Schweigen_so_nah_Farbpalette_und_Schriften.pdf`, liegt außerhalb des Repos) gelten: dunkler Grund `#121212`, Fläche `#1C1C1B`, Linie `#2E2E2C`, Text Rosenweiß `#EDE8E0`, Text leise `#A8A49C`, Titel-Rot `#D2232C` nur im Wort SCHWEIGEN (ab 24 px), Aktion `#B01B23` nur auf dem Unterstützen-Button (Hover `#8E141A`), Abendgold `#C98A4B` als Zweitakzent („Wärme der Fassade“), Nebelgrau `#8C8C88` dekorativ, Hilfe-Fläche `#1E292D` (bewusst nicht rot). Titel in Oswald 200–400 in Versalien mit Laufweite 0,14em, Fließtext Inter 17 px, Zitate Source Serif 4 kursiv mit 2-px-Linie in Abendgold. Bilder und Kästen ohne Rundung, Buttons 4 px, keine Schatten.
- Bilder als JPG, max. ca. 1800 px Breite, möglichst unter 250 KB.

## Ansätze (erwogen)

1. **Bestehende Projektseite umbauen.** Eine Adresse, nichts doppelt; aber die Gestaltung muss sich in die Regeln der Projektseite fügen. *Nicht gewählt.*
2. **Eigene Präsentationsseite neben der Projektseite.** Volle gestalterische Freiheit für das Erlebnis; Nachteil: zweite Seite, Weg zum Unterstützen etwas länger. **Gewählt von David.**
3. **3D-Szene (begehbares Haus).** Am eindrucksvollsten, aber aufwendig, schwer auf älteren Handys, ohne JS nicht lesbar, für die Zielgruppe eher hinderlich. *Nicht gewählt.*

## Entschieden (mit David)

### Dramaturgie: A als Rückgrat, B als zweite Ebene

Die Seite ist eine Folge von sechs **Stationen**, die dem Verlauf des Films folgen. In jeder Station kann eine zweite Ebene erscheinen (gezeigt / gespürt, Rolle / Inneres).

| # | Station | Inhalt | Pitch-Baustein | zweite Ebene |
|---|---|---|---|---|
| 01 | **Die Fassade** | Jörgs 48. Geburtstag, warmes Licht, Gläser, ein harmonisches Paar. Filmtitel, Logline. | Logline, Moodboard „Fest“ | gezeigt / gespürt |
| 02 | **Die Männer** | Jörg (48, der Retter, die Fassade) und Thomas (42, der Bruder, das Erbe aus einem schweigenden Elternhaus); dazu Steffi und Renée. | Figurenporträts mit zweiter Ebene | Rolle / der Satz, den er nie sagt |
| 03 | **Die Tür** | Der abgebrochene Notruf. Der Lichtspalt aus dem Plakat öffnet sich beim Scrollen. | Schlüsselszene (kurzer Auszug oder Bildfolge) | Farbwechsel Gold → kalt |
| 04 | **Dahinter** | Gegensatzpaare als Herzstück: Empfindsamkeit / Härte, Einfühlung / Gewalt, Ich / Selbstzerstörung. | Moodboard „Haus, Treppe“ | Gegensatzpaare |
| 05 | **Die Zeile** | Warum der Film ein Baustein ist: das Gefüge aus Gewalt und Macht, die Zahlen (BKA-Lagebild 2024), der Blick aus Sicht der Männer. Hilfetelefon 116 016. | Kontext & Zahlen; Referenzfilme (Tonalität) | – |
| 06 | **Schreiben Sie diese Zeile mit** | Team, Zeitplan (Dreh Ende April bis Mai 2027), Einladung zum Unterstützen. | Zeitplan, Team | – |

Statistiken und Gewalt stehen bewusst **spät** (Station 05), nicht am Anfang.

### Gewählte Pitch-Bausteine

Moodboard/Lookbook, Figurenporträts mit zweiter Ebene, Schlüsselszene, Farbdramaturgie, Tonalität & Referenzfilme, Zeitplan & Stand. (Abgewählt: Klangkonzept, Wirkung/Impact.)

### Farbdramaturgie

Die Seite wechselt beim Scrollen ihre Grundstimmung wie der Film: **Abendgold** (warm, Fassade) in den Stationen 01–02, an der **Tür** (03) Übergang, danach **kühles Blaugrau** (04–05). Rot bleibt bei den zwei erlaubten Stellen (SCHWEIGEN im Titel, Unterstützen-Button).

### Bilder

- **Neu erzeugte Bilder in der Bildsprache des Plakats** (dunkel, gerichtetes Licht, Rosenweiß, ein roter Akzent), erzeugt mit dem Bildgenerator von Higgsfield (Kosten in Credits, vor dem Erzeugen David nennen).
- **Keine Gesichter.** Figuren erscheinen über Hände, Silhouetten, Gegenstände, Räume.
- Bilder so einbauen, dass sie sich später gegen echte Fotos (Shooting mit Besetzung/Drehort) austauschen lassen: eigene Dateien mit sprechenden Namen, keine im Bild eingebrannten Texte.
- Das vorhandene Plakat (`public/img/plakat-dem-schweigen-so-nah.jpg`) darf als Ausgangspunkt für die Tür genutzt werden.

### Seite und Verknüpfung

- Eigene Seite neben der Projektseite, nur Deutsch.
- Der Abschluss (Station 06) führt zum Unterstützen auf der bestehenden Projektseite (`/dem-schweigen-so-nah#unterstuetzen`), dort bleiben Überweisungsdialog, QR-Code und Dankeschöns.

## Vorschläge, die Farouk noch bestätigen muss (vom Builder als Platzhalter einbauen)

- **Innere Sätze der Figuren** (zweite Ebene), z. B. Jörg: „Ich darf nicht wanken.“ Thomas: „Ich habe gelernt zu schweigen.“ Entwürfe auf Grundlage der Synopsis, deutlich als Entwurf markieren.
- **Gegensatzpaare** in Station 04: Wortlaut als Entwurf.
- **Referenzfilme:** Vorschläge zur Abstimmung, z. B. „Das Fest“ (Festen, 1998: ein Familienfest, hinter dem Missbrauch verborgen wird), „Nach dem Urteil“ (Jusqu’à la garde, 2017: häusliche Gewalt aus Sicht des Umfelds), „Manchester by the Sea“ (2016: männlicher Schmerz, der nicht gezeigt werden darf). Ohne Filmbilder oder Plakate (Rechte), nur Titel, Jahr und ein Satz zur Verwandtschaft im Ton.
- **Schlüsselszene:** Kurzer Auszug aus der Synopsis (Jörg öffnet die Tür, Blut an der Hand, „Renée ist die Treppe hinuntergestürzt“). Ein Drehbuchauszug existiert noch nicht.

## Festlegungen nach der Prüfung (Calls von Claude, von David zu prüfen)

- **Texte:** Claude schreibt alle Stationstexte als Entwurf (auch Station 05 und die Einladung in 06), auf Grundlage der Synopsis, der bestehenden Projektseite und dieses Dokuments. Tonregel: einladen, nicht anklagen; keine Schilderung von Verletzungen über das hinaus, was die Synopsis andeutet. Farouk prüft alle Texte, bevor die Seite jemand anderes sieht. Im Quelltext sind Entwürfe mit einem Kommentar `<!-- ENTWURF -->` markiert; in der lokalen Vorschau zeigt eine schmale Leiste oben „Entwurf, Texte noch nicht abgestimmt“.
- **Zahlen:** nur belegte Zahlen mit Quelle, in Station 05 dieselbe wie auf der Projektseite (BKA, Lagebild Häusliche Gewalt 2024). Keine neuen Statistiken ohne Quelle, keine Zahlen über Männer als Täter (Anti-Ziel Anklage).
- **Zeitplan:** nur gesicherte Angaben: Vorproduktion jetzt, Dreh Ende April bis Mai 2027. Postproduktion und Premiere als „danach“ ohne Datum.
- **KI-Bilder werden gekennzeichnet:** kleine Bildunterschrift „Moodbild · KI-generiert, kein Filmstill“ bzw. ein Satz am Moodboard „Die Bilder zeigen die Stimmung des Films. Sie sind KI-generiert; echte Fotos folgen nach dem Dreh.“ Grund: Ehrlichkeit gegenüber Geldgebern.
- **Kühle Farbe:** ein neuer, sehr dunkler kühler Grund `#131A1D` (abgeleitet aus Grund `#121212` und Hilfe-Fläche `#1E292D`), damit der Hilfekasten `#1E292D` in Station 05 weiterhin heraussticht. Station 06 kehrt zu neutralem Grund `#121212` zurück, das Abendgold kommt dort nur als Akzent zurück (Zeitplan, Dankeschön-Hinweis).
- **Wer sieht die Vorschau:** zunächst nur David und Farouk (lokal bzw. Cloudflare-Vorschau eines Branches, `noindex`). An Geldgeber geht nichts, bevor Farouk die Texte bestätigt hat und die Entwurfsleiste entfernt ist.

## Dem Builder überlassen

- Dateiname und Adresse der Seite, Platz der Verlinkung von der Projektseite aus.
- Wie viel Kopfzeile/Navigation die Seite zeigt (Immersion vs. Orientierung); sie muss aber einen Weg zurück zur Website und das Impressum/Datenschutz erreichbar halten.
- Genaue Umsetzung von Tür, Farbwechsel und Doppelporträts (Pinning, Überblendung, Clip-Path), solange: ruhiges Tempo, große Schrift, zweite Ebene auch ohne Hover (Antippen, Scrollen) und als lesbarer Text vorhanden; mit reduzierter Bewegung und ohne JS sind alle Inhalte statisch sichtbar.
- Liste und Motive der Bilder (etwa 8–10, z. B. Festtisch mit Gläsern, zwei Männerhände beim Anstoßen, Hand am Türrahmen, der Lichtspalt, die Treppe von oben, Silhouette am Fenster, Hand am Geländer, altes Familienfoto ohne erkennbare Gesichter, Dienstmütze auf dem Küchentisch, die Rose), Bildformate und Zuschnitte.
- Tests für die neue Seite (Inhalte ohne JS sichtbar, reduzierte Bewegung, Links, keine externen Ressourcen); bestehende Tests dürfen durch eine Seite ohne FR/EN-Gegenstück nicht brechen.
