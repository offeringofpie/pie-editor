import { onMounted, onUnmounted } from "vue";

export const useKeys = (actions: Record<string, () => void>): void => {
  const press = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement;
    const typing = target.matches("input[type=text]");
    const pressing = event.key === " " && target.matches("button, select");

    if (event.altKey || typing || pressing) {
      return;
    }

    const command = event.metaKey || event.ctrlKey ? "mod+" : "";
    const shift = event.shiftKey ? "shift+" : "";
    const action = actions[command + shift + event.key.toLowerCase()];

    if (!action) {
      return;
    }

    event.preventDefault();

    const held = event.repeat && !event.key.startsWith("Arrow");

    if (!held) {
      action();
    }
  };

  const blur = (event: MouseEvent) => {
    const clicked = event.detail > 0;

    if (clicked) {
      (event.target as HTMLElement).closest("button")?.blur();
    }
  };

  onMounted(() => {
    window.addEventListener("keydown", press);
    window.addEventListener("click", blur);
  });

  onUnmounted(() => {
    window.removeEventListener("keydown", press);
    window.removeEventListener("click", blur);
  });
};
