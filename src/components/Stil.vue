<!--
  Verbalstil und Nominalstil (eigene Komponente dieser App, lernapps/apps#1501). Nur die Eingabe: „Prüfen“,
  Rückmeldung und „Lösung zeigen“ zeichnet die Runtime. Gewählt heißt Rahmen und „➜“.
-->
<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";
import { frage, generate, meldung, type Answer, type StilProps } from "./Stil.ts";

const props = defineProps<StilProps & { seed: number; checked?: boolean }>();
const emit = defineEmits<{ answer: [Answer | undefined]; reset: [] }>();
const id = useId();

const daten = props as StilProps;
const task = computed(() => generate(props.seed, daten));
const wahl = ref<number>();
const folge = ref<number[]>([]);

const leeren = () => {
  wahl.value = undefined;
  folge.value = [];
};
watch(() => props.seed, leeren);

const offen = computed(() => task.value.karten.map((_, i) => i).filter((i) => !folge.value.includes(i)));
const melde = () => emit("answer", folge.value.length ? { werte: [...folge.value] } : undefined);
const waehle = () => emit("answer", wahl.value === undefined ? undefined : { werte: [wahl.value] });
const nimm = (i: number) => {
  folge.value = [...folge.value, i];
  melde();
};
const zurueck = (i: number) => {
  folge.value = folge.value.filter((x) => x !== i);
  melde();
};
const reset = () => {
  leeren();
  emit("answer", undefined);
  emit("reset");
};
const t = (schluessel: string, werte: Record<string, string> = {}) => meldung(daten, schluessel, werte);
</script>

<template>
  <div class="stil">
    <p class="frage">{{ frage(task, daten) }}</p>

    <fieldset v-if="task.modus !== 'ordnen'" class="angebote">
      <legend class="nur-vorlesen">{{ frage(task, daten) }}</legend>
      <label v-for="(o, i) in task.optionen" :key="`${seed}-${i}`" :class="{ gewaehlt: wahl === i }">
        <input v-model="wahl" type="radio" :name="`${id}-${seed}`" :value="i" @change="waehle" />
        <span v-if="wahl === i" class="pfeil" aria-hidden="true">➜</span>
        <span>{{ o }}</span>
      </label>
    </fieldset>

    <template v-else>
      <p class="titel">{{ t("satz") }}</p>
      <div class="zeile satz" aria-live="polite">
        <button
          v-for="i in folge"
          :key="`${seed}-s${i}`"
          type="button"
          :aria-label="t('entfernen', { karte: task.karten[i] ?? '' })"
          @click="zurueck(i)"
        >
          {{ task.karten[i] }}
        </button>
      </div>
      <p class="titel">{{ t("karten") }}</p>
      <div class="zeile">
        <button v-for="i in offen" :key="`${seed}-k${i}`" type="button" @click="nimm(i)">{{ task.karten[i] }}</button>
      </div>
      <div class="zeile">
        <button type="button" class="zurueck" @click="reset">{{ t("zurueck") }}</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.frage,
.titel {
  font-weight: 700;
}
.frage {
  white-space: pre-line;
}
.angebote {
  display: grid;
  gap: 0.5rem;
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
}
label {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.75rem;
  padding: 0.35rem 0.6rem;
  border: 2px solid var(--page-border);
  border-radius: 0.3rem;
  background: var(--page-background);
  cursor: pointer;
}
label.gewaehlt {
  border: 4px solid var(--page-accent);
}
label:focus-within {
  outline: 3px solid var(--page-accent);
  outline-offset: 2px;
}
input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}
.zeile {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}
.satz {
  min-height: 3rem;
  padding: 0.4rem;
  border: 2px dashed var(--page-border);
  border-radius: 0.3rem;
}
button {
  min-height: 2.75rem;
  min-width: 2.75rem;
}
.nur-vorlesen {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
