import { BlobSource, Input, VideoSampleSink } from "mediabunny";
import { formats } from "./convert";

type Frame = { time: number; change: number };

const width = 64;
const height = 36;
const reach = 2;
const least = 7;
const ratio = 2;

const compare = (before: Uint8ClampedArray, after: Uint8ClampedArray): number => {
  let total = 0;

  for (let i = 0; i < after.length; i++) {
    total += Math.abs(after[i] - before[i]);
  }

  return total / after.length;
};

const pick = (frames: Frame[]): number[] => {
  const cuts = frames.filter(({ change }, index) => {
    const before = frames.slice(Math.max(index - reach, 0), index);
    const after = frames.slice(index + 1, index + 1 + reach);
    const nearby = Math.max(...[...before, ...after].map((frame) => frame.change));

    return change >= least && change >= nearby * ratio;
  });

  return cuts.map(({ time }) => time);
};

export const detect = async (
  file: File,
  onProgress: (seconds: number) => void,
): Promise<number[]> => {
  const input = new Input({ formats, source: new BlobSource(file) });
  const track = await input.getPrimaryVideoTrack();

  if (!track || !(await track.canDecode())) {
    throw new Error(`this browser can't read ${file.name}`);
  }

  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  const frames: Frame[] = [];
  let previous: Uint8ClampedArray | null = null;

  for await (const sample of new VideoSampleSink(track).samples()) {
    sample.draw(context, 0, 0, width, height);

    const { data } = context.getImageData(0, 0, width, height);

    frames.push({ time: sample.timestamp, change: previous ? compare(previous, data) : 0 });
    previous = data;
    onProgress(sample.timestamp);
    sample.close();
  }

  return pick(frames);
};
