import {
  AudioSampleSink,
  AudioSampleSource,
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
import { sum } from "./time";

type Options = {
  clips: Clip[];
  signal: AbortSignal;
  onProgress: (progress: number) => void;
};

type Part = Clip & { offset: number };
type Video = { sink: VideoSampleSink; source: VideoSampleSource };
type Audio = { sink: AudioSampleSink; source: AudioSampleSource };

const quality = new Quality("high");

const getAudio = async (track: InputAudioTrack): Promise<Audio | null> => {
  const codec = await getFirstEncodableAudioCodec(["aac", "opus"], {
    numberOfChannels: await track.getNumberOfChannels(),
    sampleRate: await track.getSampleRate(),
  });

  if (!codec || !(await track.canDecode())) {
    return null;
  }

  return { sink: new AudioSampleSink(track), source: new AudioSampleSource({ codec, quality }) };
};

const addVideo = async (
  { sink, source }: Video,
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

const addAudio = async ({ sink, source }: Audio, { start, end, offset }: Part) => {
  for await (const sample of sink.samples(start, end)) {
    const { timestamp, sampleRate, numberOfFrames } = sample;
    const first = Math.max(Math.round((start - timestamp) * sampleRate), 0);
    const last = Math.min(Math.round((end - timestamp) * sampleRate), numberOfFrames);

    if (first < last) {
      const cut = sample.trim(first, last);

      cut.setTimestamp(cut.timestamp - start + offset);
      await source.add(cut);
      cut.close();
    }

    sample.close();
  }
};

export const join = async (
  file: File,
  { clips, signal, onProgress }: Options,
): Promise<Result> => {
  const input = new Input({ formats, source: new BlobSource(file) });
  const videoTrack = await input.getPrimaryVideoTrack();
  const audioTrack = await input.getPrimaryAudioTrack();

  if (!videoTrack || !(await videoTrack.canDecode())) {
    throw new Error("this browser can't read this video");
  }

  const video = {
    sink: new VideoSampleSink(videoTrack),
    source: new VideoSampleSource({ codec: "avc", quality, transform: { force: true } }),
  };
  const audio = audioTrack && (await getAudio(audioTrack));

  const target = new BufferTarget();
  const output = new Output({ format, target });

  output.addVideoTrack(video.source);

  if (audio) {
    output.addAudioTrack(audio.source);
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
      const part = { ...clip, offset };

      await Promise.all([addVideo(video, part, report), audio && addAudio(audio, part)]);
      offset += clip.end - clip.start;
    }

    await output.finalize();
  } catch (error) {
    await output.cancel();
    throw error;
  }

  return {
    blob: new Blob([target.buffer!], { type: format.mimeType }),
    lostAudio: audioTrack !== null && !audio,
  };
};
