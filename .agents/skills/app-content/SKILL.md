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

Strang `deutsch/sprache`, je Seite genau ein Baustein. Kapitel: `wandel` (sprachwandel), `dialekt` (dialekt), `stil`
(nominalstil-und-verbalstil, fachsprache), `ebenen` (sach-und-beziehungsebene), `beeinflussen`
(manipulation-durch-sprache), `abwertung` (diskriminierende-sprache). Wortlaut der „Ich kann …“-Sätze: die Karte.

## Content structure

Kapitel mit Wiederholungsseite (`recap`, höchstens zwei Fragen) für fremde Voraussetzungen, dann Lernseiten.
Jede Lernseite: `einstieg` (Ratefrage zu einem Beispiel), `regel` (Prinzip, Beispiel, Gegenbeispiel, typischer Fehler,
Probe), `uebung` (mindestens vier Übungen, von leicht zu schwer), am Kapitelende `selbst` (open-task mit
Checkliste und Musterlösung). `scope` in app.yaml und auf jeder Seite.

## Terminology

Du-Anrede, einfache Sprache. Fachwörter beim ersten Auftreten erklären und als `definition` ins Glossar:
Verbalstil, Nominalstil, Sachebene, Beziehungsebene, Fachsprache, Dialekt, Umgangssprache, Standardsprache,
beschönigendes Wort, Schlagwort, suggestive Frage, Klischee. KMK-Fachausdrücke (Nomen, Verb, Subjekt, Genitiv).

## Exercise patterns

Zuordnen, urteilen mit Grund, umformen (generiert, `Stil`), ordnen (`Regler`), Steckbrief (`Wortnetz`), zwei Ebenen
(`ZweiEbenen`), eigene Umschreibung (`open-task`). Komponenten: `src/components/`, Daten `src/data/`, Kindertexte
als Daten. Kein Generator erfindet Fakten; Generiertes prüft ein Test an allen Bauplänen.

## Figures

Keine Bilder. Wenn doch, selbst gezeichnet mit alt-Text.

## Sources

Fakten zu Sprachwandel und Dialekt nur aus geöffneten Quellen (DWDS, Atlas zur deutschen Alltagssprache, Europäische
Charta, Amtliches Regelwerk), mit Link auf der Seite. Alte Texte nur gemeinfrei mit Quelle.

## Adding a chapter or round

Ordner `src/<kapitel>/` mit `chapter.yaml` und Seiten, in `app.yaml` eintragen, Daten nach `src/data/`,
`npx --no -- lernapps check`, committen.

## Rules learned from mistakes

- Regeln des Epics (Nachtrag 5): richtige Option nicht immer an derselben Stelle; gleich viele Optionen; Generator
  nimmt jede richtige Variante an; nichts vormarkiert.
- Beispiele, die eine Regel erklären, sind alltäglich; Absurdes nur in generierten Übungen (etwa 1 von 7).
- Umformen: Angebote mit zwei Fehlerachsen (2×2), damit keine Mehrheit die Lösung verrät. Die Kartenaufgabe hat
  zwei Zusatzkarten mit falscher Form, sonst ist sie bloßes Sortieren.
- Generierte Sätze eindeutig halten: handelnde Person männlich Singular, damit „ihn/ihr/sie“ nur eine Lesart hat.
- Keine Schimpfwörter oder abwertenden Bezeichnungen, auch nicht als Beispiel; erfundene Gruppen.
