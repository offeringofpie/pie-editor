import { download } from "./download";

const mimeType = "video/mp4";
const extension = ".mp4";

type PickerWindow = Window & {
  showSaveFilePicker?: (options: {
    suggestedName: string;
    types: { accept: Record<string, string[]> }[];
  }) => Promise<FileSystemFileHandle>;
};

export const save = async (blob: Blob, name: string): Promise<void> => {
  const { showSaveFilePicker } = window as PickerWindow;
  const filename = name + extension;

  if (!showSaveFilePicker || !navigator.userActivation.isActive) {
    download(blob, filename);
    return;
  }

  const handle = await showSaveFilePicker({
    suggestedName: filename,
    types: [{ accept: { [mimeType]: [extension] } }],
  });

  await blob.stream().pipeTo(await handle.createWritable());
};
