import { onMounted, onUnmounted } from "vue";

const fileType = "Files";

export const useDrop = (onFile: (file: File) => void): void => {
  const over = (event: DragEvent) => {
    if (!event.dataTransfer?.types.includes(fileType)) {
      return;
    }

    event.preventDefault();
  };

  const drop = (event: DragEvent) => {
    const file = event.dataTransfer?.files[0];

    if (!file) {
      return;
    }

    event.preventDefault();
    onFile(file);
  };

  onMounted(() => {
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
  });

  onUnmounted(() => {
    window.removeEventListener("dragover", over);
    window.removeEventListener("drop", drop);
  });
};
