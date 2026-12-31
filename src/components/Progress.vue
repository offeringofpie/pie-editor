<script setup lang="ts">
defineProps<{ value: number; label: string }>();
</script>

<template>
  <progress class="progress" :value="value" :aria-label="label" />
</template>

<style scoped>
.progress {
  width: 100%;
  height: 0.5rem;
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
