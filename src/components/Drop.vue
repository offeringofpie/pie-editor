<script setup lang="ts">
defineProps<{ error: string }>();
const emit = defineEmits<{ select: [file: File] }>();

const pick = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0];

  if (file) {
    emit("select", file);
  }
};
</script>

<template>
  <label class="drop">
    <input type="file" accept="video/*,.mkv" @change="pick" />
    <span class="title">Click or drop here</span>
    <span class="error" role="alert">{{ error }}</span>
  </label>
</template>

<style scoped>
.drop {
  display: grid;
  place-content: center;
  gap: var(--space);
  height: 100%;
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
