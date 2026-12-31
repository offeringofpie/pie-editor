import { onUnmounted, ref, type Ref } from "vue";
import type { Clip } from "../lib/convert";
import { save } from "../lib/save";

type State =
  | { kind: "idle" }
  | { kind: "running"; progress: number }
  | { kind: "done"; lostAudio: boolean }
  | { kind: "error"; message: string };

type Export = {
  state: Ref<State>;
  start: () => Promise<void>;
};

export const useExport = (file: File, clips: Ref<Clip[]>): Export => {
  const state = ref<State>({ kind: "idle" });
  const controller = new AbortController();

  const onProgress = (progress: number) => {
    state.value = { kind: "running", progress };
  };

  const render = async (parts: Clip[]) => {
    const options = { signal: controller.signal, onProgress };

    if (parts.length > 1) {
      const { join } = await import("../lib/join");

      return join(file, { ...options, clips: parts });
    }

    const { convert } = await import("../lib/convert");

    return convert(file, { ...options, clip: parts[0] });
  };

  const start = async () => {
    if (state.value.kind === "running") {
      return;
    }

    onProgress(0);

    try {
      const { blob, lostAudio } = await render(clips.value.map((clip) => ({ ...clip })));

      await save(blob, file.name.replace(/\.[^.]+$/, ""));
      state.value = { kind: "done", lostAudio };
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        state.value = { kind: "idle" };
        return;
      }

      state.value = { kind: "error", message: (error as Error).message };
    }
  };

  onUnmounted(() => controller.abort());

  return { state, start };
};
