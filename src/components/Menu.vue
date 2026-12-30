<script setup lang="ts">
import { computed, ref } from "vue";
import Button from "./Button.vue";
import Dropdown from "./Dropdown.vue";
import Picker from "./Picker.vue";

const props = defineProps<{ status: "ready" | "exporting"; trimming: boolean }>();
const emit = defineEmits<{ open: [file: File]; close: []; trim: []; export: [] }>();

const picker = ref<InstanceType<typeof Picker> | null>(null);

const locked = computed(() => props.status === "exporting");

const browse = () => picker.value!.$el.click();
const open = (file: File) => emit("open", file);
const close = () => emit("close");
const trim = () => emit("trim");
const save = () => emit("export");
</script>

<template>
  <div class="menu">
    <Dropdown label="File">
      <Button @click="browse">Open</Button>
      <Button @click="close">Close</Button>
    </Dropdown>
    <Dropdown label="Edit">
      <Button :aria-pressed="trimming" @click="trim">Trim</Button>
    </Dropdown>
    <Button class="export" :disabled="locked" @click="save">
      <svg aria-hidden="true"><use href="#save" /></svg>
      Export
    </Button>
    <Picker ref="picker" hidden @select="open" />
  </div>
</template>

<style scoped>
.menu {
  display: flex;
  padding-bottom: calc(var(--space) / 2);

  .export {
    width: auto;
    margin-left: auto;
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
}
</style>
