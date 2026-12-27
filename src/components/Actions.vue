<script setup lang="ts">
import { computed } from "vue";
import { useExport } from "../composables/useExport";
import Progress from "./Progress.vue";

const props = defineProps<{ file: File }>();
const emit = defineEmits<{ close: [] }>();

const { state, start } = useExport(props.file);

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
  gap: calc(var(--space) / 2);
  max-width: min(24rem, 100% - 2 * var(--space));

  .buttons {
    display: flex;
    gap: calc(var(--space) / 16);
    overflow: hidden;
    border-radius: calc(var(--space) / 2);
  }

  button {
    padding: calc(var(--space) / 2);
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
    width: calc(1.5 * var(--space));
    height: calc(1.5 * var(--space));
  }

  p {
    margin: 0;
    padding: calc(var(--space) / 2) var(--space);
    background: var(--ground);
    color: var(--danger);
    overflow-wrap: anywhere;
  }
}
</style>
