import { onUnmounted, ref, type Ref } from "vue";
import type { Clip } from "../lib/convert";
import { save } from "../lib/save";

const abortError = "AbortError";

type State =
  | { kind: "idle" }
  | { kind: "running"; progress: number }
  | { kind: "done"; lostAudio: boolean }
  | { kind: "error"; message: string };

type Export = {
  state: Ref<State>;
  start: () => Promise<void>;
};

export const useExport = (file: File, clip: Clip): Export => {
  const state = ref<State>({ kind: "idle" });
  const controller = new AbortController();

  const onProgress = (progress: number) => {
    state.value = { kind: "running", progress };
  };

  const start = async () => {
    onProgress(0);

    try {
      const { convert } = await import("../lib/convert");
      const { blob, lostAudio } = await convert(file, {
        clip: { ...clip },
        signal: controller.signal,
        onProgress,
      });

      await save(blob, file.name.replace(/\.[^.]+$/, ""));
      state.value = { kind: "done", lostAudio };
    } catch (error) {
      if (error instanceof DOMException && error.name === abortError) {
        state.value = { kind: "idle" };
        return;
      }

      state.value = { kind: "error", message: (error as Error).message };
    }
  };

  onUnmounted(() => controller.abort());

  return { state, start };
};
