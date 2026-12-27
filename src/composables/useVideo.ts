import { ref, type Ref } from "vue";

type State =
  | { kind: "empty" }
  | { kind: "ready"; file: File; url: string }
  | { kind: "error"; name: string };

type Video = {
  state: Ref<State>;
  open: (file: File) => void;
  close: () => void;
  fail: () => void;
};

export const useVideo = (): Video => {
  const state = ref<State>({ kind: "empty" });

  const set = (next: State) => {
    if (state.value.kind === "ready") {
      URL.revokeObjectURL(state.value.url);
    }

    state.value = next;
  };

  const open = (file: File) => {
    set({ kind: "ready", file, url: URL.createObjectURL(file) });
  };

  const close = () => set({ kind: "empty" });

  const fail = () => {
    if (state.value.kind === "ready") {
      set({ kind: "error", name: state.value.file.name });
    }
  };

  return { state, open, close, fail };
};
