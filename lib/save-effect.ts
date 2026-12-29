/**
 * A drawing as a file, made in the reader's browser: a GIF, a video or a
 * picture. Nothing is uploaded.
 */
import { buildPalette, GifWriter } from '@/lib/gif';
import { Pen, type Effect } from '@/lib/pen';

export interface Look {
  /** What it is drawn on. Null leaves it see-through. */
  back: string | null;
  ink: string;
  accent: string;
}
export type Progress = (share: number) => void;
export class Cancelled extends Error {}

/** The longest side of each file, in pixels. */
export const SIZES = { gif: 640, video: 1440, png: 2000 };
/** A long loop has fewer frames a second, or the file is too big to send. */
const MAX_FRAMES = 170;

/** Something that puts any moment of the drawing on a canvas of its own. */
function press({ size: [w, h], draw }: Effect, { back, ink, accent }: Look, long: number) {
  const scale = long / Math.max(w, h);
  const even = (n: number) => Math.round((n * scale) / 2) * 2; // as H.264 needs
  const sheet = () => Object.assign(document.createElement('canvas'), { width: even(w), height: even(h) });
  const [canvas, lines] = [sheet(), sheet()];
  const c = canvas.getContext('2d', { willReadFrequently: true })!, l = lines.getContext('2d', { willReadFrequently: true })!;
  l.lineCap = l.lineJoin = 'round';
  const pen = new Pen(l, [ink, accent]);
  return {
    canvas, c,
    show(t: number) {
      // The lines on a sheet of their own first: a shape hides what is behind it by erasing it, and must not erase the paper.
      l.setTransform(1, 0, 0, 1, 0, 0);
      l.clearRect(0, 0, lines.width, lines.height);
      l.setTransform(scale, 0, 0, scale, 0, 0);
      draw(pen, t);
      if (back) { c.fillStyle = back; c.fillRect(0, 0, canvas.width, canvas.height); } else c.clearRect(0, 0, canvas.width, canvas.height);
      c.drawImage(lines, 0, 0);
    },
  };
}

export async function toPng(effect: Effect, look: Look, t: number): Promise<Blob> {
  const { canvas, show } = press(effect, look, SIZES.png);
  show(t);
  return new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error('The browser could not make the picture.'))), 'image/png'));
}

export async function toGif(effect: Effect, look: Look, onProgress: Progress = () => {}, signal?: AbortSignal): Promise<Blob> {
  const { canvas, c, show } = press(effect, look, SIZES.gif);
  const read = (t: number) => { show(t); return c.getImageData(0, 0, canvas.width, canvas.height).data; };
  const palette = buildPalette([0.1, 0.35, 0.6, 0.85].map(read), !look.back);
  const gif = new GifWriter(canvas.width, canvas.height, palette, true);
  const count = Math.round(Math.min(MAX_FRAMES, effect.seconds * 20));
  // Whole hundredths of a second, with the rest carried over, so that the loop keeps its length.
  let spent = 0;
  for (let i = 0; i < count; i++) {
    const delay = Math.round(((i + 1) / count) * effect.seconds * 100) - spent;
    spent += delay;
    gif.add(palette.index(read(i / count)), delay);
    if (i % 4 === 3) {
      onProgress((i + 1) / count);
      await new Promise((done) => setTimeout(done, 0));
      if (signal?.aborted) throw new Cancelled();
    }
  }
  return gif.finish();
}

const VIDEO_TYPES = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01E', 'video/webm;codecs=vp9', 'video/webm'];

/** How long the video is: whole loops, eight seconds or more. */
export const videoSeconds = (e: Effect) => Math.ceil(8 / e.seconds) * e.seconds;

/** Recorded as it plays, so it takes as long as it lasts. */
export async function toVideo(effect: Effect, look: Look & { back: string }, onProgress: Progress, signal: AbortSignal): Promise<{ blob: Blob; ext: string }> {
  const type = typeof MediaRecorder === 'undefined' ? undefined : VIDEO_TYPES.find((t) => MediaRecorder.isTypeSupported(t));
  if (!type) throw new Error('This browser cannot record a video. The GIF works everywhere.');
  const { canvas, show } = press(effect, look, SIZES.video);
  show(0);
  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8_000_000 });
  const parts: Blob[] = [];
  recorder.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  const stopped = new Promise<void>((done, fail) => {
    recorder.onstop = () => done();
    recorder.onerror = () => fail(new Error('The browser stopped recording. The GIF works everywhere.'));
  });
  const total = videoSeconds(effect);
  recorder.start();
  const start = performance.now();
  try {
    for (let now = 0; now < total; now = (performance.now() - start) / 1000) {
      if (signal.aborted) throw new Cancelled();
      // A tab in the background is slowed down, and the film would stutter.
      if (document.hidden) throw new Error('The recording stopped because this tab was hidden. Keep it in front until it is done.');
      show((now / effect.seconds) % 1);
      onProgress(now / total);
      await new Promise((done) => setTimeout(done, 1000 / 60));
    }
  } finally {
    recorder.stop();
    stream.getTracks().forEach((t) => t.stop());
  }
  await stopped;
  return { blob: new Blob(parts, { type: type.split(';')[0] }), ext: type.startsWith('video/mp4') ? 'mp4' : 'webm' };
}
