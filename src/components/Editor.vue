<script setup lang="ts">
import { computed } from "vue";
import { useDrop } from "../composables/useDrop";
import { useVideo } from "../composables/useVideo";
import Actions from "./Actions.vue";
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
    <template v-if="video">
      <Player :url="video.url" @fail="fail" />
      <Actions :key="video.url" :file="video.file" @close="close" />
    </template>
    <Drop v-else :error="error" @select="open" />
  </main>
</template>

<style scoped>
.editor {
  height: 100dvh;
}
</style>
