<script setup lang="ts">
const emit = defineEmits<{ select: [files: File[]] }>();

const pick = (event: Event) => {
  const files = [...((event.target as HTMLInputElement).files ?? [])];

  if (files.length > 0) {
    emit("select", files);
  }
};
</script>

<template>
  <input type="file" accept="video/*,.mkv" multiple @change="pick" />
</template>
