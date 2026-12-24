// Sachebene und Beziehungsebene (eigene Komponente dieser App, lernapps/apps#1501). Eine Äußerung in einer kurzen
// Situation, je Ebene drei Deutungen. `check` gegen die Lösung der Aufgabe, die Meldung nennt das Signal.
import { text, zufall } from "./Zufall.ts";

export interface Fall {
  id: string;
  /** Wer sagt was wann, mit Regieangabe zu Ton oder Körpersprache. */
  situation: string;
  /** Die Äußerung. */
  satz: string;
  /** Deutungen der Sachebene, die erste ist richtig. */
  sach: string[];
  /** Deutungen der Beziehungsebene, die erste ist richtig. */
  beziehung: string[];
  /** Woran man die Beziehungsebene erkennt. */
  signal: string;
}
export interface Props {
  faelle: Fall[];
  texte: { id: string; text: string }[];
}
export interface Task {
  id: string;
  situation: string;
  satz: string;
  sach: string[];
  beziehung: string[];
  richtig: [number, number];
  signal: string;
}
export interface Answer {
  werte: number[];
}

export function generate(seed: number, props: Props): Task {
  const z = zufall(seed);
  const fall = z.wahl(props.faelle);
  const sach = z.mische(fall.sach);
  const beziehung = z.mische(fall.beziehung);
  return {
    id: fall.id,
    situation: fall.situation,
    satz: fall.satz,
    sach,
    beziehung,
    richtig: [sach.indexOf(fall.sach[0] as string), beziehung.indexOf(fall.beziehung[0] as string)],
    signal: fall.signal,
  };
}

export const check = (task: Task, answer: Answer): boolean =>
  answer.werte[0] === task.richtig[0] && answer.werte[1] === task.richtig[1];

export const solution = (task: Task): Answer => ({ werte: [...task.richtig] });

export function wrong(task: Task): Answer {
  return { werte: [(task.richtig[0] + 1) % task.sach.length, (task.richtig[1] + 1) % task.beziehung.length] };
}

export function reason(task: Task, answer: Answer, props: Props, _lang?: string): string | undefined {
  if (check(task, answer)) return undefined;
  const [s, b] = answer.werte;
  const teile: string[] = [];
  if (s !== task.richtig[0]) teile.push(text(props.texte, "ebenen.sach"));
  if (b !== task.richtig[1]) teile.push(text(props.texte, "ebenen.beziehung", { signal: task.signal }));
  return teile.join(" ");
}

export const unanswered = (props: Props, _lang?: string): string => text(props.texte, "ebenen.fehlt");

export function describe(task: Task, props: Props, _lang: string): { task: string; solution: string } {
  const liste = (xs: string[]) => xs.map((x, i) => `${i + 1}. ${x}`).join(" ");
  return {
    task: `${task.situation} „${task.satz}“ ${text(props.texte, "ebenen.sachebene")}: ${liste(task.sach)} ${text(props.texte, "ebenen.beziehungsebene")}: ${liste(task.beziehung)}`,
    solution: `${text(props.texte, "ebenen.sachebene")}: ${task.sach[task.richtig[0]]} ${text(props.texte, "ebenen.beziehungsebene")}: ${task.beziehung[task.richtig[1]]} (${task.signal})`,
  };
}

export const about = {
  task: "Zu einer Äußerung in einer Situation wählt das Kind die Deutung auf der Sachebene und die auf der Beziehungsebene, dann „Prüfen“.",
  answer: "Je Ebene eine von drei Deutungen.",
  correct:
    "Die Sachebene ist, was gesagt wird, ohne Wertung. Die Beziehungsebene ist, was die Äußerung über das Verhältnis zeigt, erkennbar an Wörtern wie „schon wieder“, an Ton, Anrede oder Körpersprache.",
  mistakes: ["die Beziehungsebene für die Sachinformation halten", "Ton und Körpersprache übersehen"],
};
