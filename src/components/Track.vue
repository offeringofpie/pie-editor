<script setup lang="ts">
import { computed, ref } from "vue";
import { useKey } from "../composables/useKey";
import { minimum } from "../composables/useTrim";
import type { Clip } from "../lib/convert";
import { sum } from "../lib/time";
import Block from "./Block.vue";
import Length from "./Length.vue";

const props = defineProps<{
  clips: Clip[];
  selected: number;
  duration: number;
  time: number;
  playing: boolean;
  splittable: boolean;
}>();
const emit = defineEmits<{
  toggle: [];
  split: [];
  remove: [];
  scrub: [seconds: number];
  start: [seconds: number];
  end: [seconds: number];
  select: [index: number];
  move: [index: number];
}>();

const grip = ref<{ start: number; scale: number } | null>(null);

const label = computed(() => (props.playing ? "Pause" : "Play"));
const uncuttable = computed(() => !props.splittable);
const single = computed(() => props.clips.length === 1);
const clip = computed(() => props.clips[props.selected]);
const total = computed(() => sum(props.clips));
const offset = computed(() => sum(props.clips.slice(0, props.selected)));

const scale = computed(() => grip.value?.scale ?? Math.max(props.duration, total.value));
const lead = computed(() => (grip.value ? clip.value.start - grip.value.start : 0));
const position = computed(() => offset.value + lead.value + props.time - clip.value.start);

const percent = (seconds: number) => `${(seconds / scale.value) * 100}%`;
const gap = computed(() => percent(Math.max(lead.value, -offset.value)));
const left = computed(() => percent(offset.value + lead.value - clip.value.start));
const width = computed(() => percent(props.duration));

const release = () => {
  grip.value = null;
};

const grab = () => {
  grip.value = { start: clip.value.start, scale: scale.value };
  window.addEventListener("pointerup", release, { once: true });
};

const clamp = (event: Event, min: number, max: number) => {
  const input = event.target as HTMLInputElement;

  input.value = String(Math.min(Math.max(input.valueAsNumber, min), max));

  return input.valueAsNumber;
};

const scrub = (event: Event) => emit("scrub", clamp(event, 0, total.value));
const start = (event: Event) => emit("start", clamp(event, 0, clip.value.end - minimum));
const end = (event: Event) => {
  emit("end", clamp(event, clip.value.start + minimum, props.duration));
};

const point = (event: MouseEvent) => {
  const rail = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const seconds = ((event.clientX - rail.left) / rail.width) * scale.value;

  emit("scrub", Math.min(seconds, total.value));
};

const resize = (seconds: number) => {
  const stop = clip.value.start + Math.max(seconds, minimum);

  emit("end", Math.min(stop, props.duration));
};

const shift = (distance: number) => {
  const index = props.selected + distance;

  if (index >= 0 && index < props.clips.length) {
    emit("move", index);
  }
};

const back = () => shift(-1);
const forward = () => shift(1);
const toggle = () => emit("toggle");
const split = () => emit("split");
const remove = () => emit("remove");
const select = (index: number) => emit("select", index);
const move = (index: number) => emit("move", index);

useKey("s", split);
</script>

<template>
  <div class="track">
    <button type="button" :aria-label="label" :title="label" @click="toggle">
      <svg aria-hidden="true">
        <use v-if="playing" href="#pause" />
        <use v-else href="#play" />
      </svg>
    </button>
    <button
      type="button"
      aria-label="Cut"
      title="Cut at playhead (S)"
      :disabled="uncuttable"
      @click="split"
    >
      <svg aria-hidden="true"><use href="#cut" /></svg>
    </button>
    <button
      type="button"
      aria-label="Remove clip"
      title="Remove clip"
      :disabled="single"
      @click="remove"
    >
      <svg aria-hidden="true"><use href="#remove" /></svg>
    </button>
    <fieldset
      aria-label="Track"
      @keydown.alt.left.prevent="back"
      @keydown.alt.right.prevent="forward"
    >
      <ol @click="point">
        <Block
          v-for="(item, index) in clips"
          :key="index"
          :clip="item"
          :index="index"
          :selected="selected"
          :scale="scale"
          @select="select"
          @move="move"
        />
      </ol>
      <input
        class="position"
        type="range"
        aria-label="Position"
        step="any"
        :max="scale"
        :value="position"
        @input="scrub"
      />
      <input
        class="start"
        type="range"
        aria-label="Start"
        step="0.01"
        :max="duration"
        :value="clip.start"
        @pointerdown="grab"
        @input="start"
      />
      <input
        class="end"
        type="range"
        aria-label="End"
        step="0.01"
        :max="duration"
        :value="clip.end"
        @pointerdown="grab"
        @input="end"
      />
    </fieldset>
    <Length :clip="clip" :duration="duration" @change="resize" />
  </div>
</template>

<style scoped>
.track {
  --height: calc(var(--space) * 3);

  display: flex;
  flex-wrap: wrap;
  align-items: center;
  padding: var(--space);

  .length {
    margin-left: auto;
  }

  button {
    padding: calc(var(--space) / 2);
    border: 0;
    background: none;
    color: var(--accent);
    cursor: pointer;

    &:disabled {
      opacity: 0.3;
      cursor: default;
    }
  }

  svg {
    display: block;
    width: calc(var(--space) * 1.5);
    height: calc(var(--space) * 1.5);
  }

  fieldset {
    display: grid;
    flex: 1 0 100%;
    grid-template-columns: minmax(0, 1fr);
    order: -1;
    align-items: center;
    margin: 0;
    padding: calc(var(--space) / 2) var(--space);
    border: 0;
    overflow: clip;

    &:has(input:active) ol {
      pointer-events: none;
    }

    @media (min-width: 48rem) {
      flex: 1 1 0;
      order: 0;
      margin: 0 calc(var(--space) / 2);
    }
  }

  ol {
    display: flex;
    grid-area: 1 / 1;
    height: var(--height);
    margin: 0;
    padding: 0;
    background: color-mix(in srgb, var(--accent) 10%, var(--ground));
    list-style: none;
  }

  .active {
    margin-left: v-bind(gap);
  }

  input {
    --thumb: var(--space);
    --tall: var(--height);
    --bar: linear-gradient(var(--ground) 0 0) center / 2px 40% no-repeat var(--accent);

    grid-area: 1 / 1;
    width: calc(v-bind(width) + var(--thumb));
    margin: 0 0 0 v-bind(left);
    background: none;
    color: inherit;
    pointer-events: none;
    appearance: none;

    &.start {
      --round: calc(var(--space) / 2) 0 0 calc(var(--space) / 2);

      margin-left: calc(v-bind(left) - var(--thumb));
    }

    &.end {
      --round: 0 calc(var(--space) / 2) calc(var(--space) / 2) 0;
    }

    &.position {
      --bar: linear-gradient(currentColor 0 0) center / 2px 100% no-repeat;
      --tall: calc(var(--height) + var(--space));

      width: calc(100% + var(--thumb));
      margin-left: calc(var(--thumb) / -2);
    }

    &:focus-visible {
      outline: none;
    }

    &::-webkit-slider-thumb {
      width: var(--thumb);
      height: var(--tall);
      border-radius: var(--round);
      background: var(--bar);
      cursor: ew-resize;
      pointer-events: auto;
      appearance: none;
    }

    &::-moz-range-thumb {
      width: var(--thumb);
      height: var(--tall);
      border: 0;
      border-radius: var(--round);
      background: var(--bar);
      cursor: ew-resize;
      pointer-events: auto;
    }

    &:focus-visible::-webkit-slider-thumb {
      outline: 2px solid currentColor;
    }

    &:focus-visible::-moz-range-thumb {
      outline: 2px solid currentColor;
    }
  }
}
</style>
