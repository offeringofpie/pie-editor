<template>
  <button type="button" class="button">
    <slot />
  </button>
</template>

<style scoped>
.button {
  display: flex;
  align-items: center;
  gap: calc(var(--space) / 2);
  width: 100%;
  padding: calc(var(--space) / 2) var(--space);
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;

  &:enabled:hover {
    background: var(--highlight);
  }

  &:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -4px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
}
</style>
