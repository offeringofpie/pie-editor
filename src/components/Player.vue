<script setup lang="ts">
import { computed, ref } from "vue";
import { useExport } from "../composables/useExport";
import { useKeys } from "../composables/useKeys";
import { useScan } from "../composables/useScan";
import { useTrim } from "../composables/useTrim";
import type { Source } from "../lib/source";
import Menu from "./Menu.vue";
import Progress from "./Progress.vue";
import Track from "./Track.vue";

const props = defineProps<{ sources: Source[]; error: string }>();
const emit = defineEmits<{ close: []; fail: [url: string] }>();

const videos = ref<HTMLVideoElement[]>([]);
const {
  clips,
  selected,
  splittable,
  oldest,
  newest,
  time,
  playing,
  play,
  pause,
  finish,
  toggle,
  scrub,
  step,
  setStart,
  setEnd,
  settle,
  select,
  split,
  slice,
  move,
  remove,
  undo,
  redo,
} = useTrim(videos, () => props.sources);
const { state, name, rename, start } = useExport(clips);
const { state: scan, start: detect } = useScan(clips, slice);

const running = computed(() => state.value.kind === "running");
const status = computed(() => (running.value ? "exporting" : "ready"));
const progress = computed(() => (state.value.kind === "running" ? state.value.progress : 0));

const scanning = computed(() => scan.value.kind === "running");
const scanned = computed(() => (scan.value.kind === "running" ? scan.value.progress : 0));

const screens = computed(() => {
  const { url } = clips.value[selected.value].source;

  return props.sources.map((source) => ({ url: source.url, active: source.url === url }));
});

const message = computed(() => {
  if (state.value.kind === "error") {
    return `Export failed: ${state.value.message}`;
  }

  if (state.value.kind === "done" && state.value.lostAudio) {
    return "Exported with missing sound: this browser can't convert it";
  }

  return "";
});

const outcome = computed(() => {
  if (scan.value.kind === "error") {
    return `Failed: ${scan.value.message}`;
  }

  if (scan.value.kind === "done" && !scan.value.sliced) {
    return "No scene cuts to slice";
  }

  return "";
});

const close = () => emit("close");
const fail = (event: Event) => emit("fail", (event.target as HTMLVideoElement).src);

useKeys({
  " ": toggle,
  s: detect,
  x: split,
  backspace: remove,
  delete: remove,
  arrowleft: () => step(-1),
  arrowright: () => step(1),
  "mod+z": undo,
  "mod+shift+z": redo,
  "mod+y": redo,
  "mod+s": start,
});
</script>

<template>
  <header class="header">
    <Menu :name="name" :status="status" @rename="rename" @close="close" @export="start" />
    <Progress v-if="running" class="bar" label="Export progress" :value="progress" />
    <Progress v-else-if="scanning" class="bar" label="Scan progress" :value="scanned" />
    <div class="messages" role="alert">
      <p v-if="error">{{ error }}</p>
      <p v-if="message">{{ message }}</p>
      <p v-if="outcome">{{ outcome }}</p>
    </div>
  </header>
  <div class="player">
    <video
      v-for="screen in screens"
      :key="screen.url"
      ref="videos"
      :class="{ active: screen.active }"
      :src="screen.url"
      preload="auto"
      playsinline
      @play="play"
      @pause="pause"
      @ended="finish"
      @click="toggle"
      @error="fail"
    />
  </div>
  <Track
    :clips="clips"
    :selected="selected"
    :time="time"
    :playing="playing"
    :splittable="splittable"
    :oldest="oldest"
    :newest="newest"
    @toggle="toggle"
    @split="split"
    @remove="remove"
    @undo="undo"
    @redo="redo"
    @scrub="scrub"
    @start="setStart"
    @end="setEnd"
    @settle="settle"
    @select="select"
    @move="move"
  />
</template>

<style scoped>
.header {
  position: relative;

  .bar {
    position: absolute;
    bottom: 0;
    left: 0;
  }

  .messages {
    position: absolute;
    top: 100%;
    right: 0;
    max-width: 24rem;
    background: var(--ground);
    color: var(--danger);
    overflow-wrap: anywhere;
  }

  p {
    margin: 0;
    padding: calc(var(--space) / 2) var(--space);
  }
}

.player {
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);

  video {
    grid-area: 1 / 1;
    width: 100%;
    height: 100%;
    visibility: hidden;
  }

  .active {
    visibility: visible;
  }
}
</style>
