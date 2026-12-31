<script setup lang="ts">
import Picker from "./Picker.vue";

defineProps<{ error: string }>();
const emit = defineEmits<{ select: [files: File[]] }>();

const select = (files: File[]) => emit("select", files);
</script>

<template>
  <label class="drop">
    <Picker @select="select" />
    <span class="title">Click or drop here</span>
    <span class="error" role="alert">{{ error }}</span>
  </label>
</template>

<style scoped>
.drop {
  display: grid;
  place-content: center;
  gap: var(--space);
  min-height: 100vh;
  padding: var(--space);
  text-align: center;
  cursor: pointer;

  &:has(:focus-visible) {
    outline: 2px solid;
    outline-offset: -2px;
  }

  input {
    position: absolute;
    inset: 0;
    opacity: 0;
    pointer-events: none;
  }

  .title {
    color: var(--accent);
    font: var(--title);
    text-wrap: balance;
  }

  .error {
    color: var(--danger);
    overflow-wrap: anywhere;
  }
}
</style>
