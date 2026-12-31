import { ref, type Ref } from "vue";
import { load, type Source } from "../lib/source";

type Video = {
  sources: Ref<Source[]>;
  error: Ref<string>;
  open: (files: File[]) => Promise<void>;
  close: () => void;
  fail: (url: string) => void;
};

export const useVideo = (): Video => {
  const sources = ref<Source[]>([]);
  const error = ref("");

  const open = async (files: File[]) => {
    const results = await Promise.allSettled(files.map(load));
    const loaded = results.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
    const failed = files.filter((_, index) => results[index].status === "rejected");
    const names = failed.map((file) => file.name).join(", ");

    error.value = names && `Can't open ${names}..`;

    if (loaded.length > 0) {
      sources.value = [...sources.value, ...loaded];
    }
  };

  const close = () => {
    sources.value.forEach((source) => URL.revokeObjectURL(source.url));
    sources.value = [];
    error.value = "";
  };

  const fail = (url: string) => {
    const source = sources.value.find((source) => source.url === url);

    if (source) {
      error.value = `Can't play ${source.file.name}..`;
    }
  };

  return { sources, error, open, close, fail };
};
