<script setup lang="ts">
import { computed, ref } from "vue";
import { useExport } from "../composables/useExport";
import { useKeys } from "../composables/useKeys";
import { useRate } from "../composables/useRate";
import { useTrim } from "../composables/useTrim";
import Menu from "./Menu.vue";
import Progress from "./Progress.vue";
import Track from "./Track.vue";

const props = defineProps<{ file: File; url: string }>();
const emit = defineEmits<{ close: []; fail: [] }>();

const video = ref<HTMLVideoElement | null>(null);
const {
  clips,
  selected,
  splittable,
  oldest,
  newest,
  duration,
  time,
  playing,
  load,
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
  move,
  remove,
  undo,
  redo,
} = useTrim(video, useRate(props.file));
const { state, start } = useExport(props.file, clips);

const running = computed(() => state.value.kind === "running");
const status = computed(() => (running.value ? "exporting" : "ready"));
const progress = computed(() => (state.value.kind === "running" ? state.value.progress : 0));

const message = computed(() => {
  if (state.value.kind === "error") {
    return `Export failed: ${state.value.message}`;
  }

  if (state.value.kind === "done" && state.value.lostAudio) {
    return "Exported without sound: this browser can't convert it";
  }

  return "";
});

const close = () => emit("close");
const fail = () => emit("fail");

useKeys({
  " ": toggle,
  s: split,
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
    <Menu :status="status" @close="close" @export="start" />
    <Progress v-if="running" class="bar" :value="progress" />
    <p v-else-if="message" class="message" role="alert">{{ message }}</p>
  </header>
  <video
    ref="video"
    class="player"
    :src="url"
    playsinline
    @loadedmetadata="load"
    @play="play"
    @pause="pause"
    @ended="finish"
    @click="toggle"
    @error="fail"
  />
  <Track
    v-if="duration"
    :clips="clips"
    :selected="selected"
    :duration="duration"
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

  .message {
    position: absolute;
    top: 100%;
    right: 0;
    max-width: 24rem;
    margin: 0;
    padding: calc(var(--space) / 2) var(--space);
    background: var(--ground);
    color: var(--danger);
    overflow-wrap: anywhere;
  }
}

.player {
  width: 100%;
  height: 100%;
}
</style>
