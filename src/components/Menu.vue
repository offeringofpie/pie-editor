<script setup lang="ts">
import { computed } from "vue";
import Button from "./Button.vue";

const props = defineProps<{ status: "ready" | "exporting" }>();
const emit = defineEmits<{ close: []; export: [] }>();

const locked = computed(() => props.status === "exporting");

const close = () => emit("close");
const save = () => emit("export");
</script>

<template>
  <div class="menu">
    <Button :disabled="locked" @click="save">
      <svg aria-hidden="true"><use href="#save" /></svg>
      Export
    </Button>
    <Button aria-label="Close video" title="Close video" @click="close">
      <svg aria-hidden="true"><use href="#close" /></svg>
    </Button>
  </div>
</template>

<style scoped>
.menu {
  display: flex;
  justify-content: flex-end;
  padding-bottom: calc(var(--space) / 2);

  button {
    width: auto;
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
}
</style>
