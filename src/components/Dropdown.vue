<script setup lang="ts">
import { ref } from "vue";
import Button from "./Button.vue";

defineProps<{ label: string }>();

const trigger = ref<InstanceType<typeof Button> | null>(null);
const items = ref<HTMLElement | null>(null);
const state = ref("closed");

const show = () => trigger.value!.$el.click();
const hide = () => items.value?.hidePopover();
const update = (event: ToggleEvent) => {
  state.value = event.newState;
};
</script>

<template>
  <div class="dropdown" :class="state" @mouseleave="hide">
    <Button
      ref="trigger"
      :popovertarget="label"
      popovertargetaction="show"
      @mouseenter="show"
    >
      {{ label }}
    </Button>
    <div :id="label" ref="items" class="items" popover @click="hide" @toggle="update">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.dropdown {
  &.open {
    background: var(--highlight);
  }

  .items {
    inset: auto;
    min-width: 10rem;
    margin: 0;
    padding: 0;
    border: 1px solid var(--highlight);
    border-radius: 0 0 0.5rem 0.5rem;
    background: var(--ground);
    color: inherit;
    position-area: bottom span-right;
  }
}
</style>
