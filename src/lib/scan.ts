export type Update =
  | { kind: "progress"; seconds: number }
  | { kind: "done"; cuts: number[] }
  | { kind: "error"; message: string };

type Options = {
  file: File;
  signal: AbortSignal;
  onProgress: (seconds: number) => void;
};

export const scan = ({ file, signal, onProgress }: Options): Promise<number[]> => {
  const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });

  const cuts = new Promise<number[]>((resolve, reject) => {
    worker.onerror = () => reject(new Error("the scanner didn't load"));

    worker.onmessage = ({ data }: MessageEvent<Update>) => {
      switch (data.kind) {
        case "progress": {
          onProgress(data.seconds);
          break;
        }
        case "done": {
          resolve(data.cuts);
          break;
        }
        case "error": {
          reject(new Error(data.message));
          break;
        }
        default: {
          const _exhaustive: never = data;
          throw new Error(`Unhandled update: ${_exhaustive}`);
        }
      }
    };
  });

  signal.addEventListener("abort", () => worker.terminate());
  worker.postMessage(file);

  return cuts.finally(() => worker.terminate());
};
