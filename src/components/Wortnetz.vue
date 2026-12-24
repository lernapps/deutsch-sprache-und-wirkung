<script setup lang="ts">
// Kopie aus lernapps/deutsch-sprache-in-gebrauch (main, Commit 8d83701); Props für `ursache` und `wertung` ergänzt.
// K-14 Wortnetz. Zuerst gebaut in lernapps/deutsch-verwandte-woerter-grossschreibung. Kopien nennen diese Herkunft.
// Stand: deutsch-woerter-und-sprachebenen (work 9c01a9a) mit den Korrekturen aus der E06-App (work 8f0ba70).
// Ergänzt in deutsch-sprache-in-gebrauch: Modus `steckbrief` (Karte mit Feldern am Kernwort).
// Kernwort in der Mitte, Kandidaten darum (schmal: eine Liste). Erst Kandidat wählen, dann die Verbindung. Der Stamm
// wird erst nach „Prüfen“ in allen Wörtern hervorgehoben, sonst verriete er die Lösung. Logik: Wortnetz.ts.
import { computed, ref, useId, watch } from "vue";
import { generate, nenn, teile, type Answer } from "./Wortnetz.ts";

const props = defineProps<{
  /** verbinden, bauen, bedeutung, einsetzen oder steckbrief. @verbatim */
  modus: string;
  /** Die Verbindungen zur Wahl (ids aus den Arten). @verbatim */
  verbindungen?: string[];
  /** Modus steckbrief: herkunft, wandel, ursache oder wertung. @verbatim */
  feld?: string;
  ohneSpur?: boolean;
  /** Nur diese Netze. @verbatim */
  auswahl?: string[];
  /** Nur diese Wortart beim Bauen. @verbatim */
  wortart?: string;
  /** Die Arten der Verbindung (src/data/). */
  arten?: {
    id: string;
    name: string;
    muster: "durchgezogen" | "gestrichelt" | "gepunktet" | "doppelt" | "durchgestrichen";
    probe: string;
  }[];
  /** Die Netze (src/data/). */
  netze: {
    id: string;
    kern: { wort: string; art: string; artikel?: string; vor?: string; stamm?: string; nach?: string };
    nachbarn: {
      wort: string;
      art: string;
      artikel?: string;
      vor?: string;
      stamm?: string;
      nach?: string;
      verbindungen: string[];
      hinweis?: string;
    }[];
    bauteile?: { vor: string[]; nach: string[] };
    bedeutungen?: { id: string; name: string }[];
    saetze?: { satz: string; passt: string[]; falsch: { wort: string; grund: string }[] }[];
    steckbrief?: {
      satz?: string;
      herkunft?: { art: "erbwort" | "lehnwort" | "fremdwort"; sprache: string; spur: string; merkmal: string };
      wandel?: {
        spur: string;
        frueher: string;
        falsch: string[];
        heute: string;
        art: "erweiterung" | "verengung" | "verbesserung" | "verschlechterung" | "uebertragung";
        auch?: string[];
      };
      ursache?: {
        art: "kontakt" | "neu" | "oekonomie" | "digital" | "norm";
        spur: string;
        merkmal: string;
        auch?: ("kontakt" | "neu" | "oekonomie" | "digital" | "norm")[];
      };
      wertung?: {
        art: "aufwertend" | "neutral" | "abwertend";
        spur: string;
        merkmal: string;
        auch?: ("aufwertend" | "neutral" | "abwertend")[];
      };
    };
  }[];
  /** Die Texte der App (src/data/meldungen.yaml). */
  texte: { id: string; text: string }[];
  /** Die Aufgabennummer, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const wahl = ref<string[]>([]);
const vor = ref("");
const nach = ref("");
const aktiv = ref(-1);
// eine neue Aufgabe (neuer Seed) leert die Eingabe; nie beim „Prüfen“
watch(
  () => props.seed,
  () => {
    wahl.value = [];
    vor.value = "";
    nach.value = "";
    aktiv.value = -1;
  },
);
// nach „Prüfen“ bleibt die Hervorhebung, bis eine neue Aufgabe kommt
const gezeigt = ref(false);
watch(
  () => props.checked,
  (c) => {
    if (c) gezeigt.value = true;
  },
);
watch(
  () => props.seed,
  () => (gezeigt.value = false),
);
const id = useId();
const t = (key: string) => props.texte.find((x) => x.id === key)?.text ?? key;
const art = (v: string | undefined) => task.value.wahl.find((a) => a.id === v);
// nach „Prüfen“ markiert nur die richtig erkannten Verwandten den Stamm: Falsche bleiben offen
const richtig = (i: number) => {
  const k = task.value.kandidaten[i];
  return !!k?.stamm && !!wahl.value[i] && k.verbindungen.includes(wahl.value[i] ?? "");
};
// die Vorschau zeigt nur die Bausteine: Groß oder klein entscheidet erst das Kind
const wort = computed(() =>
  [vor.value, (task.value.kern.stamm ?? "").toLowerCase(), nach.value].filter((x) => x && x !== "-").join(" + "),
);

// nach „Prüfen“: das echte Wort mit seiner richtigen Schreibung, sonst bleiben es Bausteine
const treffer = computed(() =>
  task.value.treffer.find(
    (x) =>
      (x.vor ?? "").toLowerCase() === (vor.value === "-" ? "" : vor.value) &&
      (x.nach ?? "") === (nach.value === "-" ? "" : nach.value),
  ),
);

function waehle(v: string): void {
  if (aktiv.value < 0) return;
  const neu = task.value.kandidaten.map((_, i) => wahl.value[i] ?? "");
  neu[aktiv.value] = v;
  wahl.value = neu;
  emit("answer", neu);
}
function setze(w: string): void {
  wahl.value = [w];
  emit("answer", [w]);
}
function steckbriefWahl(i: number, wert: string): void {
  const neu = (task.value.felder ?? []).map((_, k) => wahl.value[k] ?? "");
  neu[i] = wert;
  wahl.value = neu;
  emit("answer", neu.every(Boolean) ? neu : undefined);
}
const frueher = computed(() => (task.value.felder?.[0]?.id === "frueher" ? wahl.value[0] : ""));
function baue(): void {
  emit("answer", vor.value || nach.value ? [vor.value, nach.value] : undefined);
}
</script>

<template>
  <div class="wortnetz">
    <p>{{ task.auftrag }}</p>

    <template v-if="task.modus === 'einsetzen'">
      <p class="netz-satz">
        {{ task.satz?.satz.split("___")[0] }}<strong class="netz-luecke">{{ wahl[0] || "___" }}</strong
        >{{ task.satz?.satz.split("___")[1] }}
      </p>
      <fieldset class="netz-wahl">
        <legend>{{ t("netz.kandidaten") }}</legend>
        <label v-for="o in task.optionen" :key="o" class="netz-option">
          <input type="radio" :name="`${id}-e`" :value="o" :checked="wahl[0] === o" @change="setze(o)" />
          <span>{{ o }}</span>
        </label>
      </fieldset>
    </template>

    <template v-else-if="task.modus === 'steckbrief'">
      <div class="steckbrief">
        <p class="netz-kern steckbrief-wort">
          <span v-if="task.kern.artikel" class="artikel">{{ task.kern.artikel }}</span
          >{{ task.kern.wort }}
        </p>
        <p v-if="task.beispiel" class="netz-satz">„{{ task.beispiel }}“</p>
        <p v-if="task.spur">
          <strong>{{ t("netz.steckbrief.spur") }}</strong> {{ task.spur }}
        </p>
        <p v-if="task.heute" class="zeitleiste">
          <span class="zeit">{{ t("netz.steckbrief.frueher") }} {{ frueher || "?" }}</span>
          <span aria-hidden="true">➜</span>
          <span class="zeit">{{ t("netz.steckbrief.heute") }} {{ task.heute }}</span>
        </p>
        <fieldset v-for="(f, i) in task.felder" :key="`${seed}-${f.id}`" class="netz-wahl">
          <legend>{{ f.name }}</legend>
          <label v-for="o in f.optionen" :key="o.id" class="netz-option">
            <input
              type="radio"
              :name="`${id}-s${i}`"
              :value="o.id"
              :checked="wahl[i] === o.id"
              @change="steckbriefWahl(i, o.id)"
            />
            <span>{{ o.name }}</span>
          </label>
        </fieldset>
      </div>
    </template>

    <template v-else-if="task.modus !== 'bauen'">
      <ul class="netz" :aria-label="t('netz.name').replace('{kern}', task.kern.wort)">
        <li class="netz-kern">
          <span v-if="task.kern.artikel" class="artikel">{{ task.kern.artikel }}</span
          ><span v-for="(s, i) in teile(task.kern)" :key="i" :class="s.rolle">{{ s.text }}</span>
        </li>
        <li v-for="(k, i) in task.kandidaten" :key="k.wort">
          <button
            type="button"
            class="netz-kandidat"
            :class="art(wahl[i])?.muster"
            :aria-pressed="aktiv === i"
            :aria-label="art(wahl[i]) ? `${nenn(k)}: ${art(wahl[i])?.name}` : nenn(k)"
            @click="aktiv = i"
          >
            <span class="netz-wort">
              <template v-if="gezeigt && richtig(i)"
                ><span v-for="(s, j) in teile(k)" :key="j" :class="s.rolle">{{ s.text }}</span></template
              >
              <template v-else>{{ k.wort }}</template>
            </span>
            <span class="netz-name">{{ art(wahl[i])?.name ?? "" }}</span>
          </button>
        </li>
      </ul>
      <fieldset class="netz-wahl">
        <legend>
          {{ aktiv < 0 ? t("netz.erst") : t("netz.zu").replace("{wort}", task.kandidaten[aktiv]?.wort ?? "") }}
        </legend>
        <label v-for="a in task.wahl" :key="a.id" class="netz-option">
          <input
            type="radio"
            :name="`${id}-v`"
            :value="a.id"
            :checked="wahl[aktiv] === a.id"
            :disabled="aktiv < 0"
            @change="waehle(a.id)"
          />
          <span>{{ a.name }}</span>
        </label>
      </fieldset>
    </template>

    <template v-else>
      <fieldset class="netz-wahl">
        <legend>{{ t("netz.bauen.vor") }}</legend>
        <label v-for="v in task.vor" :key="v" class="netz-option">
          <input v-model="vor" type="radio" :name="`${id}-vor`" :value="v || '-'" @change="baue" />
          <span>{{ v ? `${v}-` : t("netz.bauen.ohne") }}</span>
        </label>
      </fieldset>
      <fieldset class="netz-wahl">
        <legend>{{ t("netz.bauen.nach") }}</legend>
        <label v-for="n in task.nach" :key="n" class="netz-option">
          <input v-model="nach" type="radio" :name="`${id}-nach`" :value="n || '-'" @change="baue" />
          <span>{{ n ? `-${n}` : t("netz.bauen.ohne") }}</span>
        </label>
      </fieldset>
      <p class="netz-gesteckt" aria-live="polite">
        {{ t("netz.bauen.wort") }}
        <strong v-if="gezeigt && treffer"
          ><span v-for="(s, i) in teile(treffer)" :key="i" :class="s.rolle">{{ s.text }}</span></strong
        >
        <strong v-else>{{ wort }}</strong>
      </p>
    </template>
  </div>
</template>

<style scoped>
.netz {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
  align-items: center;
}
.netz-kern {
  grid-column: 2;
  grid-row: 1 / span 3;
  text-align: center;
  font-weight: 700;
  font-size: 1.15rem;
  border: 3px solid var(--page-text);
  border-radius: 999px;
  padding: 0.6rem 0.4rem;
  overflow-wrap: anywhere;
}
.netz li:nth-child(2n) {
  grid-column: 1;
}
.netz li:nth-child(2n + 3) {
  grid-column: 3;
}
@media (max-width: 30rem) {
  .netz {
    grid-template-columns: 1fr;
  }
  .netz li,
  .netz li:nth-child(2n),
  .netz li:nth-child(2n + 3) {
    grid-column: 1;
    grid-row: auto;
  }
}
.artikel {
  margin-right: 0.3em;
}
.netz-kandidat {
  width: 100%;
  min-height: 44px;
  padding: 0.35rem 0.3rem;
  background: var(--page-background);
  color: var(--page-text);
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  font: inherit;
  cursor: pointer;
  overflow-wrap: anywhere;
}
.netz-kandidat[aria-pressed="true"] {
  outline: 3px solid var(--page-accent);
  outline-offset: 2px;
}
.netz-kandidat.durchgezogen {
  border: 3px solid var(--page-accent);
}
.netz-kandidat.gestrichelt {
  border: 3px dashed var(--page-accent);
}
.netz-kandidat.gepunktet {
  border: 3px dotted var(--page-accent);
}
.netz-kandidat.doppelt {
  border: 5px double var(--page-accent);
}
.netz-kandidat.durchgestrichen {
  border: 2px dashed var(--page-text);
}
.netz-kandidat.durchgestrichen .netz-wort {
  text-decoration: line-through;
}
.netz-name {
  display: block;
  font-size: 0.8rem;
  min-height: 1.2em;
  color: var(--page-muted);
}
.stamm {
  font-weight: 700;
  color: var(--page-accent);
  text-decoration: underline;
  text-underline-offset: 3px;
}
.affix {
  font-style: italic;
}
.steckbrief {
  border: 2px solid var(--page-border);
  border-radius: 0.6rem;
  padding: 0.5rem 0.75rem;
  margin-bottom: 0.75rem;
}
.steckbrief-wort {
  display: inline-block;
  margin: 0 0 0.5rem;
  padding: 0.4rem 1rem;
}
.zeitleiste {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}
.zeit {
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  padding: 0.3rem 0.6rem;
}
.netz-wahl {
  border: 1px solid var(--page-border);
  border-radius: 0.4rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0 0 0.75rem;
  padding: 0.5rem 0.7rem 0.7rem;
  min-width: 0;
}
.netz-wahl legend {
  font-weight: 700;
  padding: 0 0.3rem;
}
.netz-option {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  padding: 0 0.7rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
}
.netz-option:has(input:checked) {
  border-color: var(--page-accent);
  font-weight: 700;
}
.netz-option input:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
.netz-satz {
  font-size: 1.15rem;
}
.netz-luecke {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.netz-gesteckt {
  font-size: 1.15rem;
}
</style>
