<script setup lang="ts">
import { computed, ref } from "vue";
import type { Clip } from "../lib/convert";
import Length from "./Length.vue";

const props = defineProps<{ clip: Clip; index: number; selected: number; scale: number }>();
const emit = defineEmits<{
  select: [index: number];
  move: [index: number];
  resize: [seconds: number];
}>();

const over = ref(false);

const number = computed(() => props.index + 1);
const length = computed(() => props.clip.end - props.clip.start);
const width = computed(() => `${(length.value / props.scale) * 100}%`);
const active = computed(() => props.index === props.selected);

const state = computed(() => {
  if (active.value) {
    return "active";
  }

  if (!over.value) {
    return "";
  }

  return props.index < props.selected ? "before" : "after";
});

const select = () => emit("select", props.index);
const resize = (seconds: number) => emit("resize", seconds);

const drag = (event: DragEvent) => {
  event.dataTransfer!.setData("clip", String(props.index));
  select();
};

const enter = (event: DragEvent) => {
  over.value = event.dataTransfer!.types.includes("clip");
};

const leave = () => {
  over.value = false;
};

const drop = () => {
  if (over.value) {
    emit("move", props.index);
  }

  leave();
};
</script>

<template>
  <li
    class="block"
    :class="state"
    :aria-current="active"
    draggable="true"
    @dragstart="drag"
    @dragenter="enter"
    @dragover.prevent
    @dragleave="leave"
    @drop="drop"
  >
    <span class="label">
      <b>{{ number }}</b>
      <Length :clip="clip" @focus="select" @change="resize" />
    </span>
  </li>
</template>

<style scoped>
.block {
  flex: 0 0 v-bind(width);
  min-width: 0;
  overflow: clip;
  border: 1px solid var(--ground);
  border-radius: calc(var(--space) / 4);
  background: var(--highlight);
  cursor: grab;

  &.active {
    border-color: var(--accent);
    border-radius: 0;
    background: color-mix(in srgb, var(--accent) 45%, var(--ground));
  }

  &.before {
    box-shadow: inset calc(var(--space) / 4) 0 var(--accent);
  }

  &.after {
    box-shadow: inset calc(var(--space) / -4) 0 var(--accent);
  }

  .label {
    display: flex;
    align-items: center;
    gap: calc(var(--space) / 2);
    height: 100%;
    padding: 0 calc(var(--space) / 2);
    white-space: nowrap;
    pointer-events: none;
  }
}
</style>
