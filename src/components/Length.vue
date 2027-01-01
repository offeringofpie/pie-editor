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
  </div>
</template>

<style scoped>
.length {
  display: flex;
  align-items: center;
  border-radius: 0.5rem;
  background: color-mix(in srgb, var(--accent) 15%, var(--ground));

  input {
    width: 6rem;
    height: 2.5rem;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: inherit;
    background: none;
    color: inherit;
    font: inherit;
    text-align: center;
    appearance: none;

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: -2px;
    }
  }
}
</style>
