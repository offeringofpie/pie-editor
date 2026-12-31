import { BlobSource, Input } from "mediabunny";
import { formats } from "./convert";

export const measure = async (file: File): Promise<number> => {
  const input = new Input({ formats, source: new BlobSource(file) });
  const track = await input.getPrimaryVideoTrack();

  if (!track) {
    throw new Error("this file has no video");
  }

  const { averagePacketRate } = await track.computePacketStats(100);

  return averagePacketRate;
};
