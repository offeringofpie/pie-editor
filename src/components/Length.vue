<script setup lang="ts">
import { computed } from "vue";
import type { Clip } from "../lib/convert";
import { format, parse } from "../lib/time";

const props = defineProps<{ clip: Clip }>();
const emit = defineEmits<{ change: [seconds: number] }>();

const length = computed(() => format(props.clip.end - props.clip.start));

const enter = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const seconds = parse(input.value);

  if (seconds > 0) {
    emit("change", seconds);
  }

  input.value = length.value;
  input.blur();
};
</script>

<template>
  <input
    class="length"
    type="text"
    inputmode="numeric"
    autocomplete="off"
    aria-label="Length"
    title="Length"
    :value="length"
    @click.stop
    @keydown.stop
    @change="enter"
  />
</template>

<style scoped>
.length {
  flex: none;
  width: calc(var(--space) * 5);
  margin: 0;
  padding: calc(var(--space) / 4) 0;
  border: 0;
  border-radius: calc(var(--space) / 4);
  background: none;
  color: inherit;
  font: inherit;
  text-align: center;
  pointer-events: auto;
  appearance: none;

  &:hover {
    background: color-mix(in srgb, var(--accent) 15%, var(--ground));
  }

  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
  }
}
</style>
