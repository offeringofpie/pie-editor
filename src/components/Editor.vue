<script setup lang="ts">
import { useDrop } from "../composables/useDrop";
import { useVideo } from "../composables/useVideo";
import Drop from "./Drop.vue";
import Player from "./Player.vue";

const { sources, error, open, close, fail } = useVideo();
useDrop(open);
</script>

<template>
  <main class="editor">
    <Player
      v-if="sources.length"
      :sources="sources"
      :error="error"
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
