import { computed, ref, type ComputedRef, type Ref } from "vue";
import type { Clip } from "../lib/convert";
import { sum } from "../lib/time";
import { useUndo, type Edit } from "./useUndo";

export const minimum = 0.1;
const tolerance = 0.001;

type Trim = {
  clips: Ref<Clip[]>;
  selected: Ref<number>;
  splittable: ComputedRef<boolean>;
  oldest: ComputedRef<boolean>;
  newest: ComputedRef<boolean>;
  duration: Ref<number>;
  time: Ref<number>;
  playing: Ref<boolean>;
  load: () => void;
  play: () => void;
  pause: () => void;
  finish: () => void;
  toggle: () => void;
  scrub: (seconds: number) => void;
  step: (frames: number) => void;
  setStart: (seconds: number) => void;
  setEnd: (seconds: number) => void;
  settle: () => void;
  select: (index: number) => void;
  split: () => void;
  move: (index: number) => void;
  remove: () => void;
  undo: () => void;
  redo: () => void;
};

export const useTrim = (video: Ref<HTMLVideoElement | null>, rate: Ref<number>): Trim => {
  const clips = ref<Clip[]>([{ start: 0, end: Infinity }]);
  const selected = ref(0);
  const clip = computed(() => clips.value[selected.value]);
  const duration = ref(0);
  const time = ref(0);
  const playing = ref(false);
  let trimming = false;

  const splittable = computed(() => {
    const { start, end } = clip.value;

    return time.value - start >= minimum && end - time.value >= minimum;
  });

  const load = () => {
    duration.value = video.value!.duration;
    clip.value.end = duration.value;
  };

  const seek = (seconds: number) => {
    video.value!.currentTime = seconds + tolerance;
    time.value = seconds;
  };

  const stopAt = (seconds: number) => {
    playing.value = false;
    video.value!.pause();
    seek(seconds);
  };

  const capture = () => {
    return {
      clips: clips.value.map((clip) => ({ ...clip })),
      selected: selected.value,
      time: time.value,
    };
  };

  const restore = (edit: Edit) => {
    clips.value = edit.clips;
    selected.value = edit.selected;
    stopAt(edit.time);
  };

  const { oldest, newest, record, undo, redo } = useUndo(capture, restore);

  const trim = (edge: "start" | "end", seconds: number) => {
    if (!trimming && clip.value[edge] !== seconds) {
      record();
      trimming = true;
    }

    clip.value[edge] = seconds;
    stopAt(seconds);
  };

  const setStart = (seconds: number) => trim("start", seconds);
  const setEnd = (seconds: number) => trim("end", seconds);

  const settle = () => {
    trimming = false;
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

  const step = (frames: number) => {
    const frame = Math.floor((time.value + tolerance) * rate.value) + frames;
    const before = sum(clips.value.slice(0, selected.value));
    const position = before + frame / rate.value - clip.value.start;

    video.value!.pause();
    scrub(Math.min(Math.max(position, 0), sum(clips.value)));
  };

  const split = () => {
    if (!splittable.value) {
      return;
    }

    record();
    clips.value.splice(selected.value + 1, 0, { start: time.value, end: clip.value.end });
    clip.value.end = time.value;
    selected.value += 1;
  };

  const move = (index: number) => {
    if (index === selected.value) {
      return;
    }

    record();

    const [moved] = clips.value.splice(selected.value, 1);

    clips.value.splice(index, 0, moved);
    selected.value = index;
  };

  const remove = () => {
    if (clips.value.length === 1) {
      return;
    }

    record();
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
    oldest,
    newest,
    duration,
    time,
    playing,
    load,
    play,
    pause,
    finish,
    toggle,
    scrub,
    step,
    setStart,
    setEnd,
    settle,
    select,
    split,
    move,
    remove,
    undo,
    redo,
  };
};
