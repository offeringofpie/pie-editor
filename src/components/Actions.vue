<script setup lang="ts">
import { computed } from "vue";
import { useExport } from "../composables/useExport";
import { type Clip } from "../lib/convert";
import Progress from "./Progress.vue";

const props = defineProps<{ file: File; clip: Clip }>();
const emit = defineEmits<{ close: [] }>();

const { state, start } = useExport(props.file, props.clip);

const running = computed(() => state.value.kind === "running");
const progress = computed(() => (state.value.kind === "running" ? state.value.progress : 0));

const message = computed(() => {
  switch (state.value.kind) {
    case "idle":
    case "running":
      return "";
    case "done":
      return state.value.lostAudio ? "Exported without sound: this browser can't convert it" : "";
    case "error":
      return `Export failed: ${state.value.message}`;
    default: {
      const _exhaustive: never = state.value;
      throw new Error(`Unhandled state: ${_exhaustive}`);
    }
  }
});

const close = () => emit("close");
</script>

<template>
  <div class="actions">
    <Progress v-if="running" :value="progress" />
    <div class="buttons">
      <button type="button" aria-label="Export" title="Export" :disabled="running" @click="start">
        <svg aria-hidden="true"><use href="#save" /></svg>
      </button>
      <button type="button" aria-label="Close" title="Close" @click="close">
        <svg aria-hidden="true"><use href="#close" /></svg>
      </button>
    </div>
    <p v-if="message" role="alert">{{ message }}</p>
  </div>
</template>

<style scoped>
.actions {
  position: fixed;
  top: var(--space);
  right: var(--space);
  display: grid;
  justify-items: end;
  gap: 0.5rem;
  max-width: min(24rem, 100% - 2rem);

  .buttons {
    display: flex;
    gap: calc(var(--space) / 16);
    overflow: hidden;
    border-radius: 0.5rem;
  }

  button {
    padding: 0.5rem;
    border: 0;
    background: var(--accent);
    color: var(--ground);
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid;
      outline-offset: -4px;
    }

    &:disabled {
      opacity: 0.5;
      cursor: progress;
    }
  }

  svg {
    display: block;
    width: 1.5rem;
    height: 1.5rem;
  }

  p {
    margin: 0;
    padding: 0.5rem 1rem;
    background: var(--ground);
    color: var(--danger);
    overflow-wrap: anywhere;
  }
}
</style>
