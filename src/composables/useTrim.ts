import { reactive, ref, type Ref } from "vue";
import type { Clip } from "../lib/convert";

type Trim = {
  clip: Clip;
  duration: Ref<number>;
  time: Ref<number>;
  playing: Ref<boolean>;
  load: () => void;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  seek: (seconds: number) => void;
  setStart: (seconds: number) => void;
  setEnd: (seconds: number) => void;
};

export const useTrim = (video: Ref<HTMLVideoElement | null>): Trim => {
  const clip = reactive<Clip>({ start: 0, end: Infinity });
  const duration = ref(0);
  const time = ref(0);
  const playing = ref(false);

  const load = () => {
    duration.value = video.value!.duration;
    clip.end = duration.value;
  };

  const seek = (seconds: number) => {
    video.value!.currentTime = seconds;
    time.value = seconds;
  };

  const stopAt = (seconds: number) => {
    video.value!.pause();
    seek(seconds);
  };

  const setStart = (seconds: number) => {
    clip.start = seconds;
    stopAt(seconds);
  };

  const setEnd = (seconds: number) => {
    clip.end = seconds;
    stopAt(seconds);
  };

  const endStop = () => {
    if (!video.value) {
      return;
    }

    time.value = video.value.currentTime;

    if (video.value.paused) {
      return;
    }

    if (time.value >= clip.end) {
      stopAt(clip.end);
      return;
    }

    requestAnimationFrame(endStop);
  };

  const play = () => {
    const { currentTime } = video.value!;

    if (currentTime < clip.start || currentTime >= clip.end) {
      seek(clip.start);
    }

    playing.value = true;
    endStop();
  };

  const pause = () => {
    playing.value = false;
  };

  const toggle = () => {
    if (playing.value) {
      video.value!.pause();
      return;
    }

    video.value!.play();
  };

  return {
    clip,
    duration,
    time,
    playing,
    load,
    play,
    pause,
    toggle,
    seek,
    setStart,
    setEnd,
  };
};
