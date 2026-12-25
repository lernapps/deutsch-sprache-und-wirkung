// Tests des kopierten Wortnetzes an den Daten dieser App (Modus einsetzen).
/// <reference types="vite-plus/client" />
import { describe, expect, it } from "vite-plus/test";
import { parse } from "yaml";
import netzeRoh from "../data/netze-fach.yaml?raw";
import texteRoh from "../data/meldungen.yaml?raw";
import { check, generate, reason, solution, wrong, type Netz, type Props } from "./Wortnetz.ts";

const netze = parse(netzeRoh) as Netz[];
const props: Props = { modus: "einsetzen", netze, texte: parse(texteRoh) };

describe("Wortnetz einsetzen", () => {
  it("nur die passenden Wörter gelten, jedes falsche hat seinen Grund", () => {
    for (let seed = 1; seed <= 100; seed++) {
      const task = generate(seed, props);
      expect(task.optionen).toHaveLength(3);
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
      for (const f of task.satz?.falsch ?? []) expect(reason(task, [f.wort], props)).toBe(f.grund);
    }
  });
});
