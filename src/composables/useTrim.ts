import { reactive, ref, type Ref } from "vue";
import type { Clip } from "../lib/convert";

type Trim = {
  clip: Clip;
  duration: Ref<number>;
  load: () => void;
  play: () => void;
  setStart: (seconds: number) => void;
  setEnd: (seconds: number) => void;
};

export const useTrim = (video: Ref<HTMLVideoElement | null>): Trim => {
  const clip = reactive<Clip>({ start: 0, end: Infinity });
  const duration = ref(0);

  const load = () => {
    duration.value = video.value!.duration;
    clip.end = duration.value;
  };

  const seek = (seconds: number) => {
    video.value!.pause();
    video.value!.currentTime = seconds;
  };

  const setStart = (seconds: number) => {
    clip.start = seconds;
    seek(seconds);
  };

  const setEnd = (seconds: number) => {
    clip.end = seconds;
    seek(seconds);
  };

  const endStop = () => {
    if (!video.value || video.value.paused) {
      return;
    }

    if (video.value.currentTime >= clip.end) {
      seek(clip.end);
      return;
    }

    requestAnimationFrame(endStop);
  };

  const play = () => {
    const { currentTime } = video.value!;

    if (currentTime < clip.start || currentTime >= clip.end) {
      video.value!.currentTime = clip.start;
    }

    endStop();
  };

  return { clip, duration, load, play, setStart, setEnd };
};
