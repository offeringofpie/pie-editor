<script setup lang="ts">
import { computed } from "vue";
import type { Clip } from "../lib/convert";
import { format, parse } from "../lib/time";

const props = defineProps<{ clip: Clip; duration: number }>();
const emit = defineEmits<{ change: [seconds: number] }>();

const lengths = [5, 10, 15, 30, 60];

const length = computed(() => format(props.clip.end - props.clip.start));
const presets = computed(() => {
  return lengths.map((seconds) => {
    return { seconds, label: `${seconds}s`, disabled: seconds > props.duration };
  });
});

const enter = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const seconds = parse(input.value);

  if (seconds > 0) {
    emit("change", seconds);
  }

  input.value = length.value;
  input.blur();
};

const pick = (event: Event) => {
  const select = event.target as HTMLSelectElement;

  emit("change", Number(select.value));
  select.value = "";
  select.blur();
};
</script>

<template>
  <div class="length">
    <input
      type="text"
      inputmode="numeric"
      autocomplete="off"
      aria-label="Length"
      title="Length"
      :value="length"
      @change="enter"
    />
    <select aria-label="Length presets" title="Length presets" @change="pick">
      <option value="" hidden></option>
      <option
        v-for="preset in presets"
        :key="preset.seconds"
        :value="preset.seconds"
        :disabled="preset.disabled"
      >
        {{ preset.label }}
      </option>
    </select>
    <svg aria-hidden="true"><use href="#chevron" /></svg>
  </div>
</template>

<style scoped>
.length {
  display: flex;
  align-items: center;
  border-radius: 0.5rem;
  background: color-mix(in srgb, var(--accent) 15%, var(--ground));

  input,
  select {
    height: 2.5rem;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: inherit;
    background: none;
    color: inherit;
    font: inherit;
    appearance: none;

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: -2px;
    }
  }

  input {
    width: 6rem;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  select {
    width: 2rem;
    cursor: pointer;
  }

  svg {
    width: 1rem;
    height: 1rem;
    margin: 0 calc(var(--space) / 2) 0 calc(var(--space) * -1.5);
    color: var(--accent);
    pointer-events: none;
  }
}
</style>
