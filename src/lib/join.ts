import {
  AudioBufferSink,
  AudioBufferSource,
  BlobSource,
  BufferTarget,
  Input,
  Output,
  Quality,
  VideoSampleSink,
  VideoSampleSource,
  getFirstEncodableAudioCodec,
  type InputAudioTrack,
} from "mediabunny";
import { format, formats, type Clip, type Result } from "./convert";
import { channels, mix } from "./mix";
import { sum } from "./time";

type Options = {
  clips: Clip[];
  signal: AbortSignal;
  onProgress: (progress: number) => void;
};

type Part = Clip & { offset: number };
type Audio = { sink: AudioBufferSink; rate: number };
type Reader = {
  width: number;
  height: number;
  video: VideoSampleSink;
  audio: Audio | null;
  lost: boolean;
};

const quality = new Quality("high");

const getAudio = async (track: InputAudioTrack): Promise<Audio | null> => {
  if (!(await track.canDecode())) {
    return null;
  }

  return { sink: new AudioBufferSink(track), rate: await track.getSampleRate() };
};

const read = async (file: File): Promise<Reader> => {
  const input = new Input({ formats, source: new BlobSource(file) });
  const video = await input.getPrimaryVideoTrack();
  const audio = await input.getPrimaryAudioTrack();

  if (!video || !(await video.canDecode())) {
    throw new Error(`this browser can't read ${file.name}`);
  }

  const sound = audio && (await getAudio(audio));

  return {
    width: await video.getDisplayWidth(),
    height: await video.getDisplayHeight(),
    video: new VideoSampleSink(video),
    audio: sound,
    lost: audio !== null && !sound,
  };
};

const addVideo = async (
  sink: VideoSampleSink,
  source: VideoSampleSource,
  { start, end, offset }: Part,
  report: (seconds: number) => void,
) => {
  for await (const sample of sink.samples(start, end)) {
    const from = Math.max(sample.timestamp, start);
    const to = Math.min(sample.timestamp + sample.duration, end);

    sample.setTimestamp(from - start + offset);
    sample.setDuration(to - from);
    await source.add(sample);
    sample.close();
    report(to - start + offset);
  }
};

const addAudio = async (source: AudioBufferSource, buffers: AsyncGenerator<AudioBuffer>) => {
  for await (const buffer of buffers) {
    await source.add(buffer);
  }
};

export const join = async ({ clips, signal, onProgress }: Options): Promise<Result> => {
  const readers = new Map<File, Reader>();

  for (const { source } of clips) {
    if (!readers.has(source.file)) {
      readers.set(source.file, await read(source.file));
    }
  }

  const all = [...readers.values()];
  const { width, height } = all[0];
  const rates = all.flatMap(({ audio }) => audio?.rate ?? []);
  const sampleRate = rates.every((rate) => rate === 44_100) ? 44_100 : 48_000;
  const codec = await getFirstEncodableAudioCodec(["aac", "opus"], {
    numberOfChannels: channels,
    sampleRate,
  });
  const audible = rates.length > 0;

  const video = new VideoSampleSource({
    codec: "avc",
    quality,
    sizeChangeBehavior: "contain",
    transform: { width, height, fit: "contain" },
  });
  const audio = audible && codec ? new AudioBufferSource({ codec, quality }) : null;

  const target = new BufferTarget();
  const output = new Output({ format, target });

  output.addVideoTrack(video);

  if (audio) {
    output.addAudioTrack(audio);
  }

  const total = sum(clips);
  let offset = 0;

  const report = (seconds: number) => {
    signal.throwIfAborted();
    onProgress(seconds / total);
  };

  try {
    await output.start();

    for (const clip of clips) {
      const reader = readers.get(clip.source.file)!;
      const part = { ...clip, offset };

      await Promise.all([
        addVideo(reader.video, video, part, report),
        audio && addAudio(audio, mix(reader.audio?.sink, clip, sampleRate)),
      ]);
      offset += clip.end - clip.start;
    }

    await output.finalize();
  } catch (error) {
    await output.cancel();
    throw error;
  }

  return {
    blob: new Blob([target.buffer!], { type: format.mimeType }),
    lostAudio: (audible && !codec) || all.some(({ lost }) => lost),
  };
};
