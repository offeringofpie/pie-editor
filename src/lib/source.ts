export type Source = { file: File; url: string; duration: number; rate: number };

const fallback = 30;

const getDuration = (url: string): Promise<number> => {
  const video = document.createElement("video");

  return new Promise((resolve, reject) => {
    video.addEventListener("loadedmetadata", () => resolve(video.duration));
    video.addEventListener("error", () => reject(video.error));
    video.preload = "metadata";
    video.src = url;
  });
};

const getRate = async (file: File): Promise<number> => {
  const { measure } = await import("./rate");

  return measure(file).catch(() => fallback);
};

export const load = async (file: File): Promise<Source> => {
  const url = URL.createObjectURL(file);

  try {
    const [duration, rate] = await Promise.all([getDuration(url), getRate(file)]);

    return { file, url, duration, rate };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
};
