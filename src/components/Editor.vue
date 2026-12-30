<script setup lang="ts">
import { computed } from "vue";
import { useDrop } from "../composables/useDrop";
import { useVideo } from "../composables/useVideo";
import Drop from "./Drop.vue";
import Player from "./Player.vue";

const { state, open, close, fail } = useVideo();
useDrop(open);

const video = computed(() => (state.value.kind === "ready" ? state.value : null));
const error = computed(() => {
  return state.value.kind === "error"
    ? `Can't open ${state.value.name}..`
    : "";
});
</script>

<template>
  <main class="editor">
    <Player
      v-if="video"
      :key="video.url"
      :file="video.file"
      :url="video.url"
      @open="open"
      @close="close"
      @fail="fail"
    />
    <Drop v-else :error="error" @select="open" />
  </main>
</template>

<style scoped>
.editor {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  height: 100dvh;
}
</style>
