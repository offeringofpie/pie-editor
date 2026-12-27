<script setup lang="ts">
defineProps<{ value: number }>();
</script>

<template>
  <progress class="progress" :value="value" aria-label="Export progress" />
</template>

<style scoped>
.progress {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: calc(var(--space) / 2);
  border: 0;
  background: color-mix(in srgb, var(--accent) 30%, var(--ground));
  appearance: none;

  &::-webkit-progress-bar {
    background: none;
  }

  &::-webkit-progress-value {
    background: var(--accent);
  }

  &::-moz-progress-bar {
    background: var(--accent);
  }
}
</style>
