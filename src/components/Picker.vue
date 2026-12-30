<script setup lang="ts">
const emit = defineEmits<{ select: [file: File] }>();

const pick = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0];

  if (file) {
    emit("select", file);
  }
};
</script>

<template>
  <input type="file" accept="video/*,.mkv" @change="pick" />
</template>
