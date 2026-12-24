/// <reference types="vite-plus/client" />
import { describe, expect, it } from "vite-plus/test";
import { parse } from "yaml";
import planRoh from "../data/stil-plaene.yaml?raw";
import texteRoh from "../data/meldungen.yaml?raw";
import {
  check,
  ACHSEN,
  angeboteFuer,
  generate,
  kartenFuer,
  nominal,
  reason,
  satz,
  solution,
  verbal,
  wrong,
  zeitenVon,
  type Plan,
  type Stilname,
  type StilProps,
  type Zeit,
} from "./Stil.ts";

const plaene = parse(planRoh) as Plan[];
const basis = { plaene, texte: parse(texteRoh) };
const seeds = Array.from({ length: 400 }, (_, i) => i + 1);
const stile: Stilname[] = ["verbal", "nominal"];
const alleZeiten: Zeit[] = ["nach", "vor", "waehrend"];
const faelle = plaene.flatMap((p) => zeitenVon(p).flatMap((z) => stile.map((s) => [p, z, s] as const)));

describe("Stil", () => {
  it("baut Beispielsätze ohne Lücken", () => {
    const p = plaene.find((x) => x.id === "kuehlschrank") as Plan;
    expect(verbal(p, "nach")).toBe("Nachdem der Kühlschrank auf dem Dach gelandet war, begrüßten ihn die Möwen.");
    expect(nominal(p, "nach")).toBe(
      "Nach der Landung des Kühlschranks auf dem Dach erfolgte seine Begrüßung durch die Möwen.",
    );
    for (const [plan, z, s] of faelle) expect(satz(plan, z, s)).not.toMatch(/undefined|\{| {2}/);
  });

  it("etwa einer von sieben Bauplänen ist absurd", () => {
    expect(plaene.filter((p) => p.absurd).length / plaene.length).toBeLessThanOrEqual(0.2);
  });

  it("wer handelt, ist am Fall oder an der Verbform erkennbar", () => {
    for (const p of plaene.filter((x) => x.genus !== "m"))
      expect(p.agentAkk.startsWith("den ") || p.praetB !== p.praetBSg, p.id).toBe(true);
  });

  it("jedes falsche Angebot ist anders als das richtige, auch als jede zulässige Variante", () => {
    for (const [p, z, s] of faelle) {
      const zulaessig = kartenFuer(p, z, s).folgen.map((f) => `${f.join(" ")}.`);
      for (const andere of alleZeiten.filter((x) => x !== z)) {
        for (const paar of ACHSEN[s]) {
          const angebote = angeboteFuer(p, z, s, paar, andere);
          expect(angebote[0]?.satz).toBe(satz(p, z, s));
          expect(new Set(angebote.map((a) => a.satz)).size).toBe(4);
          for (const a of angebote.slice(1)) expect(zulaessig).not.toContain(a.satz);
        }
      }
    }
  });

  it("ordnen nimmt jede zulässige Wortstellung aller Baupläne an", () => {
    for (const [p, z, s] of faelle) {
      const { karten, folgen } = kartenFuer(p, z, s);
      const task = {
        ...generate(1, { ...basis, modus: "ordnen", richtung: s }),
        karten,
        saetze: folgen.map((f) => `${f.join(" ")}.`),
      };
      for (const folge of folgen) expect(check(task, { werte: folge.map((k) => karten.indexOf(k)) })).toBe(true);
    }
  });

  it("Lösung gilt, Gegenteil nicht, jede falsche Antwort hat eine Meldung", () => {
    for (const modus of ["erkennen", "wahl", "ordnen"]) {
      const props: StilProps = { ...basis, modus };
      for (const seed of seeds) {
        const task = generate(seed, props);
        expect(check(task, solution(task))).toBe(true);
        expect(check(task, wrong(task))).toBe(false);
        expect(reason(task, wrong(task), props)).toBeTruthy();
        expect(reason(task, wrong(task), props)).not.toMatch(/^stil\./);
        if (modus !== "ordnen") {
          expect(task.optionen).toHaveLength(4);
          for (let i = 0; i < 4; i++) if (i !== task.richtig) expect(reason(task, { werte: [i] }, props)).toBeTruthy();
        }
      }
    }
  });

  it("die richtige Antwort steht an jeder Stelle ungefähr gleich oft", () => {
    for (const modus of ["erkennen", "wahl"]) {
      const n = [0, 0, 0, 0];
      for (const seed of seeds) n[generate(seed, { ...basis, modus }).richtig]! += 1;
      for (const x of n) expect(x).toBeGreaterThan(60);
    }
  });
});
