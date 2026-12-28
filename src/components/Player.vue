<script setup lang="ts">
import { ref } from "vue";
import { useTrim } from "../composables/useTrim";
import Actions from "./Actions.vue";
import Trim from "./Trim.vue";

defineProps<{ file: File; url: string }>();
const emit = defineEmits<{ close: []; fail: [] }>();

const video = ref<HTMLVideoElement | null>(null);
const { clip, duration, load, play, setStart, setEnd } = useTrim(video);

const close = () => emit("close");
const fail = () => emit("fail");
</script>

<template>
  <video
    ref="video"
    class="player"
    :src="url"
    controls
    playsinline
    @loadedmetadata="load"
    @play="play"
    @error="fail"
  />
  <Actions :file="file" :clip="clip" @close="close" />
  <Trim v-if="duration" :clip="clip" :duration="duration" @start="setStart" @end="setEnd" />
</template>

<style scoped>
.player {
  width: 100%;
  height: 100%;
  outline-offset: -2px;
}
</style>
