<script setup lang="ts">
import type { Clip } from "../lib/convert";

const props = defineProps<{ clip: Clip; duration: number }>();
const emit = defineEmits<{ start: [seconds: number]; end: [seconds: number] }>();

const minLength = 0.1;
const step = 0.01;

const moveStart = (event: Event) => {
  const input = event.target as HTMLInputElement;

  input.value = String(Math.min(input.valueAsNumber, props.clip.end - minLength));
  emit("start", input.valueAsNumber);
};

const moveEnd = (event: Event) => {
  const input = event.target as HTMLInputElement;

  input.value = String(Math.max(input.valueAsNumber, props.clip.start + minLength));
  emit("end", input.valueAsNumber);
};
</script>

<template>
  <fieldset class="trim">
    <legend>Trim</legend>
    <label>
      Start
      <input type="range" :step="step" :max="duration" :value="clip.start" @input="moveStart" />
    </label>
    <label>
      End
      <input type="range" :step="step" :max="duration" :value="clip.end" @input="moveEnd" />
    </label>
  </fieldset>
</template>

<style scoped>
.trim {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.5rem var(--space);
  margin: 0;
  padding: var(--space);
  border: 0;
  accent-color: var(--accent);

  legend {
    padding: 0;
  }

  label {
    display: contents;
  }
}
</style>
