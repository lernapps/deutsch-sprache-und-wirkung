// Tests des kopierten Wortnetzes an den Daten dieser App (Modus einsetzen).
/// <reference types="vite-plus/client" />
import { describe, expect, it } from "vite-plus/test";
import { parse } from "yaml";
import netzeRoh from "../data/netze-fach.yaml?raw";
import texteRoh from "../data/meldungen.yaml?raw";
import ursachenRoh from "../data/netze-ursache.yaml?raw";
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

describe("Wortnetz Steckbrief ursache", () => {
  const netzeU = parse(ursachenRoh) as Netz[];
  const p: Props = { modus: "steckbrief", feld: "ursache", netze: netzeU, texte: parse(texteRoh) };

  it("jedes Wort: richtige Ursache und jede weitere vertretbare gelten, andere nicht und mit Meldung", () => {
    const gesehen = new Set<string>();
    for (let seed = 1; seed <= 600; seed++) {
      const task = generate(seed, p);
      gesehen.add(task.netz);
      const u = netzeU.find((n) => n.id === task.netz)?.steckbrief?.ursache;
      expect(u).toBeTruthy();
      for (const o of task.felder?.[0]?.optionen ?? []) {
        const gilt = o.id === u?.art || !!u?.auch?.includes(o.id as never);
        expect(check(task, [o.id])).toBe(gilt);
        if (!gilt) {
          expect(reason(task, [o.id], p) ?? "").not.toMatch(/\{|^netz\./);
          expect(reason(task, [o.id], p)).not.toContain(u?.merkmal);
        }
      }
      expect(check(task, solution(task))).toBe(true);
      expect(check(task, wrong(task))).toBe(false);
    }
    expect(gesehen.size).toBe(netzeU.length);
  });
});
