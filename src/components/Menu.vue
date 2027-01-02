<script setup lang="ts">
import { computed } from "vue";
import Button from "./Button.vue";

const props = defineProps<{ name: string; status: "ready" | "exporting" }>();
const emit = defineEmits<{ rename: [name: string]; close: []; export: [] }>();

const locked = computed(() => props.status === "exporting");

const rename = (event: Event) => {
  const input = event.target as HTMLInputElement;

  input.value = input.value.trim().replace(/\.mp4$/i, "") || props.name;
  emit("rename", input.value);
  input.blur();
};

const close = () => emit("close");
const save = () => emit("export");
</script>

<template>
  <div class="menu">
    <input
      type="text"
      autocomplete="off"
      spellcheck="false"
      aria-label="File name"
      title="File name"
      :value="name"
      @change="rename"
    />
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
  padding-bottom: calc(var(--space) / 2);

  input {
    flex: 0 1 calc(var(--space) * 20);
    min-width: 0;
    margin: 0 auto 0 0;
    padding: calc(var(--space) / 2) var(--space);
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-overflow: ellipsis;
    appearance: none;

    &:hover {
      background: var(--highlight);
    }

    &:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: -4px;
    }
  }

  button {
    width: auto;
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
}
</style>
