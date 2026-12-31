import { detect } from "./detect";
import type { Update } from "./scan";

const send = (update: Update) => self.postMessage(update);

self.onmessage = async ({ data }: MessageEvent<File>) => {
  try {
    const cuts = await detect(data, (seconds) => send({ kind: "progress", seconds }));

    send({ kind: "done", cuts });
  } catch (error) {
    send({ kind: "error", message: (error as Error).message });
  }
};
