---
# Read by the hooks, the review, the evals. Schema: @lernapps/tooling/guidance/plan-front-matter.v1.schema.json
# Written by `lernapps plan` and the hooks: never change a key or a value by hand.
archetype: explainer
phase: commit
prePushFailures: 0
failedChecks: { checks-pass: 4 }
---

# Plan: deutsch-sprache-und-wirkung, first version

<!--
For you, the assistant. The process is in AGENTS.md; this plan holds the method.
- You write only below Goal, Key decisions, Notes, Answers, Entry draft, Content method and Retrospective, in the
  creator's language. Delete the comment of a section once the section is filled.
- Work on the branch `work`, locally: push nothing before Commit.
-->

*Started 2026-12-24. Explore, Plan, Code, Commit.*

## Goal

Lernende erkennen, wie Sprache sich wandelt, wie sie sich nach Region und Fach unterscheidet und wie sie wirkt (sachlich, verletzend, beeinflussend), und formen Äußerungen um (Bauauftrag lernapps/apps#1501).

## Key decisions

- Archetyp explainer, Format 2, `strand: deutsch/sprache`: Erklärseiten mit Übungen, so verlangt es der Auftrag.
- Nur Deutsch (Gemeinsame Regeln, Abschnitt 2).
- Regler und Wortnetz als Kopie aus deutsch-sprache-in-gebrauch (vollste gebaute Fassung, K-13/K-14).
- Zwei Regler im Kapitel Stil/Fachsprache als zwei Instanzen auf einer Seite, kein Umbau am Kern (Orchestrator).
- „informieren – beeinflussen“: E25 baut den Bauplan-Generator; dieses Kapitel kommt zuletzt, Datei im Format von E25 (Orchestrator).
- Kein annotierter Text (K-16): Der Auftrag nennt ihn nicht.

## Notes

**Strang:** deutsch/sprache. Karte gelesen am 2026-12-24 (lernapps.net/apps/map/deutsch.json). Richtstufe 9-10.

**Bausteine je Kapitel** (Weg zum Können → abgefangener Irrtum):

| Kapitel | Baustein (braucht) | Weg | Irrtum |
|---|---|---|---|
| Sprachwandel | sprachwandel (erbwort-lehnwort-fremdwort, bedeutungswandel) | Ursache am Steckbrief mit Fragen bestimmen | „Wandel ist Verfall“; Ursache mit Wirkung verwechseln |
| Dialekt | dialekt (standard-und-bildungssprache) | Wort, Laut, Grammatik neben die Standardform stellen | „Dialekt ist falsches Deutsch“ |
| Stil, Fachsprache | nominalstil-und-verbalstil (nominalisierung-grossschreiben); fachsprache (standard-und-bildungssprache, nominalstil-und-verbalstil) | Verb→Nomen, Subjekt→Genitiv verfolgen; Merkmale im Absatz zeigen | „Nominalstil ist immer besser“; „Fachwort = Fremdwort“ |
| Zwei Ebenen | sach-und-beziehungsebene (kommunikationsmodell) | je Äußerung Sache und Beziehung getrennt wählen, Signal zeigen | „Es geht nur um die Sache“ |
| Manipulation | manipulation-durch-sprache (nachricht-und-kommentar, rhetorische-figuren) | je Mittel die entlarvende Frage stellen | „Jede Meinung ist Manipulation“ |
| Diskriminierung | diskriminierende-sprache (manipulation-durch-sprache) | „Gilt das für jeden Einzelnen?“ | „War nur ein Witz“; Kritik an Verhalten = Abwertung |

**Umfang:** drin die 7 Bausteine; draußen rhetorische Figuren als Stoff, Werbung als Textsorte, Falschmeldungen, Sachtext schreiben. Sprache: Deutsch. Daten: feste, geprüfte Beispiele; generiert nur beim Stil (und bei der Beeinflussung durch E25s Bauplan).

**Üben (Muster):** zuordnen (Ursache, Merkmal, Ebene, Mittel), urteilen mit Grund, umformen (generiert), ordnen (Regler), eigene Umschreibung mit Checkliste (open-task am Ende jedes Kapitels).

**Quellen, geöffnet:** Lernlandkarte; DWDS (Seiten erreichbar, Einträge werden je Seite beim Bauen geprüft); atlas-alltagssprache.de (erreichbar). Beim Bauen zu öffnen und noch ungeprüft: Atlas-Karte Brötchen, Europäische Charta der Regional- oder Minderheitensprachen (Niederdeutsch), Grimm-Text (Wikisource gab 429), Amtliches Regelwerk. .vibe/research-deutsch.md aus lernapps/apps: nicht lesbar.

**Fachliches aus dem Checkpoint:** Niederdeutsch wird als Regionalsprache genannt (mit Quelle). Umformpaare behalten den Sinn („seine Begrüßung durch die Möwen“). „Nullwachstum“ nur, wenn DWDS die Wirkung belegt, sonst „Preisanpassung“/„freisetzen“.

**Bildschirme:** alle 25 Lernseiten bei 360 px angesehen, fünf bei 1280 px, ohne Seitenfehler. Offen an der Vorlage: Der Ordnen-Block bricht bei 360 px Sätze Wort für Wort um (schmale Spalte neben den Pfeilen).

**Gesamtprüfung und Fachprüfung (je zwei Durchgänge durch Kind- und Fachprüfer, dann Fable):** behoben u. a. Dialekt-Beispiele ohne Dialektmerkmale, Sprachfehler, mit Stichwort lösbare Regler (jetzt Reihen), aus dem Regeltext abschreibbare Zuordnungen, falsches Deutsch in den Karten (`ortFest`), mehrdeutige Stufen. Offen: falsche Angebote beim Umformen sind teils leicht zu erkennen (Muster vom Orchestrator freigegeben); wenige Satzfamilien in Dialekt-Reihe und Zwei Ebenen; Kapitel 3 und 4 ordnen Einzelsätze statt Absatz und Streitgespräch (Streit als Auswahlaufgabe); Startknopf überspringt die erste Wiederholung (Vorlage). Ungeprüft: Amtliches Regelwerk nicht als Text geöffnet.

## Explore

<!--
- Find out what the app teaches, for whom, how much and how it looks. Ask; write no code, run no `create`.
- An answer counts only in the creator's words under "Answers". At most 2 questions per message, one topic each.
-->

### Tasks

- [x] Check the start: the folder `.agents/skills/lernapps-app` exists (else stop and tell the creator that the folder
      was not started with `init`), and `git branch --show-current` prints `work` (else `git switch -c work`).
- [x] Load skill `lernapps-app`. Tell the creator in two sentences what a lernapps app is and where it will live,
      and that you do the technical part (GitHub) at the end.
- [x] (skipped: Ziel und Lernende stehen im Bauauftrag lernapps/apps#1501; der Orchestrator beantwortet fachliche Fragen) Interview: ask the topics "Goal" and "Learners" of "Answers".
- [x] Load skill `lernapps-map-assignment` and do what it says: the map's competencies under "Notes", or its
      assignment. A subject without a map: skip this task and say so.
- [x] Load skill `lernapps-exercise-patterns` and read its reference for the subject. Note under "Notes" how learners
      will practise what the goal names.
- [x] Choose the archetype as skill `lernapps-app` says. Write it and its reason under "Key decisions".
- [x] Run `npx --no -- lernapps skills --archetype <name>` with the chosen archetype. It installs the archetype's
      skills and adds the archetype's tasks to this plan.
- [x] Load skill `lernapps-explainer-design`. An explainer has the look of the runtime: write "fixed by the
      archetype" under the topic "Look and feel" of "Answers".
- [x] Interview: ask every other topic of "Answers", in order. Leave out only a topic that an answer of the creator
      already covers, and note which answer. A topic nobody answered is asked once before you write an assumption
      with "(guess)".
- [x] Load skill `lernapps-content-research` and research as it says. Write under "Notes": the strand or subject, the
      competencies by chapter with their ids, the sources you opened.
- [x] Write under "Notes" which competency goes on which page and which pages form a chapter, as "Map the content" of
      skill `lernapps-explainer-design` says. Per page, name the prerequisites the app does not practise.
- [x] Write under "Notes", one line per competency: how learners get there (they derive it, they do not only read it
      off), and which misconception the feedback catches.
- [x] Write under "Notes" the scope: what is in, what is out and why, the data range (for example "all main-group
      elements", never a silent "1–20"), the languages.
- [x] **Checkpoint:** research. Show in plain words: the strand or why none, the competencies by chapter, the didactic
      approach, the scope, every "(guess)", the sources and what is unchecked, the archetype and its reason. Stop and
      wait. Changes: change them, then ask again.
      Creator: Orchestrator zum Checkpoint Recherche: E25 baut den Bauplan-Generator, Kapitel Beeinflussung mit gegebenem Regler planen und zuletzt bauen; zwei Regler-Instanzen; Niederdeutsch als Regionalsprache mit Quelle; Nullwachstum am DWDS prüfen. Weiter mit init und Plan.

### Answers

<!-- The interview: per topic the creator's answer, in their words. Keep the topics. -->

- Goal: aus Bauauftrag #1501: Leitidee, 6 Kapitel, 7 Bausteine; einordnen, umformen, Wirkung begründen, sachlich umschreiben.
- Learners: Deutsch als Muttersprache, Richtstufe 9-10, Vorwissen laut `requires` der Karte.
- Model and focus: Vorbilder deutsch-sprache-in-gebrauch, deutsch-woerter-und-sprachebenen (Orchestrator-Auftrag); Schwerpunkt Übungen.
- Hurdles: siehe Notes, Spalte Irrtum (guess, außer den im Auftrag genannten).
- Content: aus Quellen und dem Bauauftrag, von mir geschrieben; keine eigenen Materialien.
- Amount: alle 7 Bausteine in der ersten Version (Auftrag).
- Languages: nur Deutsch (Gemeinsame Regeln).
- Look and feel: ruhig wie ein Arbeitsblatt (Explainer-Runtime).
- Terms: Fachausdrücke der KMK-Bildungsstandards; „Verbalstil/Nominalstil“, „Sachebene/Beziehungsebene“, „Regler“, „Wortnetz“ (Auftrag).
- Finding the app: Sprachwandel, Dialekt, Nominalstil, Fachsprache, Sach- und Beziehungsebene, Manipulation durch Sprache, diskriminierende Sprache (guess).

## Plan

<!--
- Map the confirmed content onto the archetype. No new content questions: a gap in the content goes back to Explore.
- The creator confirms the plan in one read.
-->

### Tasks

- [x] Map the content as "Map the content" of skill `lernapps-explainer-design` says, and write the result under
      "Content method".
- [x] Choose a pattern per competency as skill `lernapps-exercise-patterns` says, and add it to "Content method".
- [x] Add to "Content method" one line per page, as "Engagement" of skill `lernapps-explainer-design` says: the
      opening task, the change of activity, the reward, the story.
- [x] Add the tasks of Code, each one a piece of work that ends in a commit. First the pattern: one complete page or
      screen, `npx --no -- lernapps plan add --at pattern "<task>"`. Then the others, one call each:
      `npx --no -- lernapps plan add --at pages "<task>"`. Each task says what it builds and what it shows.
- [x] Draw a sketch of each screen, component or interactive exercise: a static SVG or image, or the steps with what
      learners see after each. Keep the files in `.vibe/sketches/`.
- [x] Show the creator, short: goal, competencies by chapter, the Code tasks, the sketches, and the content method in
      plain words (what learners see and do, what the app cannot do). At most 2 questions.
- [x] **Checkpoint:** confirm the plan and the content method. Stop and wait for an explicit yes. Changes: change
      them, then ask again.
      Creator: Orchestrator: Ja zum Plan E26, auch zur Kopie des Reglers von E25 (cd0ee6d). Kapitel 6 ohne echte Schimpfwörter, nur ausgedachte Muster an erfundenen Gruppen. Stil umformen: jede zulässige Verbalfassung gilt, ein Test prüft alle Baupläne.

### Content method

**Seiten** (R = Wiederholungsseite; jede andere Seite: Einstiegsfrage, Erklärung mit Beispiel/Gegenbeispiel/typischem Fehler, ≥ 4 Übungen von leicht zu schwer):

| Kapitel | Seiten | Übungen |
|---|---|---|
| wandel | R `wiederholung` (Erbwort/Lehnwort/Fremdwort, Bedeutungswandel) · `ursachen` · `formen` | Wortnetz-Steckbrief `ursache`, zuordnen; alte/neue Formen; offen: Satz aus Grimm vergleichen |
| dialekt | R `wiederholung` (Standard-/Bildungssprache) · `merkmale` · `passend` | Wort/Laut/Grammatik zuordnen; Regler Dialekt–Standard (einordnen, reihe); offen: wann Dialekt passt |
| stil | R `wiederholung` (Nominalisierung) · `erkennen` · `umformen` · `fachsprache` | Stil (generiert: erkennen, Wahl, Karten ordnen); 2 Regler; offen: Absatz verständlich umschreiben |
| ebenen | R `wiederholung` (Kommunikationsmodell) · `trennen` · `stoerungen` | ZweiEbenen; Regler Sache–Beziehung; offen: Satz so sagen, dass die Beziehung nicht leidet |
| beeinflussen | R `wiederholung` (Nachricht/Kommentar, rhetorische Figuren) · `woerter` · `saetze` | Wortnetz `wertung`; Regler informieren–beeinflussen (Bauplan E25); offen: sachlich umschreiben |
| abwertung | `muster` · `vermeiden` | Muster zuordnen; Regler sachlich–abwertend; offen: Verallgemeinerung genau sagen |

**Komponenten:**
- `Regler` (+ `Zufall` nicht nötig): Kopie aus deutsch-zeitung-werbung-film-theater `cd0ee6d` (enthält E07/E19 und den Bauplan); sechs Polpaare als Daten. Prüft Stufe ±1; prüft keine Begründung.
- `Wortnetz` + `Zufall`: Kopie aus deutsch-sprache-in-gebrauch; neu im Modus `steckbrief` die Felder `ursache` und `wertung`.
- `Stil` (neu, „stil.ts“ des Auftrags): generiert Satzpaare aus Daten `stil-*.yaml` (Verb/Nomen, Genus, Genitiv, Zeitverhältnis); Modi erkennen, wahl, ordnen. Kein Block kann Sätze aus Teilen bauen. Prüft gegen den Bauplan; prüft keine freien Sätze.
- `ZweiEbenen` (neu): Äußerung, je Ebene drei Deutungen; Daten `ebenen.yaml`. `matching`/`single-choice` zeigen nicht beide Ebenen zugleich mit dem Signal.
- Offene Aufgaben: `open-task` mit Checkliste und Musterlösung; `scope` auf jeder Seite.
- Neues Kapitel: Ordner anlegen, in `app.yaml` eintragen, Daten nach `src/data/`.

**Je Seite (Einstieg · Wechsel · Ertrag):** Einstieg ist immer eine Ratefrage zu einem Beispiel; danach lesen → ausprobieren → Regel → üben → selbst schreiben; jedes Kapitel endet mit der offenen Aufgabe. Keine Rahmengeschichte (Auftrag).
<!-- An explainer: per figure, model and component its learning action in two to four sentences
(`explainer-representation-explained`); per page its prerequisites the app does not practise, and which get a recap
page, which a link. -->

## Code

<!--
- Build the app, locally on `work`, on your own. After each task: `plan done`, then one commit with the work and this
  plan. The hooks check each commit; a failing check is fixed from its message, as skill `lernapps-cli` says.
-->

### Tasks

- [x] Load skill `lernapps-cli`. Create the app as its section "Create" says:
      `npx --no -- lernapps create --archetype explainer`.
- [x] Fill the content guide `.agents/skills/app-content/SKILL.md` from "Notes" and "Content method": every heading,
      no "FILL IN" left. Commit it before any content.
- [x] Load skill `lernapps-explainer`.
- [x] Load skill `lernapps-content-questions`. Read whole, with your file tool, each reference that "Read when" of
      skill `lernapps-explainer` names for this app's content.
- [x] Decide whether the app needs `scope`, as "`scope`" in
      `.agents/skills/lernapps-explainer/references/structure.md` says. Write the choice under "Key decisions".
- [x] Musterseite stil/umformen: Komponente Stil (generate, check, reason, Test) und Datei stil-*.yaml, Seite mit Regel, Probe und offener Aufgabe; zeigt das Üben mit generierten Sätzen
<!-- tasks: pattern (1 added): the one page or screen that is the pattern for the others -->
- [x] Load skill `lernapps-learner-check` and do its learner check on the pattern page. Fix what it finds.
- [x] Do the subject check of skill `lernapps-learner-check` on the pattern page. Fix what it finds.
- [x] **Checkpoint:** the pattern page. Show the creator the page and ask whether the others may follow it. Stop
      and wait. A change: change the pattern first.
      Creator: Orchestrator (an Stelle des Creators): Ja, die anderen Seiten folgen diesem Muster. Die korrigierte Fassung bei der Gesamtprüfung von beiden Prüfern noch einmal sehen lassen.
- [x] Kapitel stil: Wiederholung, erkennen, fachsprache (Regler aus E25, zwei Instanzen)
- [x] Kapitel wandel: Wiederholung, ursachen (Wortnetz mit Feld ursache), formen
- [x] Kapitel dialekt: Wiederholung, merkmale, passend (Regler Dialekt-Standard)
- [x] Kapitel ebenen: Wiederholung, trennen (ZweiEbenen), stoerungen
- [x] Kapitel beeinflussen: Wiederholung, woerter (Feld wertung), saetze (Regler mit Bauplan, zuletzt)
- [x] Kapitel abwertung: muster, vermeiden
- [x] Vorschau, Prüfer Kind und Fach, Korrekturen, dann Fable-Prüfer und Nachprüfung
<!-- tasks: pages (7 added): the other pages or screens, after the pattern -->
- [x] Update the content guide so that it describes the app as built (`app-content-matches`).
- [x] Run `npx --no -- lernapps check` until it passes.
- [x] Look at every screen and state, at 360 px and on a desktop, as "Look at the app" of skill `lernapps-cli` says.
      Compare each with its sketch.
- [x] Do the whole-app check of skill `lernapps-learner-check`. Fix what it finds; write under "Notes" what.
- [x] Do the subject check of skill `lernapps-learner-check` on all pages. Fix what it finds; write under "Notes" what.

## Commit

<!--
- Put the app on GitHub, publish it with the creator's yes, then list it. A push to `main` publishes.
- Open the pull requests (to `main`, to the catalog) without asking: they publish nothing.
- The creator asked to stop before publishing (a trial): stop here and say so.
-->

### Tasks

- [x] Load skill `lernapps-explainer-self-assessment`. Add the self-assessment as it says, or write under "Key
      decisions" why the app has none. Commit.
- [x] Load skill `lernapps-github`. Set up the repository and Pages as it says.
- [x] Push `work`, open the preview pull request and see its checks to green, as skill `lernapps-github` says.
- [x] **Checkpoint:** publish. Show what the app does and the preview link from the comment "Vorschau der App". Ask
      whether it may go online. Stop and wait for the yes.
      Creator: guck Dir die PRs an und merge, wenn es für Dich schlüssig ist (vom Orchestrator weitergegeben)
- [x] Kapitel Wandel nach der Kritik des Creators neu bauen (Probe für alle Apps), mit Fable-Prüfung
- [x] (skipped: übernimmt der Orchestrator (PR #1 gemergt, Deploy erfolgreich)) Load skill `lernapps-commit`. Publish as skill `lernapps-github` says, and confirm at the address it names that
      the app shows.
- [x] (skipped: übernimmt der Orchestrator) Load skill `lernapps-listing`. Write the entry under "Entry draft" as it says, with the creator's answer to
      "Finding the app".
- [x] Fill the retrospective.
- [x] (skipped: Push auf main nicht erlaubt; der Plan geht als kleiner PR) Commit this plan on `main` and push it: the listing check and the review read it there.
- [ ] **Checkpoint:** list. Open the listing pull request as skill `lernapps-listing` says, without asking first: the
      pull request is the review. See it to "bestanden", then show the creator the pull request and its result.
- [ ] If the plan changed since its last push, commit it on `main` and push again.

### Entry draft

<!-- YAML valid against the entry schema the listing skill names. Only known values, never invented. -->

```yaml
```

## Retrospective

### Phases reached

Explore, Plan, Code, Commit. Vorschau-PR gemergt und veröffentlicht; Katalogeintrag übernimmt der Orchestrator.
Checkpoints Recherche, Plan und Musterseite durch den Orchestrator bestätigt; Veröffentlichen durch die weitergegebene
Entscheidung des Creators.

### Creator turns after the plan

Keine Nachricht direkt in dieser Session. Über den Orchestrator: Kritik an „Wandel“ (Aufbau unklar, lose Kästen), danach
„viel besser“, aber offene Aufgaben zu vage, und die Entscheidung zum Merge. Daraus folgten die Umbauten aller Kapitel
nach Nachtrag 7 (Wozu und roter Faden je Seite; offene Aufgaben mit Lage, Material und inhaltlichen Prüfpunkten) und
danach neutrale Zuordnungsetiketten.

### Where I had to guess

- Hürden der Lernenden (außer den im Auftrag genannten) und Suchwörter der App.
- Reihen statt Einordnen bei fünf Reglern, weil Einordnen mit ±1 ohne Nachdenken lösbar war.
- Selbsteinschätzung mit 25 Aufgaben (Skill nennt etwa 15 bis 20), damit jede Seite mindestens zwei hat.
- Watzlawick-Zuschreibung und zwei niederdeutsche Beispielsätze nicht an einer Quelle geprüft.
- Die letzten Korrekturen nach der Prüfung und an den Zuordnungen hat kein Prüfer gesehen.
