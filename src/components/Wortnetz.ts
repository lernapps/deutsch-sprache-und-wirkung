// K-14 Wortnetz. Zuerst gebaut in lernapps/deutsch-verwandte-woerter-grossschreibung (src/components/Wortnetz.ts),
// nach docs/konzepte/K-14-wortnetz.md im Branch konzepte/deutsch von lernapps/app-templates. Kopien nennen diese
// Herkunft.
//
// Kopie aus lernapps/deutsch-verwandte-woerter-grossschreibung, Branch work, Commit aa87412. Ergänzt in E07
// (deutsch-woerter-und-sprachebenen): Modi `bedeutung` und `einsetzen`, Auftragstext je
// Verbindung (`netz.auftrag.verbinden.<id>`), Auswahl der Netze nach den gewählten Verbindungen.
//
// Stand der Kopie: deutsch-woerter-und-sprachebenen, work 9c01a9a, mit den Korrekturen aus
// deutsch-verwandte-woerter-grossschreibung, work 8f0ba70. Ergänzt in deutsch-sprache-in-gebrauch (lernapps/apps#1494):
// Modus `steckbrief` mit den Feldern `herkunft` und `wandel` (Eintrag: `steckbrief` am Netz, Kandidaten leer).
//
// Kopie aus lernapps/deutsch-sprache-in-gebrauch (main, Commit 8d83701). Ergänzt in deutsch-sprache-und-wirkung
// (lernapps/apps#1501): die Steckbrief-Felder `ursache` (warum sich die Sprache wandelt) und `wertung`.
//
// Offen für weitere Nutzer, ohne den Kern umzubauen:
// - Arten der Verbindung sind Daten (prop `arten`): E07 ergänzt „synonym“, „wortfeld“ … als Datensätze.
// - Netze sind Daten (prop `netze`): Kernwort und Nachbarn mit ihren Verbindungen; ohne Verbindung heißt „keine“.
// - Modi stehen in der Tabelle MODI: E07 ergänzt `bedeutung` und `einsetzen` als neue Einträge.
import { text, zufall, type Zufall } from "./Zufall.ts";

export type Muster = "durchgezogen" | "gestrichelt" | "gepunktet" | "doppelt" | "durchgestrichen";
export interface Art {
  id: string;
  name: string;
  muster: Muster;
  /** Die Meldung, wenn ein Kind diese Verbindung wählt und sie nicht stimmt: {wort}, {kern}, {stamm}. */
  probe: string;
}
export interface Knoten {
  wort: string;
  art: string;
  artikel?: string;
  /** Bausteine: vor + stamm + nach ergibt das Wort (Groß- und Kleinschreibung zählt nicht). */
  vor?: string;
  stamm?: string;
  nach?: string;
}
export interface Nachbar extends Knoten {
  /** Die ids der Verbindungen zum Kernwort; leer: keine. */
  verbindungen: string[];
  /** Was das Wort bedeutet; erklärt in der Lösung, warum es nicht dazugehört. */
  hinweis?: string;
}
export interface Steckbrief {
  /** Ein Satz zum Wort. */
  satz?: string;
  herkunft?: {
    art: "erbwort" | "lehnwort" | "fremdwort";
    /** id einer Sprache aus `sprachen`; "keine" für Erbwörter. */
    sprache: string;
    /** Was man über die Herkunft weiß, ohne die Gruppe zu nennen. */
    spur: string;
    /** Das Merkmal am Wort, das bei einer falschen Antwort hilft. */
    merkmal: string;
  };
  wandel?: {
    spur: string;
    frueher: string;
    /** Zwei frühere Bedeutungen, die falsch sind, aber zu diesem Wort passen könnten. */
    falsch: string[];
    heute: string;
    art: "erweiterung" | "verengung" | "verbesserung" | "verschlechterung" | "uebertragung";
    /** Weitere vertretbare Arten, die ebenfalls zählen. */
    auch?: string[];
  };
  ursache?: Merkmalfeld<"kontakt" | "neu" | "oekonomie" | "digital" | "norm">;
  wertung?: Merkmalfeld<"aufwertend" | "neutral" | "abwertend">;
}
/** Ein Feld mit einer Wahl: die richtige Art, die Spur im Text und das Merkmal für die Meldung. */
export interface Merkmalfeld<A extends string> {
  art: A;
  spur: string;
  merkmal: string;
  /** Weitere vertretbare Arten, die ebenfalls zählen. */
  auch?: A[];
}
export interface Netz {
  id: string;
  kern: Knoten;
  nachbarn: Nachbar[];
  steckbrief?: Steckbrief;
  /** Die Vorsilben und Nachsilben, die der Modus `bauen` anbietet ("-" = keine). Alle echten Wörter daraus stehen
   *  unter nachbarn. */
  bauteile?: { vor: string[]; nach: string[] };
  /** Modus `bedeutung`: die Bedeutungen des Kernworts; die verbindungen der Nachbarn nennen ihre ids. */
  bedeutungen?: { id: string; name: string }[];
  /** Modus `einsetzen`: Sätze mit der Lücke ___. */
  saetze?: Satz[];
}

export interface Satz {
  satz: string;
  passt: string[];
  falsch: { wort: string; grund: string }[];
}

export interface Props {
  /** verbinden, bauen, bedeutung, einsetzen oder steckbrief. */
  modus: string;
  /** Die Verbindungen, die in diesem Kapitel zur Wahl stehen (ids aus `arten`, „keine“ dazu). */
  verbindungen?: string[] | undefined;
  /** Modus `steckbrief`: herkunft oder wandel. */
  feld?: string | undefined;
  /** Modus `steckbrief`, herkunft: ohne Spur, nur Lehn- oder Fremdwort am Wort selbst. */
  ohneSpur?: boolean | undefined;
  /** Nur diese Netze (ids); ohne: alle, die zum Modus passen. */
  auswahl?: string[] | undefined;
  /** Nur diese Wortart beim Bauen (nomen, adjektiv, verb); ohne: wechselt. */
  wortart?: string | undefined;
  arten?: Art[] | undefined;
  netze: Netz[];
  texte: { id: string; text: string }[];
}

export interface Task {
  modus: string;
  auftrag: string;
  netz: string;
  kern: Knoten;
  /** verbinden: die Kandidaten in gezeigter Reihenfolge. */
  kandidaten: Nachbar[];
  /** verbinden: die wählbaren Verbindungen. */
  wahl: Art[];
  /** bauen: die angebotenen Vorsilben und Nachsilben, die verlangte Wortart und die echten Wörter. */
  vor: string[];
  nach: string[];
  wortart: string;
  treffer: Nachbar[];
  /** einsetzen: der Satz und die Wörter in gezeigter Reihenfolge. */
  satz?: Satz | undefined;
  optionen?: string[] | undefined;
  /** steckbrief: die Felder mit ihren Wahlen und die richtigen Werte, Spur und Merkmal. */
  felder?: Feld[] | undefined;
  richtig?: string[] | undefined;
  spur?: string | undefined;
  beispiel?: string | undefined;
  merkmal?: string | undefined;
  heute?: string | undefined;
  auch?: string[] | undefined;
}
export interface Feld {
  id: string;
  name: string;
  optionen: { id: string; name: string }[];
}
/** verbinden: je Kandidat eine Verbindung ("" = noch keine); bauen: [Vorsilbe, Nachsilbe], "-" = keine. */
export type Answer = string[];

export const KEINE = "keine";
const ohne = "-";

/** Das gesteckte Wort, wie man es schreibt: Nomen groß. */
export function gesteckt(vor: string, stamm: string, nach: string, wortart: string): string {
  const w = `${vor}${stamm}${nach}`.toLowerCase();
  return wortart === "nomen" ? w.charAt(0).toUpperCase() + w.slice(1) : w;
}

/** Die Teile eines Wortes zum Hervorheben; ohne Stamm ein Teil. */
export function teile(k: Knoten): { text: string; rolle: "stamm" | "affix" | "" }[] {
  if (!k.stamm) return [{ text: k.wort, rolle: "" }];
  const a = k.vor?.length ?? 0;
  const b = a + k.stamm.length;
  return [
    { text: k.wort.slice(0, a), rolle: "affix" as const },
    { text: k.wort.slice(a, b), rolle: "stamm" as const },
    { text: k.wort.slice(b), rolle: "affix" as const },
  ].filter((t) => t.text !== "");
}

/** Das Kernwort bei Nomen mit Artikel. */
export const nenn = (k: Knoten): string => (k.artikel ? `${k.artikel} ${k.wort}` : k.wort);

function netzeFuer(p: Props, passt: (n: Netz) => boolean): Netz[] {
  const liste = p.netze.filter((n) => (!p.auswahl || p.auswahl.includes(n.id)) && passt(n));
  if (liste.length === 0) throw new Error(`Wortnetz: kein Netz für den Modus ${p.modus}`);
  return liste;
}

interface Modus {
  generate(z: Zufall, p: Props, seed: number): Task;
  check(task: Task, answer: Answer): boolean;
  solution(task: Task): Answer;
  wrong(task: Task): Answer;
  reason(task: Task, answer: Answer, p: Props): string | undefined;
  describe(task: Task, p: Props): { task: string; solution: string };
}

const leer = (z: Partial<Task> & Pick<Task, "modus" | "auftrag" | "netz" | "kern">): Task => ({
  kandidaten: [],
  wahl: [],
  vor: [],
  nach: [],
  wortart: "",
  treffer: [],
  ...z,
});

const passend = (n: Nachbar, wahl: Art[]): string[] => {
  const ids = n.verbindungen.filter((v) => wahl.some((a) => a.id === v));
  return ids.length ? ids : [KEINE];
};

const verbinden: Modus = {
  generate(z, p, seed) {
    // zum Verbinden braucht ein Netz genug Verwandte und genug Fremde, sonst verriete die Menge die Lösung
    const netze = netzeFuer(p, (n) => {
      if (!n.nachbarn.some((x) => x.verbindungen.some((v) => (p.verbindungen ?? []).includes(v)))) return false;
      const fremde = n.nachbarn.filter((x) => x.verbindungen.length === 0).length;
      return fremde >= 4 && n.nachbarn.length - fremde >= 5;
    });
    const netz = netze[(seed - 1) % netze.length] as Netz;
    const verbindungen = p.verbindungen ?? [];
    const arten_ = p.arten ?? [];
    const wahl = verbindungen.map((id) => arten_.find((a) => a.id === id)).filter((a): a is Art => !!a);
    if (!wahl.some((a) => a.id === KEINE)) wahl.push(arten_.find((a) => a.id === KEINE) as Art);
    const mit = z.mische(netz.nachbarn.filter((n) => passend(n, wahl)[0] !== KEINE));
    const alleFremden = z.mische(netz.nachbarn.filter((n) => passend(n, wahl)[0] === KEINE));
    // Wörter, die die Buchstaben des Stamms enthalten, kommen zuerst: sonst reicht es, die Buchstaben zu vergleichen
    const stamm = (netz.kern.stamm ?? "").toLowerCase();
    const mitStamm = (n: Nachbar) => n.wort.toLowerCase().includes(stamm);
    const fremd = [...alleFremden.filter(mitStamm), ...alleFremden.filter((n) => !mitStamm(n))];
    // immer sechs Kandidaten; etwa halb und halb: zwei bis vier fremde
    const f = 2 + z.ganz(3);
    const kandidaten = z.mische([...fremd.slice(0, f), ...mit.slice(0, 6 - f)]);
    return leer({
      modus: "verbinden",
      auftrag: text(
        p.texte,
        p.texte.some((t) => t.id === `netz.auftrag.verbinden.${verbindungen[0]}`)
          ? `netz.auftrag.verbinden.${verbindungen[0]}`
          : "netz.auftrag.verbinden",
        { kern: netz.kern.wort },
      ),
      netz: netz.id,
      kern: netz.kern,
      kandidaten,
      wahl,
    });
  },
  check(task, answer) {
    return (
      answer.length === task.kandidaten.length &&
      task.kandidaten.every((k, i) => passend(k, task.wahl).includes(answer[i] ?? ""))
    );
  },
  solution: (task) => task.kandidaten.map((k) => passend(k, task.wahl)[0] as string),
  wrong(task) {
    const falsch = verbinden.solution(task);
    falsch[0] = task.wahl.find((a) => !passend(task.kandidaten[0] as Nachbar, task.wahl).includes(a.id))?.id ?? "";
    return falsch;
  },
  reason(task, answer, p) {
    if (task.kandidaten.some((_, i) => !answer[i])) return text(p.texte, "netz.fehlt");
    const falsch = task.kandidaten.filter((k, i) => !passend(k, task.wahl).includes(answer[i] ?? ""));
    const erster = falsch[0];
    if (!erster) return undefined;
    const gewaehlt = task.wahl.find((a) => a.id === answer[task.kandidaten.indexOf(erster)]);
    const probe = (gewaehlt?.probe ?? "")
      .replace(/\{art\}/g, gewaehlt?.name ?? "")
      .replace(/\{wort\}/g, erster.wort)
      .replace(/\{kern\}/g, task.kern.wort);
    const meldung = probe.replace(/\{stamm\}/g, task.kern.stamm ?? "");
    return falsch.length > 1
      ? `${text(p.texte, "netz.mehrere", { anzahl: String(falsch.length) })} ${meldung}`
      : meldung;
  },
  describe(task, p) {
    const liste = task.kandidaten.map((k) => k.wort).join(", ");
    const art = (id: string) => task.wahl.find((a) => a.id === id)?.name ?? id;
    return {
      task: `${task.auftrag} ${text(p.texte, "netz.kandidaten")}: ${liste}.`,
      solution: task.kandidaten
        .map((k) => {
          const grund = k.stamm
            ? teile(k)
                .map((x) => x.text)
                .join("-")
            : (k.hinweis ?? "");
          return `${k.wort}: ${passend(k, task.wahl).map(art).join(", ")}${grund ? ` (${grund})` : ""}`;
        })
        .join("; "),
    };
  },
};

// Groß- und Kleinschreibung zählt beim Stamm nicht: „Freund“ und „freundlich“ haben denselben
const gleicherStamm = (a: Knoten, b: Knoten) => a.stamm?.toLowerCase() === b.stamm?.toLowerCase();
const leerTeil = (x: string) => (x === ohne ? "" : x);
const bauenTreffer = (netz: Netz, wortart: string) =>
  netz.nachbarn.filter(
    (n) =>
      n.art === wortart &&
      gleicherStamm(n, netz.kern) &&
      !!(n.vor || n.nach) &&
      netz.bauteile?.vor.map(leerTeil).includes((n.vor ?? "").toLowerCase()) &&
      netz.bauteile.nach.map(leerTeil).includes(n.nach ?? ""),
  );

const bauen: Modus = {
  generate(z, p, seed) {
    const arten = p.wortart ? [p.wortart] : ["nomen", "adjektiv", "verb"];
    const paare = netzeFuer(p, (n) => !!n.bauteile).flatMap((netz) =>
      arten.filter((a) => bauenTreffer(netz, a).length > 0).map((wortart) => ({ netz, wortart })),
    );
    const { netz, wortart } = paare[(seed - 1) % paare.length] as (typeof paare)[number];
    const t = netz.bauteile as NonNullable<Netz["bauteile"]>;
    return leer({
      modus: "bauen",
      auftrag: text(p.texte, `netz.auftrag.bauen.${wortart}`, { stamm: netz.kern.stamm ?? "" }),
      netz: netz.id,
      kern: netz.kern,
      vor: z.mische(t.vor.map(leerTeil)),
      nach: z.mische(t.nach.map(leerTeil)),
      wortart,
      treffer: bauenTreffer(netz, wortart),
    });
  },
  check(task, answer) {
    const [v, n] = answer;
    if (!v || !n) return false;
    const w = gesteckt(v === ohne ? "" : v, task.kern.stamm ?? "", n === ohne ? "" : n, task.wortart);
    return task.treffer.some((t) => t.wort === w);
  },
  solution(task) {
    const t = task.treffer[0] as Nachbar;
    return [t.vor || ohne, t.nach || ohne];
  },
  wrong(task) {
    for (const v of task.vor)
      for (const n of task.nach) {
        const a = [v || ohne, n || ohne];
        if (!bauen.check(task, a)) return a;
      }
    return [];
  },
  reason(task, answer, p) {
    const [v, n] = answer;
    if (!v || !n) return text(p.texte, "netz.bauen.fehlt");
    if (bauen.check(task, answer)) return undefined;
    if (v === ohne && n === ohne) return text(p.texte, "netz.bauen.nackt");
    const vor = v === ohne ? "" : v;
    const nach = n === ohne ? "" : n;
    const netz = p.netze.find((x) => x.id === task.netz);
    const echt = netz?.nachbarn.find(
      (x) => gleicherStamm(x, task.kern) && (x.vor ?? "").toLowerCase() === vor && (x.nach ?? "") === nach,
    );
    const wort = [vor, (task.kern.stamm ?? "").toLowerCase(), nach].filter(Boolean).join(" + ");
    if (echt) return text(p.texte, "netz.bauen.wortart", { wort: echt.wort, art: text(p.texte, `art.${echt.art}`) });
    return text(p.texte, "netz.bauen.unecht", { wort });
  },
  describe(task, p) {
    const liste = (xs: string[]) => xs.map((x) => x || text(p.texte, "netz.bauen.ohne")).join(", ");
    return {
      task: `${task.auftrag} ${text(p.texte, "netz.bauen.vor")}: ${liste(task.vor)}. ${text(p.texte, "netz.bauen.nach")}: ${liste(task.nach)}.`,
      solution: task.treffer.map((t) => nenn(t)).join(", "),
    };
  },
};

const MUSTER: Muster[] = ["durchgezogen", "gestrichelt", "gepunktet"];

/** Wie verbinden, aber zur Wahl stehen die Bedeutungen des Kernworts und „keine“. */
const bedeutung: Modus = {
  ...verbinden,
  generate(z, p, seed) {
    const netze = netzeFuer(p, (n) => !!n.bedeutungen);
    const netz = netze[(seed - 1) % netze.length] as Netz;
    const sinne = netz.bedeutungen ?? [];
    const keine = (p.arten ?? []).find((a) => a.id === KEINE) as Art;
    const probe = (p.arten ?? []).find((a) => a.id === "bedeutung")?.probe ?? "";
    const wahl: Art[] = [...sinne.map((b, i) => ({ ...b, muster: MUSTER[i] ?? "doppelt", probe })), keine];
    // je Bedeutung mindestens zwei Kandidaten, dazu ein oder zwei ohne Verbindung, zusammen sechs
    const fest = sinne.flatMap((b) => z.mische(netz.nachbarn.filter((n) => n.verbindungen.includes(b.id))).slice(0, 2));
    const fremd = z.mische(netz.nachbarn.filter((n) => n.verbindungen.length === 0)).slice(0, 1 + z.ganz(2));
    const rest = z.mische(netz.nachbarn.filter((n) => n.verbindungen.length > 0 && !fest.includes(n)));
    const kandidaten = z.mische([...fest, ...fremd, ...rest].slice(0, 6));
    return leer({
      modus: "bedeutung",
      auftrag: text(p.texte, "netz.auftrag.bedeutung", { kern: netz.kern.wort }),
      netz: netz.id,
      kern: netz.kern,
      kandidaten,
      wahl,
    });
  },
};

const einsetzen: Modus = {
  generate(z, p, seed) {
    const paare = netzeFuer(p, (n) => !!n.saetze).flatMap((netz) =>
      (netz.saetze ?? []).map((satz) => ({ netz, satz })),
    );
    const { netz, satz } = paare[(seed - 1) % paare.length] as (typeof paare)[number];
    return leer({
      modus: "einsetzen",
      auftrag: text(p.texte, "netz.auftrag.einsetzen"),
      netz: netz.id,
      kern: netz.kern,
      satz,
      optionen: z.mische([...satz.passt, ...satz.falsch.map((f) => f.wort)]),
    });
  },
  check: (task, answer) => !!task.satz?.passt.includes(answer[0] ?? ""),
  solution: (task) => [task.satz?.passt[0] ?? ""],
  wrong: (task) => [task.satz?.falsch[0]?.wort ?? ""],
  reason(task, answer, p) {
    if (!answer[0]) return text(p.texte, "netz.einsetzen.fehlt");
    return task.satz?.falsch.find((f) => f.wort === answer[0])?.grund;
  },
  describe(task, p) {
    return {
      task: `${task.auftrag} ${task.satz?.satz} ${text(p.texte, "netz.kandidaten")}: ${task.optionen?.join(", ")}.`,
      solution: task.satz?.passt.join(", ") ?? "",
    };
  },
};

const HERKUNFT = ["erbwort", "lehnwort", "fremdwort"] as const;
const SPRACHEN = ["keine", "latein", "franzoesisch", "englisch"];
const WANDEL = ["erweiterung", "verengung", "verbesserung", "verschlechterung", "uebertragung"];

const URSACHEN = ["kontakt", "neu", "oekonomie", "digital", "norm"];
const WERTUNGEN = ["aufwertend", "neutral", "abwertend"];
const EINFACH: Record<string, readonly string[]> = { ursache: URSACHEN, wertung: WERTUNGEN };

/** Ein Wort, zwei Felder: `herkunft` (Gruppe und Sprache) oder `wandel` (frühere Bedeutung und Art). */
/** Ob der Wert im Feld zählt; beim Wandel auch eine weitere vertretbare Art. */
const passt = (task: Task, i: number, wert: string | undefined) =>
  wert === task.richtig?.[i] ||
  (["art", "ursache", "wertung"].includes(task.felder?.[i]?.id ?? "") && !!task.auch?.includes(wert ?? ""));

const steckbrief: Modus = {
  generate(z, p) {
    const feld = p.feld ?? "herkunft";
    const hat = (n: Netz) => !!n.steckbrief?.[feld as "herkunft" | "wandel" | "ursache" | "wertung"];
    let netze = netzeFuer(p, hat);
    if (p.ohneSpur) netze = netze.filter((n) => n.steckbrief?.herkunft?.art !== "erbwort");
    // erst die Gruppe ziehen, dann das Wort: sonst wäre die größte Gruppe am häufigsten richtig
    const gruppe = (n: Netz) => n.steckbrief?.[feld as "herkunft" | "wandel" | "ursache" | "wertung"]?.art;
    const gruppen = [...new Set(netze.map(gruppe))];
    const g = z.wahl(gruppen);
    netze = netze.filter((n) => gruppe(n) === g);
    const netz = z.wahl(netze);
    const sb = netz.steckbrief as Steckbrief;
    const name = (id: string) => text(p.texte, `netz.steckbrief.wahl.${id}`);
    const liste = (ids: readonly string[]) => ids.map((id) => ({ id, name: name(id) }));
    const grund = {
      modus: "steckbrief",
      auftrag: text(p.texte, `netz.steckbrief.auftrag.${feld}`, { wort: netz.kern.wort }),
      netz: netz.id,
      kern: netz.kern,
      beispiel: sb.satz,
    };
    if (feld === "herkunft") {
      const h = sb.herkunft as NonNullable<Steckbrief["herkunft"]>;
      if (p.ohneSpur)
        return leer({
          ...grund,
          merkmal: h.merkmal,
          felder: [
            {
              id: "gruppe",
              name: text(p.texte, "netz.steckbrief.feld.gruppe"),
              optionen: liste(HERKUNFT.filter((g) => g !== "erbwort")),
            },
          ],
          richtig: [h.art],
        });
      return leer({
        ...grund,
        spur: h.spur,
        merkmal: h.merkmal,
        felder: [
          { id: "gruppe", name: text(p.texte, "netz.steckbrief.feld.gruppe"), optionen: liste(HERKUNFT) },
          { id: "sprache", name: text(p.texte, "netz.steckbrief.feld.sprache"), optionen: liste(SPRACHEN) },
        ],
        richtig: [h.art, h.sprache],
      });
    }
    if (EINFACH[feld]) {
      const e = sb[feld as "ursache" | "wertung"] as Merkmalfeld<string>;
      return leer({
        ...grund,
        spur: e.spur,
        merkmal: e.merkmal,
        auch: e.auch,
        felder: [{ id: feld, name: text(p.texte, `netz.steckbrief.feld.${feld}`), optionen: liste(EINFACH[feld]) }],
        richtig: [e.art],
      });
    }
    const w = sb.wandel as NonNullable<Steckbrief["wandel"]>;
    const frueher = z.mische([w.frueher, ...w.falsch]);
    return leer({
      ...grund,
      spur: w.spur,
      heute: w.heute,
      auch: w.auch,
      felder: [
        {
          id: "frueher",
          name: text(p.texte, "netz.steckbrief.feld.frueher"),
          optionen: frueher.map((f) => ({ id: f, name: f })),
        },
        { id: "art", name: text(p.texte, "netz.steckbrief.feld.art"), optionen: liste(WANDEL) },
      ],
      richtig: [w.frueher, w.art],
    });
  },
  check: (task, answer) =>
    answer.length === (task.richtig?.length ?? 0) && (task.richtig ?? []).every((_, i) => passt(task, i, answer[i])),
  solution: (task) => [...(task.richtig ?? [])],
  wrong(task) {
    const falsch = steckbrief.solution(task);
    const f = task.felder?.[0];
    falsch[0] = f?.optionen.find((o) => !passt(task, 0, o.id))?.id ?? "";
    return falsch;
  },
  reason(task, answer, p) {
    const felder = task.felder ?? [];
    if (felder.some((_, i) => !answer[i]))
      return text(p.texte, felder.length > 1 ? "netz.steckbrief.fehlt" : "netz.steckbrief.fehlt.eins");
    const i = felder.findIndex((_, k) => !passt(task, k, answer[k]));
    const f = felder[i];
    if (!f) return undefined;
    const werte = { wort: task.kern.wort, merkmal: task.merkmal ?? "" };
    if (f.id === "gruppe") {
      const art = answer[i] === "erbwort" ? "erbwort" : task.richtig?.[i] === "erbwort" ? "verwandt" : answer[i];
      return text(p.texte, `netz.steckbrief.falsch.${art}`, werte);
    }
    if (EINFACH[f.id]) return text(p.texte, `netz.steckbrief.falsch.${f.id}.${answer[i]}`, werte);
    const keine = f.id === "sprache" && task.richtig?.[i] === "keine";
    return text(p.texte, `netz.steckbrief.falsch.${keine ? "sprache-keine" : f.id}`, werte);
  },
  describe(task, p) {
    const felder = task.felder ?? [];
    const zeile = (f: Feld) => `${f.name} ${f.optionen.map((o) => o.name).join(", ")}.`;
    const heute = task.heute ? ` ${text(p.texte, "netz.steckbrief.heute")} ${task.heute}` : "";
    const extra = `${task.spur ?? ""}${heute}`;
    return {
      task: `${task.auftrag} ${extra} ${felder.map(zeile).join(" ")}`,
      solution: [
        felder.map((f, i) => `${f.name} ${f.optionen.find((o) => o.id === task.richtig?.[i])?.name}`).join("; "),
        task.merkmal ?? "",
      ]
        .join(" ")
        .trim(),
    };
  },
};

export const MODI: Record<string, Modus> = { verbinden, bauen, bedeutung, einsetzen, steckbrief };
const modus = (t: { modus: string }) => MODI[t.modus] as Modus;

export const generate = (seed: number, p: Props): Task => modus(p).generate(zufall(seed), p, seed);
export const check = (task: Task, answer: Answer | undefined): boolean => !!answer && modus(task).check(task, answer);
export const solution = (task: Task): Answer => modus(task).solution(task);
export const wrong = (task: Task): Answer => modus(task).wrong(task);
export function reason(task: Task, answer: Answer | undefined, props: Props, _lang?: string): string | undefined {
  return modus(task).reason(task, answer ?? [], props);
}
export function unanswered(props: Props, _lang?: string): string {
  const id =
    props.modus === "steckbrief"
      ? "netz.steckbrief.fehlt"
      : props.modus === "bauen"
        ? "netz.bauen.fehlt"
        : props.modus === "einsetzen"
          ? "netz.einsetzen.fehlt"
          : "netz.fehlt";
  return text(props.texte, id);
}
export const describe = (task: Task, props: Props, _lang: string) => modus(task).describe(task, props);

export const about = {
  task: {
    de: "Verbindungen im Wortnetz bestimmen (Wortfeld, Synonym, Gegenwort, Ober- und Unterbegriff, Bedeutung eines mehrdeutigen Wortes), in einen Satz das genau passende Wort setzen oder ein Wort aus Bausteinen bauen.",
  },
  answer: { de: "Je Wort eine Verbindung oder ein Wort für die Lücke wählen, dann „Prüfen“." },
  correct: { de: "Jede Verbindung stimmt, oder das gewählte Wort passt genau in den Satz." },
  mistakes: [
    { de: "ein Wort vom gleichen Thema für ein Wort mit gleicher Art oder Bedeutung halten" },
    { de: "Synonym und Gegenwort verwechseln" },
  ],
};
