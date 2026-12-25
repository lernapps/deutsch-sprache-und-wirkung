<!--
  Sachebene und Beziehungsebene (eigene Komponente dieser App, lernapps/apps#1501). Nur die Eingabe: „Prüfen“,
  Rückmeldung und „Lösung zeigen“ zeichnet die Runtime. Gewählt heißt Rahmen und „➜“.
-->
<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";
import { generate, type Answer } from "./ZweiEbenen.ts";
import { text } from "./Zufall.ts";

const props = defineProps<{
  /** Die Fälle (src/data/). */
  faelle: {
    id: string;
    situation: string;
    satz: string;
    sach: string[];
    beziehung: string[];
    signal: string;
  }[];
  /** Die Texte der App (src/data/meldungen.yaml). */
  texte: { id: string; text: string }[];
  seed: number;
  checked?: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();
const id = useId();

const task = computed(() => generate(props.seed, props));
const wahl = ref<(number | undefined)[]>([undefined, undefined]);
watch(
  () => props.seed,
  () => (wahl.value = [undefined, undefined]),
);

const melde = () => {
  const [s, b] = wahl.value;
  emit("answer", s === undefined || b === undefined ? undefined : { werte: [s, b] });
};
const gruppen = computed(() => [
  { titel: text(props.texte, "ebenen.sachebene"), liste: task.value.sach },
  { titel: text(props.texte, "ebenen.beziehungsebene"), liste: task.value.beziehung },
]);
</script>

<template>
  <div class="ebenen">
    <p>{{ task.situation }}</p>
    <p class="satz">„{{ task.satz }}“</p>
    <fieldset v-for="(g, k) in gruppen" :key="`${seed}-${k}`">
      <legend>{{ g.titel }}</legend>
      <label v-for="(o, i) in g.liste" :key="i" :class="{ gewaehlt: wahl[k] === i }">
        <input v-model="wahl[k]" type="radio" :name="`${id}-${seed}-${k}`" :value="i" @change="melde" />
        <span v-if="wahl[k] === i" aria-hidden="true">➜</span>
        <span>{{ o }}</span>
      </label>
    </fieldset>
  </div>
</template>

<style scoped>
.satz {
  font-weight: 700;
  font-size: 1.1rem;
}
fieldset {
  display: grid;
  gap: 0.5rem;
  border: 0;
  margin: 0 0 0.75rem;
  padding: 0;
  min-width: 0;
}
legend {
  font-weight: 700;
  margin-bottom: 0.35rem;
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
</style>
