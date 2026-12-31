import {
  BlobSource,
  BufferTarget,
  Conversion,
  Input,
  MATROSKA,
  MP4,
  Mp4OutputFormat,
  Output,
  QTFF,
  WEBM,
  type ConversionAudioOptions,
  type ConversionVideoOptions,
  type InputAudioTrack,
  type InputVideoTrack,
} from "mediabunny";
import type { Source } from "./source";

export type Clip = { source: Source; start: number; end: number };

type Options = {
  clip: Clip;
  signal: AbortSignal;
  onProgress: (progress: number) => void;
};

export type Result = { blob: Blob; lostAudio: boolean };

export const format = new Mp4OutputFormat();
export const formats = [MP4, QTFF, WEBM, MATROSKA];

const getVideoOptions = async (track: InputVideoTrack): Promise<ConversionVideoOptions> => {
  const codec = await track.getCodec();

  return { codec: codec === "hevc" ? "hevc" : "avc" };
};

const getAudioOptions = async (track: InputAudioTrack): Promise<ConversionAudioOptions> => {
  const codec = await track.getCodec();

  return { codec: codec === "opus" ? "opus" : "aac" };
};

export const convert = async ({ clip, signal, onProgress }: Options): Promise<Result> => {
  const target = new BufferTarget();

  const conversion = await Conversion.init({
    input: new Input({ formats, source: new BlobSource(clip.source.file) }),
    output: new Output({ format, target }),
    video: getVideoOptions,
    audio: getAudioOptions,
    trim: clip,
    copy: { boundaryPolicy: "shrink", boundaryTolerance: 0.05 },
  });

  const kept = conversion.utilizedTracks.map((track) => track.type);
  const dropped = conversion.discardedTracks.map(({ track }) => track.type);

  if (!kept.includes("video")) {
    throw new Error("this browser can't convert this video");
  }

  signal.throwIfAborted();
  signal.addEventListener("abort", () => conversion.cancel());
  conversion.onProgress = onProgress;
  await conversion.execute();

  return {
    blob: new Blob([target.buffer!], { type: format.mimeType }),
    lostAudio: dropped.includes("audio") && !kept.includes("audio"),
  };
};
