<script setup lang="ts">
defineProps<{ url: string }>();
const emit = defineEmits<{ fail: [] }>();

const fail = () => emit("fail");
</script>

<template>
  <video class="player" :src="url" controls playsinline @error="fail" />
</template>

<style scoped>
.player {
  display: block;
  width: 100%;
  height: 100%;
  outline-offset: -2px;
}
</style>
