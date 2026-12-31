import { computed, ref, type ComputedRef, type Ref } from "vue";
import type { Clip } from "../lib/convert";

export type Edit = { clips: Clip[]; selected: number; time: number };

type Undo = {
  oldest: ComputedRef<boolean>;
  newest: ComputedRef<boolean>;
  record: () => void;
  undo: () => void;
  redo: () => void;
};

export const useUndo = (capture: () => Edit, restore: (edit: Edit) => void): Undo => {
  const past = ref<Edit[]>([]);
  const future = ref<Edit[]>([]);

  const oldest = computed(() => past.value.length === 0);
  const newest = computed(() => future.value.length === 0);

  const record = () => {
    past.value.push(capture());
    future.value = [];
  };

  const step = (from: Ref<Edit[]>, to: Ref<Edit[]>) => {
    const edit = from.value.pop();

    if (!edit) {
      return;
    }

    to.value.push(capture());
    restore(edit);
  };

  const undo = () => step(past, future);
  const redo = () => step(future, past);

  return { oldest, newest, record, undo, redo };
};
