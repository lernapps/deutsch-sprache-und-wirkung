---
name: app-content
description: Use for any content work in this app - researching, writing, extending, correcting or reviewing its competencies, chapters, pages, rounds, questions, exercises, figures, terms or sources. This app's own content decisions; they take precedence over the generic lernapps content skills. Load it before you change any content.
---

# Content guide of this app

Bauauftrag: lernapps/apps#1501 „Sprache und Wirkung“, Epic #488. Gemeinsame Konzepte: Branch `konzepte/deutsch` von
lernapps/app-templates.

## Curriculum

Deutsch als Muttersprache, Richtstufe 9-10. Keine Klassenstufe in Texten, Titeln oder README. Orientierung: die
Lernlandkarte (lernapps.net/apps/map/deutsch/), kein Lehrplan.

## Competencies

Strang `deutsch/sprache`, je Lernseite genau ein Baustein („Ich kann …“-Wortlaut: die Karte).

| Kapitel (`src/`) | Seiten | Baustein | Wiederholungsseite |
|---|---|---|---|
| `wandel` | ursachen, formen | sprachwandel | bedeutungswandel, erbwort-lehnwort-fremdwort |
| `dialekt` | merkmale, passend | dialekt | standard-und-bildungssprache |
| `stil` | erkennen, umformen | nominalstil-und-verbalstil | nominalisierung-grossschreiben |
| `stil` | fachsprache | fachsprache | (wie oben) |
| `ebenen` | trennen, stoerungen | sach-und-beziehungsebene | kommunikationsmodell |
| `beeinflussen` | woerter, saetze | manipulation-durch-sprache | nachricht-und-kommentar, rhetorische-figuren |
| `abwertung` | muster, vermeiden | diskriminierende-sprache | keine (Voraussetzung übt die App selbst) |

## Content structure

Kapitel mit Wiederholungsseite (`recap`, höchstens zwei Fragen) für fremde Voraussetzungen, dann Lernseiten.
Jede Lernseite: `einstieg` (Fund oder Rätsel), `regel` (ein Fließtext), `uebung` (mit dem Einstieg mindestens vier
Übungen, von leicht zu schwer), am Kapitelende `selbst` (open-task). `scope` in app.yaml und auf jeder Seite.

Aufbau jeder Seite (Nachtrag 7 der Regeln, alle Kapitel): Sie knüpft im ersten Absatz an die vorige an und sagt an
einer Lage aus dem Leben, wozu das Wissen nützt; Einstieg ist ein Fund, an dem das Kind selbst etwas bemerkt; eine
zusammenhängende Erklärung im Fließtext erklärt genau diesen Fund, höchstens ein Merksatz, keine zweite Box mit
demselben Inhalt; Kategorien zum Zuordnen überlappen nicht (oder die Überlappung ist das Thema); Üben heißt begründen
und anwenden, ohne Hinweis, der die Lösung nennt.

Offene Aufgaben (eine starke am Kapitelende): echte Lage mit Adressat und Material (ausgedacht), Transfer auf neue Fälle statt
Wiederholung einer geschlossenen Aufgabe, drei bis vier Prüfpunkte, die den konkreten Inhalt an diesem Material nennen
(nicht die Form), und eine Musterlösung, die genau diese Punkte erfüllt.

## Terminology

Du-Anrede, einfache Sprache. Fachwörter beim ersten Auftreten erklären und als `definition` ins Glossar:
Sprachwandel, Dialekt, Standardsprache, Verbalstil, Nominalstil, Fachsprache, Sachebene, Beziehungsebene,
Euphemismus, Schlagwort, Suggestivfrage, Verallgemeinerung, Diskriminierende Sprache, Klischee. Schulübliche
Ausdrücke (Nomen, Verb, Subjekt, Genitiv).

## Exercise patterns

Alle Kindertexte der Komponenten stehen in `src/data/meldungen.yaml`.

- `Stil` (eigene Komponente): `wahl` und `ordnen` zu Verbal-/Nominalstil (`erkennen` ist nicht mehr im
  Einsatz), Sätze aus Bauplänen in
  `src/data/stil-plaene.yaml`.
- `Regler` (K-13, Kopie aus lernapps/deutsch-zeitung-werbung-film-theater): `einordnen`, `reihe`. `einordnen` erlaubt ±1:
  nur nehmen, wenn alle fünf Stufen vorkommen oder die Sätze zur Einführung dienen, sonst `reihe`. Polpaare in
  `regler-polpaare.yaml`, feste Fassungen in `regler-fassungen-*.yaml` (Stufe 1–5, `zuLinks`/`zuRechts`),
  gebaute in `regler-bauplaene.yaml`.
- `Wortnetz` (K-14, Kopie aus lernapps/deutsch-sprache-in-gebrauch, hier um die Steckbrief-Felder `ursache` und
  `wertung` erweitert): `netze-wertung.yaml`, `netze-fach.yaml` (Modus `einsetzen`).
- `ZweiEbenen` (eigene Komponente): Fälle in `ebenen-faelle.yaml`, je Ebene die erste Deutung richtig.
- Dazu Auswahl, Zuordnen, Ordnen und am Kapitelende eine `open-task` mit Checkliste und Musterlösung.

Nach Änderungen an Daten ändern sich die Beispielantworten (`examples`, Seed 1): neu berechnen.

## Figures

Keine Bilder. Wenn doch, selbst gezeichnet mit alt-Text.

## Sources

- Sprachwandel: DWDS (Herkunft und Wertung der Wörter), Stand 12/2026. „Nullwachstum“ hat dort keinen Eintrag,
  darum „Minuswachstum“ (verhüllend).
- Dialekt: [Atlas zur deutschen Alltagssprache](https://www.atlas-alltagssprache.de/) (Brötchenwörter, Artikel vor
  Vornamen, „ich bin/habe gestanden“, Kartoffelwörter), DWDS-Etymologie (niederdeutsche Formen), Europäische Charta der Regional- oder Minderheitensprachen.
- Alter Text: Brüder Grimm, „Der Froschkönig“ (1857), Wikisource, gemeinfrei.
- Alle Situationen, Gruppen und Beispielsätze sind erfunden.

## Adding a chapter or round

Ordner `src/<kapitel>/` mit `chapter.yaml` und Seiten, in `src/app.yaml` unter `chapters` eintragen, Daten nach
`src/data/`, für neue Komponentendaten einen Test in `src/components/`, 1 bis 3 ihrer Übungen in `selfAssessment` aufnehmen (`chapter.yaml`, wie Skill
`lernapps-explainer-self-assessment` sagt), `npx --no -- lernapps check`, committen.

## Rules learned from mistakes

- Zuordnungen: rechts neutrale, gleich gebaute Etiketten ohne Wörter aus dem passenden Satz; Begründung in die
  Rückmeldung. Personen, die etwas falsch machen, ohne Namen mit Herkunftsbezug.
- Regeln des Epics (Nachtrag 5): richtige Option nicht immer an derselben Stelle; gleich viele Optionen; Generator
  nimmt jede richtige Variante an; nichts vormarkiert.
- Beispiele, die eine Regel erklären, sind alltäglich; Absurdes nur in generierten Übungen (etwa 1 von 7).
- Umformen: keine Auswahl aus abgeleiteten Sätzen (Lösung durch Vergleichen lesbar). Stattdessen eine Umformung mit
  höchstens einem Fehler beurteilen (Fall, Sinn, Rollen, Ort fehlt). Die Kartenaufgabe hat
  zwei Zusatzkarten mit falscher Form, sonst ist sie bloßes Sortieren.
- Generierte Sätze eindeutig halten: Ist das Subjekt nicht männlich, ist die handelnde Person männlich Singular, damit
  „sie“ und „es“ nur eine Lesart haben.
- Keine Schimpfwörter oder abwertenden Bezeichnungen, auch nicht als Beispiel; erfundene Gruppen. Auch erfundene
  Beispiele ohne Anklang an historische Hetze: nichts zu Biologie (Blut, Gene, Rasse), Geld, Betrug, Faulheit,
  Schmutz oder Seuchen, keine Tierbilder wie Ratten oder Ungeziefer.
- Kein Wort darf allein die Lösung verraten (früher: „erfolgte“ nur im richtigen Satz). Richtige Option nicht als
  einzige lang; „Schwer“ heißt neuer Fall, nicht Wortlaut der Regel.
- Dialekt (Stufe 1) braucht eigene Laute; regionale Wörter und Vornamenartikel allein sind „regional gefärbt“.
- Abwertung: Behauptung über alle steht auf Stufe 4 oder 5, nie in der Mitte.
- `Stil`-Baupläne: Nennt `ort` eine Richtung oder Herkunft, `ortFest: true` setzen, sonst gilt ein verschobener Ort als
  richtig und es entsteht falsches Deutsch.
- Reihen (`Regler`, `reihe`): nur Stufen, deren Folge eindeutig ist; zwei benachbarte Stufen, die man begründet
  vertauschen kann, streichen.
