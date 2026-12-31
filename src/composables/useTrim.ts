import { computed, ref, watch, type ComputedRef, type Ref } from "vue";
import type { Clip } from "../lib/convert";
import type { Source } from "../lib/source";
import { sum } from "../lib/time";
import type { Cuts } from "./useScan";
import { useUndo, type Edit } from "./useUndo";

export const minimum = 0.1;
const tolerance = 0.001;

type Trim = {
  clips: Ref<Clip[]>;
  selected: Ref<number>;
  splittable: ComputedRef<boolean>;
  oldest: ComputedRef<boolean>;
  newest: ComputedRef<boolean>;
  time: Ref<number>;
  playing: Ref<boolean>;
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
  slice: (cuts: Cuts) => boolean;
  move: (index: number) => void;
  remove: () => void;
  undo: () => void;
  redo: () => void;
};

const whole = (source: Source): Clip => ({ source, start: 0, end: source.duration });

const divide = (clip: Clip, cuts: number[]): Clip[] => {
  const starts = [clip.start];

  for (const cut of cuts) {
    if (cut - starts[starts.length - 1] >= minimum && clip.end - cut >= minimum) {
      starts.push(cut);
    }
  }

  return starts.map((start, index) => {
    return { ...clip, start, end: starts[index + 1] ?? clip.end };
  });
};

export const useTrim = (videos: Ref<HTMLVideoElement[]>, sources: () => Source[]): Trim => {
  const clips = ref<Clip[]>(sources().map(whole));
  const selected = ref(0);
  const clip = computed(() => clips.value[selected.value]);
  const time = ref(0);
  const playing = ref(false);
  let trimming = false;
  let frame = 0;

  const getVideo = (url: string) => videos.value.find(({ src }) => src === url);
  const video = computed(() => getVideo(clip.value.source.url));

  const splittable = computed(() => {
    const { start, end } = clip.value;

    return time.value - start >= minimum && end - time.value >= minimum;
  });

  const seek = (seconds: number) => {
    video.value!.currentTime = seconds + tolerance;
    time.value = seconds;
  };

  const stop = () => {
    playing.value = false;
    video.value!.pause();
  };

  const stopAt = (seconds: number) => {
    stop();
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
    stop();
    clips.value = edit.clips;
    selected.value = edit.selected;
    seek(edit.time);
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
    stop();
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
    const { rate } = clip.value.source;
    const target = Math.floor((time.value + tolerance) * rate) + frames;
    const before = sum(clips.value.slice(0, selected.value));
    const position = before + target / rate - clip.value.start;

    stop();
    scrub(Math.min(Math.max(position, 0), sum(clips.value)));
  };

  const split = () => {
    if (!splittable.value) {
      return;
    }

    record();
    clips.value.splice(selected.value + 1, 0, { ...clip.value, start: time.value });
    clip.value.end = time.value;
    selected.value += 1;
  };

  const slice = (cuts: Cuts) => {
    const parts = clips.value.map((clip) => divide(clip, cuts.get(clip.source.url) ?? []));
    const untouched = parts.every(({ length }) => length === 1);

    if (untouched) {
      return false;
    }

    const before = parts.slice(0, selected.value).flat().length;
    const passed = parts[selected.value].filter(({ start }) => start <= time.value).length;

    record();
    clips.value = parts.flat();
    selected.value = before + Math.max(passed - 1, 0);

    return true;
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

    stop();
    record();
    clips.value.splice(selected.value, 1);
    jump(Math.min(selected.value, clips.value.length - 1));
  };

  const pause = () => {
    if (video.value?.paused && !video.value.ended) {
      playing.value = false;
    }
  };

  const start = () => {
    video.value!.play().catch(pause);
  };

  const unlock = () => {
    const idle = videos.value.filter((item) => item !== video.value);

    idle.forEach((item) => {
      item.play().catch(pause);
      item.pause();
    });
  };

  const advance = () => {
    if (selected.value === clips.value.length - 1) {
      stopAt(clip.value.end);
      return;
    }

    const next = clips.value[selected.value + 1];

    if (next.source.url === clip.value.source.url && next.start === clip.value.end) {
      selected.value += 1;
      return;
    }

    jump(selected.value + 1);
    start();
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

    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(endStop);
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

  const toggle = () => {
    if (playing.value) {
      video.value!.pause();
      return;
    }

    start();
    unlock();
  };

  const cue = () => {
    const next = clips.value[selected.value + 1];

    if (next && next.source.url !== clip.value.source.url) {
      getVideo(next.source.url)!.currentTime = next.start + tolerance;
    }
  };

  watch(sources, (all, known) => {
    record();
    clips.value.push(...all.slice(known.length).map(whole));
  });

  watch(video, (_, previous) => {
    previous?.pause();

    if (playing.value) {
      start();
    }
  });

  watch([selected, playing], cue);

  return {
    clips,
    selected,
    splittable,
    oldest,
    newest,
    time,
    playing,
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
    slice,
    move,
    remove,
    undo,
    redo,
  };
};
