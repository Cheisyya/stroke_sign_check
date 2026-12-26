const SAMPLE_WIDTH = 32;
const SAMPLE_HEIGHT = 24;

/** Batas cahaya cukup, skala 0-255. Ditentukan dari uji di ruangan biasa. */
export const MIN_BRIGHTNESS = 70;

let canvas: HTMLCanvasElement | null = null;

/** Rata-rata kecerahan frame video, dihitung dari versi kecil gambar. */
export function measureBrightness(video: HTMLVideoElement) {
  canvas ??= Object.assign(document.createElement("canvas"), {
    width: SAMPLE_WIDTH,
    height: SAMPLE_HEIGHT,
  });
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return 255;

  context.drawImage(video, 0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT);
  const { data } = context.getImageData(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT);

  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    total += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }
  return total / (data.length / 4);
}
