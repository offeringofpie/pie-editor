import { onMounted, onUnmounted } from "vue";

const fileType = "Files";

export const useDrop = (onFiles: (files: File[]) => void): void => {
  const over = (event: DragEvent) => {
    if (!event.dataTransfer?.types.includes(fileType)) {
      return;
    }

    event.preventDefault();
  };

  const drop = (event: DragEvent) => {
    const files = [...(event.dataTransfer?.files ?? [])];

    if (files.length === 0) {
      return;
    }

    event.preventDefault();
    onFiles(files);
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
