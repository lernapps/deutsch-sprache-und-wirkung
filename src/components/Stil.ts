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
  /** Richtung oder Herkunft („in die Antarktis“): Der Ort darf nicht verschoben werden. */
  ortFest?: boolean;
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
  /** `ordnen`: eine richtige Folge der Karten. */
  folge: number[];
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

export type Achse = "kasus" | "zeit" | "rolle" | "grund";

/**
 * Ein Zielsatz mit den genannten Fehlern: falscher Fall, verschobene Zeit (`andere`), vertauschte Rollen oder ein
 * Grund statt der Zeit („wegen“, „weil“): grammatisch richtig, aber ein anderer Sinn.
 */
export function mitFehlern(p: Plan, z: Zeit, ziel: Stilname, fehler: Achse[], andere: Zeit): string {
  const zeit = fehler.includes("zeit") ? andere : z;
  const kasus = fehler.includes("kasus");
  const rolle = fehler.includes("rolle");
  const grund = fehler.includes("grund");
  const g = genus(p);
  if (ziel === "nominal") {
    const vorn = [
      grund ? "Wegen" : PRAEP[zeit],
      grund ? p.nomenGen : nomenForm(p, zeit),
      kasus ? p.subjektAkk : p.subjektGen,
      p.ort,
    ];
    const hinten = rolle
      ? ["erfolgte die", p.nomenB, p.agentGen, "durch", p.subjektAkk]
      : ["erfolgte", POSS[g], p.nomenB, "durch", p.agentAkk];
    return `${teil([...vorn, ...hinten])}.`;
  }
  const t = verbalTeile(p, zeit);
  const hinten = rolle ? [p.praetBSg, PRON_NOM[g], p.agentAkk] : [t.verb, kasus ? PRON_DAT[g] : t.pron, t.agent];
  return `${teil([grund ? "Weil" : t.konj, t.subjekt, t.ort, t.ende, ...hinten])}.`;
}

/**
 * Die Fehlerpaare je Ziel. Immer zwei Achsen, alle vier Kombinationen: So lässt sich die richtige Antwort nicht durch
 * Vergleichen der Angebote (Mehrheit) finden. Im Verbalstil vertragen sich Kasus- und Rollenfehler nicht.
 */
export const ACHSEN: Record<Stilname, [Achse, Achse][]> = {
  nominal: [
    ["kasus", "zeit"],
    ["zeit", "rolle"],
    ["kasus", "rolle"],
    ["kasus", "grund"],
    ["grund", "rolle"],
  ],
  verbal: [
    ["kasus", "zeit"],
    ["zeit", "rolle"],
    ["kasus", "grund"],
    ["grund", "rolle"],
  ],
};

/** Vier Angebote: richtig, je ein Fehler, beide Fehler. */
export function angeboteFuer(p: Plan, z: Zeit, ziel: Stilname, [a, b]: [Achse, Achse], andere: Zeit) {
  return [[], [a], [b], [a, b]].map((f) => ({
    fehler: f as Achse[],
    satz: mitFehlern(p, z, ziel, f as Achse[], andere),
  }));
}

/** Die Karten eines Zielsatzes in der Standardfolge und alle zulässigen Folgen. Ohne Komma, Anfang klein. */
export function kartenFuer(p: Plan, z: Zeit, ziel: Stilname): { karten: string[]; folgen: string[][] } {
  if (ziel === "nominal") {
    const vorn = [PRAEP[z].toLowerCase(), nomenForm(p, z), p.subjektGen, p.ort, "erfolgte"].filter(Boolean);
    const b = `${POSS[genus(p)]} ${p.nomenB}`;
    const d = `durch ${p.agentAkk}`;
    // Ein Ort, der nur die Lage nennt, darf auch hinter „erfolgte“ und zwischen oder hinter den Angaben stehen.
    const feste = [
      [...vorn, b, d],
      [...vorn, d, b],
    ];
    const frei =
      p.ort && !p.ortFest
        ? feste.flatMap((f) => {
            const rest = f.filter((k) => k !== p.ort);
            const ab = rest.indexOf("erfolgte") + 1;
            return Array.from({ length: rest.length - ab + 1 }, (_, i) => [
              ...rest.slice(0, ab + i),
              p.ort,
              ...rest.slice(ab + i),
            ]);
          })
        : [];
    return { karten: [...vorn, b, d], folgen: [...feste, ...frei] };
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
  const folgen = vorn.flatMap((v) => hinten.map((h) => [t.konj.toLowerCase(), ...v, verbEnde(p, z), t.verb, ...h]));
  // Der Ort darf auch im Hauptsatz stehen: „…, prüfte es der Techniker in Hamburg.“
  const imHauptsatz =
    t.ort && !p.ortFest
      ? [
          [t.pron, t.agent, t.ort],
          [t.agent, t.pron, t.ort],
          [t.pron, t.ort, t.agent],
        ].map((h) => [t.konj.toLowerCase(), t.subjekt, verbEnde(p, z), t.verb, ...h])
      : [];
  return { karten: folgen[0] as string[], folgen: [...folgen, ...imHauptsatz] };
}

/** Zwei Karten mit falscher Form (Fall und Zeit): Das Kind muss die richtige auswählen, nicht nur sortieren. */
export function fallen(p: Plan, ziel: Stilname, andere: Zeit): string[] {
  return ziel === "nominal"
    ? [p.subjektAkk, PRAEP[andere].toLowerCase()]
    : [PRON_DAT[genus(p)], KONJ[andere].toLowerCase()];
}

/** Der Satz zu gelegten Karten: erster Buchstabe groß, im Verbalstil Komma nach dem Verb des Nebensatzes. */
export function alsSatz(karten: string[], p: Plan, z: Zeit, ziel: Stilname): string {
  const teile = karten.map((k) => (ziel === "verbal" && k === verbEnde(p, z) ? `${k},` : k));
  const t = teile.join(" ");
  return `${t.charAt(0).toUpperCase()}${t.slice(1)}.`;
}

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
    folge: [] as number[],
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
    const andere = z.wahl(ZEITEN.filter((x) => x !== zeit));
    const alle = [...karten, ...fallen(plan, ziel, andere)];
    const gemischt = z.mische(alle);
    return {
      ...basis,
      ausgang,
      karten: gemischt,
      folge: (folgen[0] as string[]).map((k) => gemischt.indexOf(k)),
      saetze: folgen.map((f) => alsSatz(f, plan, zeit, ziel)),
    };
  }
  const andere = z.wahl(ZEITEN.filter((x) => x !== zeit));
  const angebote = z.mische(angeboteFuer(plan, zeit, ziel, z.wahl(ACHSEN[ziel]), andere));
  return {
    ...basis,
    ausgang,
    optionen: angebote.map((a) => a.satz),
    fehler: angebote.map((a) => a.fehler.join(" ")),
    richtig: angebote.findIndex((a) => !a.fehler.length),
  };
}

export function gesteckt(task: Task, werte: number[]): string {
  return alsSatz(
    werte.map((i) => task.karten[i] ?? ""),
    task.plan,
    task.zeit,
    task.ziel,
  );
}

export function check(task: Task, answer: Answer): boolean {
  if (task.modus !== "ordnen") return answer.werte[0] === task.richtig;
  return task.saetze.includes(gesteckt(task, answer.werte));
}

export function solution(task: Task): Answer {
  return { werte: task.modus === "ordnen" ? [...task.folge] : [task.richtig] };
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
  nomenb: t.plan.nomenB,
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
    return fehler
      ?.split(" ")
      .map((f) => meldung(props, `${f}-${task.ziel}`, w))
      .join(" ");
  }
  const folge = answer.werte.map((i) => task.karten[i] ?? "");
  const richtig = task.folge.map((i) => task.karten[i] ?? "");
  if (folge.length < richtig.length) return meldung(props, "kurz", w);
  const falle = folge.find((k) => !richtig.includes(k));
  if (falle) {
    const zeit = ZEITEN.some((z) => falle === PRAEP[z].toLowerCase() || falle === KONJ[z].toLowerCase());
    return meldung(props, `${zeit ? "zeit" : "kasus"}-${task.ziel}`, w);
  }
  if (folge[0] !== richtig[0]) return meldung(props, `anfang-${task.ziel}`, w);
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
  task: "Verbalstil und Nominalstil: Je nach Aufgabe wählt das Kind den Satz im gesuchten Stil, wählt die richtige Umformung eines Satzes aus vier Angeboten oder setzt die Umformung aus Karten zusammen (zwei Karten haben eine falsche Form und bleiben liegen), dann drückt es „Prüfen“.",
  answer: "Ein gewählter Satz oder die Karten in der Reihenfolge des Satzes.",
  correct:
    "Im Nominalstil tragen Nomen die Handlung (nach der Landung des Flugzeugs erfolgte seine Prüfung durch den Techniker), im Verbalstil Verben (nachdem das Flugzeug gelandet war, prüfte es der Techniker). Bei Verben ohne Akkusativobjekt steht die handelnde Person oder Sache beim Nomen im Genitiv. Trifft die Handlung jemanden, steht dieser im Genitiv oder als „sein/ihr“ und die handelnde Person nach „durch“. Die Zeit bleibt beim Umformen gleich.",
  mistakes: [
    "Beim Umformen den Genitiv vergessen oder den falschen Fall gewählt.",
    "Die Zeit verschoben (nach statt während).",
    "Die Rollen vertauscht: Wer etwas tut und wem es geschieht.",
  ],
};
