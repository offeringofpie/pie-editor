import type { Clip } from "./convert";

const minute = 60;
const hour = 60 * minute;

export const format = (seconds: number): string => {
  const total = Math.round(seconds);
  const parts = [Math.floor(total / hour), Math.floor((total % hour) / minute), total % minute];

  return parts.map((part) => String(part).padStart(2, "0")).join(":");
};

export const parse = (text: string): number => {
  return text.split(":").reduce((total, part) => total * minute + Number(part), 0);
};

export const sum = (clips: Clip[]): number => {
  return clips.reduce((total, { start, end }) => total + end - start, 0);
};
