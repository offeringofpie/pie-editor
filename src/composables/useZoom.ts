import { computed, nextTick, ref, watch, type ComputedRef, type Ref } from "vue";

const narrowest = 2;

type Zoom = {
  zoom: Ref<number>;
  closest: ComputedRef<boolean>;
  widest: ComputedRef<boolean>;
  closer: () => void;
  wider: () => void;
  reveal: (inline: ScrollLogicalPosition) => Promise<void>;
};

export const useZoom = (head: Ref<HTMLElement | null>, scale: Ref<number>): Zoom => {
  const zoom = ref(1);

  const closest = computed(() => scale.value / zoom.value <= narrowest);
  const widest = computed(() => zoom.value === 1);

  const closer = () => {
    if (!closest.value) {
      zoom.value *= 2;
    }
  };

  const wider = () => {
    if (!widest.value) {
      zoom.value /= 2;
    }
  };

  const reveal = async (inline: ScrollLogicalPosition) => {
    await nextTick();
    head.value?.scrollIntoView({ inline, block: "nearest" });
  };

  watch(zoom, () => reveal("center"));

  return { zoom, closest, widest, closer, wider, reveal };
};
