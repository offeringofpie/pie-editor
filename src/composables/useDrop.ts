import { onMounted, onUnmounted, ref, type Ref } from "vue";

export const useDrop = (onFile: (file: File) => void): Ref<boolean> => {
  const dragging = ref(false);

  const over = (event: DragEvent) => {
    if (!event.dataTransfer?.types.includes("Files")) {
      return;
    }

    event.preventDefault();
    dragging.value = true;
  };

  const leave = (event: DragEvent) => {
    if (!event.relatedTarget) {
      dragging.value = false;
    }
  };

  const drop = (event: DragEvent) => {
    const file = event.dataTransfer?.files[0];
    dragging.value = false;

    if (!file) {
      return;
    }

    event.preventDefault();
    onFile(file);
  };

  onMounted(() => {
    window.addEventListener("dragover", over);
    window.addEventListener("dragleave", leave);
    window.addEventListener("drop", drop);
  });

  onUnmounted(() => {
    window.removeEventListener("dragover", over);
    window.removeEventListener("dragleave", leave);
    window.removeEventListener("drop", drop);
  });

  return dragging;
};
