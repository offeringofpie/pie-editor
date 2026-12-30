<script setup lang="ts">
import { computed, ref } from "vue";
import { useExport } from "../composables/useExport";
import { useTrim } from "../composables/useTrim";
import Menu from "./Menu.vue";
import Progress from "./Progress.vue";
import Trim from "./Trim.vue";

const props = defineProps<{ file: File; url: string }>();
const emit = defineEmits<{ open: [file: File]; close: []; fail: [] }>();

const video = ref<HTMLVideoElement | null>(null);
const trimming = ref(false);
const { clip, duration, time, playing, load, play, pause, toggle, seek, setStart, setEnd } =
  useTrim(video);
const { state, start } = useExport(props.file, clip);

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

const toggleTrim = () => {
  trimming.value = !trimming.value;
};

const open = (file: File) => emit("open", file);
const close = () => emit("close");
const fail = () => emit("fail");
</script>

<template>
  <header class="header">
    <Menu
      :status="status"
      :trimming="trimming"
      @open="open"
      @close="close"
      @trim="toggleTrim"
      @export="start"
    />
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
    @click="toggle"
    @error="fail"
  />
  <Trim
    v-if="duration"
    :clip="clip"
    :duration="duration"
    :time="time"
    :playing="playing"
    :trimming="trimming"
    @toggle="toggle"
    @seek="seek"
    @start="setStart"
    @end="setEnd"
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
