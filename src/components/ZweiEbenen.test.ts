/// <reference types="vite-plus/client" />
import { describe, expect, it } from "vite-plus/test";
import { parse } from "yaml";
import faelleRoh from "../data/ebenen-faelle.yaml?raw";
import texteRoh from "../data/meldungen.yaml?raw";
import { check, generate, reason, solution, wrong, type Fall, type Props } from "./ZweiEbenen.ts";

const faelle = parse(faelleRoh) as Fall[];
const props: Props = { faelle, texte: parse(texteRoh) };

describe("ZweiEbenen", () => {
  it("jede Ebene hat drei verschiedene Deutungen", () => {
    for (const f of faelle) {
      expect(new Set(f.sach).size).toBe(3);
      expect(new Set(f.beziehung).size).toBe(3);
    }
  });

  it("Lösung gilt, Gegenteil nicht, die richtige Deutung steht an jeder Stelle", () => {
    const stellen = [new Set<number>(), new Set<number>()];
    const gesehen = new Set<string>();
    for (let seed = 1; seed <= 500; seed++) {
      const task = generate(seed, props);
      gesehen.add(task.id);
      stellen[0]?.add(task.richtig[0]);
      stellen[1]?.add(task.richtig[1]);
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
      expect(reason(task, wrong(task), props) ?? "").not.toMatch(/\{|ebenen\./);
    }
    expect(gesehen.size).toBe(faelle.length);
    expect(stellen.map((s) => s.size)).toEqual([3, 3]);
  });

  it("die Meldung nennt das Signal nur, wenn die Beziehungsebene falsch ist", () => {
    const task = generate(1, props);
    const nurSach = { werte: [(task.richtig[0] + 1) % 3, task.richtig[1]] };
    expect(reason(task, nurSach, props)).not.toContain(task.signal);
    expect(reason(task, wrong(task), props)).toContain(task.signal);
  });
});
