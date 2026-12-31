import { onUnmounted, ref, type Ref } from "vue";
import type { Clip } from "../lib/convert";
import { scan } from "../lib/scan";

export type Cuts = Map<string, number[]>;

type State =
  | { kind: "idle" }
  | { kind: "running"; progress: number }
  | { kind: "done"; sliced: boolean }
  | { kind: "error"; message: string };

type Scan = {
  state: Ref<State>;
  start: () => Promise<void>;
};

export const useScan = (clips: Ref<Clip[]>, slice: (cuts: Cuts) => boolean): Scan => {
  const state = ref<State>({ kind: "idle" });
  const controller = new AbortController();

  const start = async () => {
    if (state.value.kind === "running") {
      return;
    }

    const sources = [...new Set(clips.value.map(({ source }) => source))];
    const total = sources.reduce((sum, { duration }) => sum + duration, 0);
    const cuts: Cuts = new Map();
    let scanned = 0;

    const onProgress = (seconds: number) => {
      state.value = { kind: "running", progress: (scanned + seconds) / total };
    };

    onProgress(0);

    try {
      for (const { file, url, duration } of sources) {
        cuts.set(url, await scan({ file, signal: controller.signal, onProgress }));
        scanned += duration;
      }

      state.value = { kind: "done", sliced: slice(cuts) };
    } catch (error) {
      state.value = { kind: "error", message: (error as Error).message };
    }
  };

  onUnmounted(() => controller.abort());

  return { state, start };
};
