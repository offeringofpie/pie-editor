<script setup lang="ts">
import { computed } from "vue";
import type { Clip } from "../lib/convert";
import Length from "./Length.vue";

const props = defineProps<{
  clip: Clip;
  duration: number;
  time: number;
  playing: boolean;
  trimming: boolean;
}>();
const emit = defineEmits<{
  toggle: [];
  seek: [seconds: number];
  start: [seconds: number];
  end: [seconds: number];
}>();

const minLength = 0.1;
const step = 0.01;

const label = computed(() => (props.playing ? "Pause" : "Play"));
const from = computed(() => `${(props.clip.start / props.duration) * 100}%`);
const to = computed(() => `${(props.clip.end / props.duration) * 100}%`);

const clamp = (event: Event, min: number, max: number) => {
  const input = event.target as HTMLInputElement;

  input.value = String(Math.min(Math.max(input.valueAsNumber, min), max));

  return input.valueAsNumber;
};

const toggle = () => emit("toggle");
const seek = (event: Event) => emit("seek", clamp(event, props.clip.start, props.clip.end));
const moveStart = (event: Event) => emit("start", clamp(event, 0, props.clip.end - minLength));
const moveEnd = (event: Event) => {
  emit("end", clamp(event, props.clip.start + minLength, props.duration));
};

const setLength = (seconds: number) => {
  const end = props.clip.start + Math.max(seconds, minLength);

  emit("end", Math.min(end, props.duration));
};
</script>

<template>
  <div class="trim">
    <button type="button" :aria-label="label" :title="label" @click="toggle">
      <svg aria-hidden="true">
        <use v-if="playing" href="#pause" />
        <use v-else href="#play" />
      </svg>
    </button>
    <fieldset aria-label="Trim">
      <input
        class="position"
        type="range"
        aria-label="Position"
        step="any"
        :max="duration"
        :value="time"
        @input="seek"
      />
      <input
        v-if="trimming"
        class="start"
        type="range"
        aria-label="Start"
        :step="step"
        :max="duration"
        :value="clip.start"
        @input="moveStart"
      />
      <input
        v-if="trimming"
        type="range"
        aria-label="End"
        :step="step"
        :max="duration"
        :value="clip.end"
        @input="moveEnd"
      />
    </fieldset>
    <Length v-if="trimming" :clip="clip" :duration="duration" @change="setLength" />
  </div>
</template>

<style scoped>
.trim {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space);
  padding: var(--space);

  .length {
    margin-left: auto;
  }

  button {
    padding: 0.5rem;
    border: 0;
    background: none;
    color: var(--accent);
    cursor: pointer;
  }

  svg {
    display: block;
    width: 1.5rem;
    height: 1.5rem;
  }

  fieldset {
    display: grid;
    flex: 1 1 10rem;
    grid-template-rows: 0.25rem;
    align-items: center;
    margin: 0 1rem;
    padding: 0;
    border: 0;
    border-radius: 1rem;
    background: color-mix(in srgb, var(--accent) 30%, var(--ground))
      linear-gradient(
        to right,
        transparent v-bind(from),
        var(--accent) v-bind(from) v-bind(to),
        transparent v-bind(to)
      );
  }

  input {
    grid-area: 1 / 1;
    width: calc(100% + 1rem);
    margin: 0;
    background: none;
    color: inherit;
    pointer-events: none;
    appearance: none;

    &.start {
      margin-left: -1rem;
    }

    &.position {
      width: calc(100% + 0.25rem);
      margin-left: -0.125rem;
      pointer-events: auto;
    }

    &:focus-visible {
      outline: none;
    }

    &::-webkit-slider-thumb {
      width: 1rem;
      height: 1rem;
      border-radius: 1rem;
      background: currentColor;
      box-shadow: 0 0 0 2px var(--ground);
      pointer-events: auto;
      appearance: none;
    }

    &::-moz-range-thumb {
      width: 1rem;
      height: 1rem;
      border: 0;
      border-radius: 1rem;
      background: currentColor;
      box-shadow: 0 0 0 2px var(--ground);
      pointer-events: auto;
    }

    &.position::-webkit-slider-thumb {
      width: 0.25rem;
      height: 1.5rem;
    }

    &.position::-moz-range-thumb {
      width: 0.25rem;
      height: 1.5rem;
    }

    &:focus-visible::-webkit-slider-thumb {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    &:focus-visible::-moz-range-thumb {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
  }
}
</style>
