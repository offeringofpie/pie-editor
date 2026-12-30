import { onMounted, onUnmounted } from "vue";

export const useKey = (key: string, action: () => void): void => {
  const press = (event: KeyboardEvent) => {
    const typing = event.target instanceof HTMLInputElement && event.target.type === "text";

    if (event.key.toLowerCase() !== key || event.metaKey || event.ctrlKey || typing) {
      return;
    }

    action();
  };

  onMounted(() => window.addEventListener("keydown", press));
  onUnmounted(() => window.removeEventListener("keydown", press));
};
