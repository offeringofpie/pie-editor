import { computed, ref, type ComputedRef, type Ref } from "vue";
import type { Clip } from "../lib/convert";
import { sum } from "../lib/time";

export const minimum = 0.1;

type Trim = {
  clips: Ref<Clip[]>;
  selected: Ref<number>;
  splittable: ComputedRef<boolean>;
  duration: Ref<number>;
  time: Ref<number>;
  playing: Ref<boolean>;
  load: () => void;
  play: () => void;
  pause: () => void;
  finish: () => void;
  toggle: () => void;
  scrub: (seconds: number) => void;
  setStart: (seconds: number) => void;
  setEnd: (seconds: number) => void;
  select: (index: number) => void;
  split: () => void;
  move: (index: number) => void;
  remove: () => void;
};

export const useTrim = (video: Ref<HTMLVideoElement | null>): Trim => {
  const clips = ref<Clip[]>([{ start: 0, end: Infinity }]);
  const selected = ref(0);
  const clip = computed(() => clips.value[selected.value]);
  const duration = ref(0);
  const time = ref(0);
  const playing = ref(false);

  const splittable = computed(() => {
    const { start, end } = clip.value;

    return time.value - start >= minimum && end - time.value >= minimum;
  });

  const load = () => {
    duration.value = video.value!.duration;
    clip.value.end = duration.value;
  };

  const seek = (seconds: number) => {
    video.value!.currentTime = seconds;
    time.value = seconds;
  };

  const stopAt = (seconds: number) => {
    playing.value = false;
    video.value!.pause();
    seek(seconds);
  };

  const setStart = (seconds: number) => {
    clip.value.start = seconds;
    stopAt(seconds);
  };

  const setEnd = (seconds: number) => {
    clip.value.end = seconds;
    stopAt(seconds);
  };

  const jump = (index: number) => {
    selected.value = index;
    seek(clip.value.start);
  };

  const select = (index: number) => {
    video.value!.pause();
    jump(index);
  };

  const scrub = (seconds: number) => {
    const index = clips.value.findIndex((_, i) => {
      return seconds < sum(clips.value.slice(0, i + 1));
    });

    selected.value = index === -1 ? clips.value.length - 1 : index;
    seek(clip.value.start + seconds - sum(clips.value.slice(0, selected.value)));
  };

  const split = () => {
    if (!splittable.value) {
      return;
    }

    clips.value.splice(selected.value + 1, 0, { start: time.value, end: clip.value.end });
    clip.value.end = time.value;
    selected.value += 1;
  };

  const move = (index: number) => {
    const [moved] = clips.value.splice(selected.value, 1);

    clips.value.splice(index, 0, moved);
    selected.value = index;
  };

  const remove = () => {
    clips.value.splice(selected.value, 1);
    select(Math.min(selected.value, clips.value.length - 1));
  };

  const advance = () => {
    if (selected.value === clips.value.length - 1) {
      stopAt(clip.value.end);
      return;
    }

    jump(selected.value + 1);
    video.value!.play();
  };

  const finish = () => {
    if (playing.value && video.value?.ended) {
      advance();
    }
  };

  const endStop = () => {
    if (!video.value) {
      return;
    }

    time.value = video.value.currentTime;

    if (video.value.paused) {
      return;
    }

    if (time.value >= clip.value.end) {
      advance();
    }

    requestAnimationFrame(endStop);
  };

  const play = () => {
    if (time.value >= clip.value.end) {
      jump((selected.value + 1) % clips.value.length);
    } else if (time.value < clip.value.start) {
      seek(clip.value.start);
    }

    playing.value = true;
    endStop();
  };

  const pause = () => {
    if (!video.value?.ended) {
      playing.value = false;
    }
  };

  const toggle = () => {
    if (playing.value) {
      video.value!.pause();
      return;
    }

    video.value!.play();
  };

  return {
    clips,
    selected,
    splittable,
    duration,
    time,
    playing,
    load,
    play,
    pause,
    finish,
    toggle,
    scrub,
    setStart,
    setEnd,
    select,
    split,
    move,
    remove,
  };
};
