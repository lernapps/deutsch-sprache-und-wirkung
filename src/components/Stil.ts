// Verbalstil und Nominalstil (lernapps/apps#1501, „stil.ts“; eigene Komponente dieser App, kein gemeinsames Konzept).
// Reine Logik: Aus den Bauplänen in src/data/stil-plaene.yaml baut `generate` beide Fassungen eines Satzes und die
// falschen Angebote. Die Lösung steht vorher fest, der Generator rät nie. Kindertexte kommen aus `texte`.
//
// Modi: `erkennen` (welcher von vier Sätzen steht im gesuchten Stil), `wahl` (vier Umformungen, eine stimmt),
// `ordnen` (Karten zum Satz im Zielstil; jede zulässige Wortstellung gilt).
import { text, zufall, type Zufall } from "./Zufall.ts";

export type Stilname = "verbal" | "nominal";
export type Zeit = "nach" | "vor" | "waehrend";
export type Genus = "m" | "f" | "n";

export interface Plan {
  /** @verbatim */
  id: string;
  absurd?: boolean;
  /** Zeitverhältnisse, die Sinn ergeben, durch Leerzeichen getrennt. @verbatim */
  zeiten: string;
  /** Genus des Subjekts. @verbatim */
  genus: string;
  subjekt: string;
  subjektGen: string;
  subjektAkk: string;
  ort: string;
  /** Präteritum im Nebensatz (trennbar zusammen). */
  praet: string;
  /** Plusquamperfekt im Nebensatz, zum Beispiel „gelandet war“. */
  pqp: string;
  nomen: string;
  nomenDat: string;
  nomenGen: string;
  agent: string;
  agentGen: string;
  agentAkk: string;
  verbB: string;
  praetB: string;
  praetBSg: string;
  nomenB: string;
}

export interface Meldung {
  id: string;
  text: string;
}

export interface StilProps {
  /** @verbatim */
  modus: string;
  plaene: Plan[];
  texte: Meldung[];
  /** `wahl` und `ordnen`: Zielstil; ohne Angabe wechselt er. @verbatim */
  richtung?: string;
}

export interface Task {
  modus: string;
  /** Der gesuchte Stil: bei `erkennen` der eine Satz, sonst das Ziel der Umformung. */
  ziel: Stilname;
  plan: Plan;
  zeit: Zeit;
  /** Der Ausgangssatz (nicht bei `erkennen`). */
  ausgang: string;
  /** `erkennen` und `wahl`: die Angebote. */
  optionen: string[];
  /** Bei `wahl`: je Angebot der Fehlertyp ("" für das richtige). */
  fehler: string[];
  richtig: number;
  /** `ordnen`: die Karten in gemischter Reihenfolge. */
  karten: string[];
  /** `ordnen`: alle richtigen Folgen, als Sätze. */
  saetze: string[];
}

/** `wahl`/`erkennen`: `[Index]`. `ordnen`: die Kartenindizes in der gewählten Folge. */
export interface Answer {
  werte: number[];
}

const KONJ: Record<Zeit, string> = { nach: "Nachdem", vor: "Bevor", waehrend: "Während" };
const PRAEP: Record<Zeit, string> = { nach: "Nach", vor: "Vor", waehrend: "Während" };
const PRON_AKK = { m: "ihn", f: "sie", n: "es" } as const;
const PRON_DAT = { m: "ihm", f: "ihr", n: "ihm" } as const;
const PRON_NOM = { m: "er", f: "sie", n: "es" } as const;
const POSS = { m: "seine", f: "ihre", n: "seine" } as const;
const ZEITEN: Zeit[] = ["nach", "vor", "waehrend"];

const genus = (p: Plan) => p.genus as Genus;
export const zeitenVon = (p: Plan) => p.zeiten.split(" ") as Zeit[];
const teil = (xs: (string | undefined)[]) => xs.filter(Boolean).join(" ");
const nomenForm = (p: Plan, z: Zeit) => (z === "waehrend" ? p.nomenGen : p.nomenDat);
const verbEnde = (p: Plan, z: Zeit) => (z === "nach" ? p.pqp : p.praet);

/** Die Teile des Nebensatzes und des Hauptsatzes im Verbalstil. */
function verbalTeile(p: Plan, z: Zeit) {
  return {
    konj: KONJ[z],
    subjekt: p.subjekt,
    ort: p.ort,
    ende: `${verbEnde(p, z)},`,
    verb: p.praetB,
    pron: PRON_AKK[genus(p)],
    agent: p.agent,
  };
}

export function verbal(p: Plan, z: Zeit): string {
  const t = verbalTeile(p, z);
  return `${teil([t.konj, t.subjekt, t.ort, t.ende, t.verb, t.pron, t.agent])}.`;
}

export function nominal(p: Plan, z: Zeit): string {
  return `${teil([PRAEP[z], nomenForm(p, z), p.subjektGen, p.ort, "erfolgte", POSS[genus(p)], p.nomenB, "durch", p.agentAkk])}.`;
}

export const satz = (p: Plan, z: Zeit, s: Stilname) => (s === "verbal" ? verbal(p, z) : nominal(p, z));

/** Die falschen Angebote zum Zielsatz: falscher Fall, verschobene Zeit, vertauschte Rollen. */
export function falsche(p: Plan, z: Zeit, ziel: Stilname, andere: Zeit): { fehler: string; satz: string }[] {
  const g = genus(p);
  if (ziel === "nominal") {
    return [
      { fehler: "kasus", satz: nominal({ ...p, subjektGen: p.subjektAkk }, z) },
      { fehler: "zeit", satz: nominal(p, andere) },
      {
        fehler: "rolle",
        satz: `${teil([PRAEP[z], nomenForm(p, z), p.subjektGen, p.ort, "erfolgte die", p.nomenB, p.agentGen, "durch", p.subjektAkk])}.`,
      },
    ];
  }
  const t = verbalTeile(p, z);
  return [
    { fehler: "kasus", satz: `${teil([t.konj, t.subjekt, t.ort, t.ende, t.verb, PRON_DAT[g], t.agent])}.` },
    { fehler: "zeit", satz: verbal(p, andere) },
    { fehler: "rolle", satz: `${teil([t.konj, t.subjekt, t.ort, t.ende, p.praetBSg, PRON_NOM[g], p.agentAkk])}.` },
  ];
}

/** Die Karten eines Zielsatzes in der Standardfolge und alle zulässigen Folgen. */
export function kartenFuer(p: Plan, z: Zeit, ziel: Stilname): { karten: string[]; folgen: string[][] } {
  if (ziel === "nominal") {
    const vorn = [PRAEP[z], nomenForm(p, z), p.subjektGen, p.ort, "erfolgte"].filter(Boolean);
    const b = `${POSS[genus(p)]} ${p.nomenB}`;
    const d = `durch ${p.agentAkk}`;
    return {
      karten: [...vorn, b, d],
      folgen: [
        [...vorn, b, d],
        [...vorn, d, b],
      ],
    };
  }
  const t = verbalTeile(p, z);
  const vorn = t.ort
    ? [
        [t.subjekt, t.ort],
        [t.ort, t.subjekt],
      ]
    : [[t.subjekt]];
  const hinten = [
    [t.pron, t.agent],
    [t.agent, t.pron],
  ];
  const folgen = vorn.flatMap((v) => hinten.map((h) => [t.konj, ...v, t.ende, t.verb, ...h]));
  return { karten: folgen[0] as string[], folgen };
}

const alsSatz = (k: string[]) => `${k.join(" ")}.`;

function zielVon(props: StilProps, z: Zufall): Stilname {
  return (props.richtung as Stilname | undefined) || z.wahl(["verbal", "nominal"] as const);
}

export function generate(seed: number, props: StilProps): Task {
  const z = zufall(seed);
  const ziel = zielVon(props, z);
  const plan = z.wahl(props.plaene);
  const zeit = z.wahl(zeitenVon(plan));
  const basis = {
    modus: props.modus,
    ziel,
    plan,
    zeit,
    optionen: [] as string[],
    fehler: [] as string[],
    richtig: 0,
    karten: [] as string[],
    saetze: [] as string[],
  };
  if (props.modus === "erkennen") {
    const sonst: Stilname = ziel === "verbal" ? "nominal" : "verbal";
    const fremde = z.mische(props.plaene.filter((p) => p.id !== plan.id && !p.absurd)).slice(0, 3);
    const angebote = z.mische([
      { s: satz(plan, zeit, ziel), ok: true },
      ...fremde.map((p) => ({ s: satz(p, z.wahl(zeitenVon(p)), sonst), ok: false })),
    ]);
    return { ...basis, ausgang: "", optionen: angebote.map((a) => a.s), richtig: angebote.findIndex((a) => a.ok) };
  }
  const ausgang = satz(plan, zeit, ziel === "verbal" ? "nominal" : "verbal");
  if (props.modus === "ordnen") {
    const { karten, folgen } = kartenFuer(plan, zeit, ziel);
    let gemischt = z.mische(karten);
    while (folgen.some((f) => alsSatz(f) === alsSatz(gemischt))) gemischt = z.mische(karten);
    return { ...basis, ausgang, karten: gemischt, saetze: folgen.map(alsSatz) };
  }
  const andere = z.wahl(ZEITEN.filter((x) => x !== zeit));
  const angebote = z.mische([{ fehler: "", satz: satz(plan, zeit, ziel) }, ...falsche(plan, zeit, ziel, andere)]);
  return {
    ...basis,
    ausgang,
    optionen: angebote.map((a) => a.satz),
    fehler: angebote.map((a) => a.fehler),
    richtig: angebote.findIndex((a) => !a.fehler),
  };
}

export function gesteckt(task: Task, werte: number[]): string {
  return alsSatz(werte.map((i) => task.karten[i] ?? ""));
}

export function check(task: Task, answer: Answer): boolean {
  if (task.modus !== "ordnen") return answer.werte[0] === task.richtig;
  return answer.werte.length === task.karten.length && task.saetze.includes(gesteckt(task, answer.werte));
}

export function solution(task: Task): Answer {
  if (task.modus !== "ordnen") return { werte: [task.richtig] };
  const rest = task.karten.map((k, i) => ({ k, i }));
  const teile = (task.saetze[0] as string).slice(0, -1);
  const werte: number[] = [];
  let offen = teile;
  while (offen) {
    const t = rest.find((r) => offen === r.k || offen.startsWith(`${r.k} `));
    if (!t) break;
    werte.push(t.i);
    rest.splice(rest.indexOf(t), 1);
    offen = offen.slice(t.k.length + 1);
  }
  return { werte };
}

export function wrong(task: Task): Answer {
  if (task.modus !== "ordnen") return { werte: [(task.richtig + 1) % task.optionen.length] };
  return { werte: task.karten.map((_, i) => i) };
}

export function meldung(props: Pick<StilProps, "texte">, id: string, werte: Record<string, string> = {}): string {
  return text(props.texte, `stil.${id}`, werte);
}

const werteVon = (t: Task) => ({
  praet: t.plan.praet,
  nomen: t.plan.nomen,
  verb: t.plan.verbB,
  nomenB: t.plan.nomenB,
  agent: t.plan.agent,
  subjekt: t.plan.subjekt,
  konj: KONJ[t.zeit],
  praep: PRAEP[t.zeit],
});

export function reason(task: Task, answer: Answer, props: StilProps, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const w = werteVon(task);
  if (task.modus === "erkennen") return meldung(props, `erkennen-${task.ziel}`, w);
  if (task.modus === "wahl") {
    const fehler = task.fehler[answer.werte[0] ?? -1];
    return fehler ? meldung(props, `${fehler}-${task.ziel}`, w) : undefined;
  }
  const folge = answer.werte.map((i) => task.karten[i] ?? "");
  const erste = task.saetze[0] as string;
  if (!erste.startsWith(`${folge[0]} `)) return meldung(props, `anfang-${task.ziel}`, w);
  return meldung(props, `folge-${task.ziel}`, w);
}

export function unanswered(props: StilProps, _lang?: string): string {
  return meldung(props, props.modus === "ordnen" ? "fehlt-ordnen" : "fehlt-wahl");
}

export function frage(task: Task, props: StilProps): string {
  const werte = { ausgang: task.ausgang };
  if (task.modus === "erkennen") return meldung(props, `frage-erkennen-${task.ziel}`);
  return meldung(props, `frage-${task.modus}-${task.ziel}`, werte);
}

export function describe(task: Task, props: StilProps, _lang: string): { task: string; solution: string } {
  const liste =
    task.modus === "ordnen"
      ? task.karten.map((k) => `[${k}]`).join(" ")
      : task.optionen.map((o, i) => `${i + 1}. ${o}`).join("\n");
  const loesung = task.modus === "ordnen" ? (task.saetze[0] as string) : (task.optionen[task.richtig] as string);
  return { task: `${frage(task, props)}\n\n${liste}`, solution: loesung };
}

export const about = {
  task: "Verbalstil und Nominalstil: Je nach Aufgabe wählt das Kind den Satz im gesuchten Stil, wählt die richtige Umformung eines Satzes aus vier Angeboten oder setzt die Umformung aus Karten zusammen, dann drückt es „Prüfen“.",
  answer: "Ein gewählter Satz oder die Karten in der Reihenfolge des Satzes.",
  correct:
    "Im Nominalstil tragen Nomen die Handlung (nach der Landung des Flugzeugs erfolgte seine Prüfung), im Verbalstil Verben (nachdem das Flugzeug gelandet war, prüfte es der Techniker). Wer handelt, steht beim Nomen im Genitiv. Die Zeit (nach, vor, während) bleibt beim Umformen gleich.",
  mistakes: [
    "Beim Umformen den Genitiv vergessen oder den falschen Fall gewählt.",
    "Die Zeit verschoben (nach statt während).",
    "Die Rollen vertauscht: Wer etwas tut und wem es geschieht.",
  ],
};
