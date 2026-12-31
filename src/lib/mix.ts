import type { AudioBufferSink, WrappedAudioBuffer } from "mediabunny";
import type { Clip } from "./convert";

export const channels = 2;

const merge = (parts: WrappedAudioBuffer[]): AudioBuffer => {
  const { numberOfChannels, sampleRate } = parts[0].buffer;
  const locate = (seconds: number) => Math.round((seconds - parts[0].timestamp) * sampleRate);
  const last = parts[parts.length - 1];
  const length = locate(last.timestamp) + last.buffer.length;
  const merged = new AudioBuffer({ length, numberOfChannels, sampleRate });

  for (const { buffer, timestamp } of parts) {
    for (let channel = 0; channel < numberOfChannels; channel++) {
      merged.copyToChannel(buffer.getChannelData(channel), channel, locate(timestamp));
    }
  }

  return merged;
};

export async function* mix(
  sink: AudioBufferSink | undefined,
  { start, end }: Clip,
  sampleRate: number,
): AsyncGenerator<AudioBuffer> {
  const buffers = sink?.buffers(start, end);
  const origin = Math.round(start * sampleRate) / sampleRate;
  const frames = Math.round((end - start) * sampleRate);
  const chunk = 5 * sampleRate;

  try {
    let next = await buffers?.next();

    for (let first = 0; first < frames; first += chunk) {
      const length = Math.min(chunk, frames - first);
      const context = new OfflineAudioContext(channels, length, sampleRate);
      const from = origin + first / sampleRate;
      const to = from + length / sampleRate;
      const parts: WrappedAudioBuffer[] = [];

      while (next && !next.done) {
        parts.push(next.value);

        if (next.value.timestamp + next.value.duration > to) {
          break;
        }

        next = await buffers?.next();
      }

      if (parts.length > 0) {
        const node = context.createBufferSource();
        const delay = parts[0].timestamp - from;

        node.buffer = merge(parts);
        node.connect(context.destination);
        node.start(Math.max(delay, 0), Math.max(-delay, 0));
      }

      yield context.startRendering();
    }
  } finally {
    await buffers?.return();
  }
}
