// Tests des kopierten Reglers an den Daten dieser App.
/// <reference types="vite-plus/client" />
import { describe, expect, it } from "vite-plus/test";
import { parse } from "yaml";
import abwRoh from "../data/regler-fassungen-abwertung.yaml?raw";
import bauRoh from "../data/regler-bauplaene.yaml?raw";
import dialektRoh from "../data/regler-fassungen-dialekt.yaml?raw";
import ebenenRoh from "../data/regler-fassungen-ebenen.yaml?raw";
import fachRoh from "../data/regler-fassungen-fach.yaml?raw";
import stilRoh from "../data/regler-fassungen-stil.yaml?raw";
import paareRoh from "../data/regler-polpaare.yaml?raw";
import texteRoh from "../data/meldungen.yaml?raw";
import {
  check,
  generate,
  reason,
  solution,
  wrong,
  baue,
  type Bauplan,
  type Fassung,
  type ReglerProps,
} from "./Regler.ts";

const texte = parse(texteRoh) as ReglerProps["texte"];
const saetze: [string, Fassung[]][] = [
  ["verbal-nominal", parse(stilRoh)],
  ["alltag-fach", parse(fachRoh)],
  ["dialekt-standard", parse(dialektRoh)],
  ["sache-beziehung", parse(ebenenRoh)],
  ["sachlich-abwertend", parse(abwRoh)],
];
const seeds = Array.from({ length: 500 }, (_, i) => i + 1);

describe.each(saetze)("Regler %s", (polpaar, fassungen) => {
  const props: ReglerProps = {
    modus: "einordnen",
    polpaar,
    polpaare: parse(paareRoh),
    fassungen,
    texte,
    anzahl: 4,
  };

  it("Lösung gilt, Gegenteil und „alles in die Mitte“ nicht, Meldung ohne offene Schlüssel", () => {
    for (const seed of seeds) {
      const task = generate(seed, props);
      expect(task.items).toHaveLength(4);
      expect(new Set(task.items.map((f) => f.botschaft)).size).toBe(4);
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
      expect(check(task, { werte: task.items.map(() => 3) })).toBe(false);
      const meldung = reason(task, wrong(task), props) ?? "";
      expect(meldung.length).toBeGreaterThan(20);
      expect(meldung).not.toMatch(/\{\w+\}/);
    }
  });
});

describe("Regler informieren-beeinflussen mit Bauplan", () => {
  const bauplaene = parse(bauRoh) as Bauplan[];
  const props: ReglerProps = {
    modus: "einordnen",
    polpaar: "informieren-beeinflussen",
    polpaare: parse(paareRoh),
    fassungen: [],
    texte,
    bauplaene,
    anzahl: 4,
  };

  it("jede Aussage gibt alle Stufen, ohne offene Platzhalter", () => {
    for (const plan of bauplaene) {
      const f = baue(props, plan);
      expect(new Set(f.map((x) => x.stufe))).toEqual(new Set([1, 2, 3, 4, 5]));
      for (const x of f) expect(`${x.text}${x.zuLinks}${x.zuRechts}`).not.toMatch(/[{}]/);
    }
  });

  it.each(["einordnen", "reihe"] as const)("%s: Lösung gilt, Gegenteil nicht", (modus) => {
    for (const seed of seeds) {
      const task = generate(seed, { ...props, modus });
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
      expect(reason(task, wrong(task), props)).toBeTruthy();
    }
  });
});
