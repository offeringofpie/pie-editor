<script setup lang="ts">
import { computed } from "vue";
import { useDrop } from "../composables/useDrop";
import { useVideo } from "../composables/useVideo";
import Drop from "./Drop.vue";
import Player from "./Player.vue";

const { state, open, fail } = useVideo();
const dragging = useDrop(open);

const video = computed(() => (state.value.kind === "ready" ? state.value : null));
const error = computed(() => {
  return state.value.kind === "error"
    ? `Can't open ${state.value.name}..`
    : "";
});
</script>

<template>
  <main class="editor">
    <Player v-if="video" :url="video.url" @fail="fail" />
    <Drop v-else :error="error" @select="open" />
  </main>
</template>

<style scoped>
.editor {
  height: 100dvh;

  .overlay {
    position: fixed;
    inset: 0;
    display: grid;
    place-items: center;
    border: 4px solid var(--accent);
    background: color-mix(in srgb, var(--ground) 65%, transparent);
    font: var(--title);
    pointer-events: none;
  }
}
</style>
