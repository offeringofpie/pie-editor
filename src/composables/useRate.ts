import { onMounted, ref, type Ref } from "vue";

const fallback = 30;

export const useRate = (file: File): Ref<number> => {
  const rate = ref(fallback);

  onMounted(async () => {
    const { measure } = await import("../lib/rate");

    rate.value = await measure(file).catch(() => fallback);
  });

  return rate;
};
