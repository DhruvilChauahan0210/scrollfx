/**
 * pen-play — plays a pen-drawn effect on a canvas: as a loop, or turned by the
 * reader's scroll. It rests while off screen, redraws when the size or the
 * theme changes, and shows one still moment to readers who ask for less motion.
 * The React, Vue and Svelte <PenEffect> are this in a component each.
 *
 * Part of scrollfx (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 */
import { scrollProgress } from 'svg-scroll-draw/progress';
import { drawAt, type Effect } from './pen';

export interface PlayOptions {
  /** `loop`: plays by itself. `scroll`: one loop as it crosses the screen. */
  trigger?: 'loop' | 'scroll';
  /** Hold one moment instead, 0 to 1. */
  at?: number;
  /** The second pen's colour. The first takes the text colour. */
  accent?: string;
  /** 2 is twice as fast. */
  speed?: number;
  /** Called with every moment drawn, 0 to 1. */
  onTime?: (t: number) => void;
}

/** Start playing. Call what it returns to stop. */
export function play(canvas: HTMLCanvasElement, effect: Effect, { trigger = 'loop', at, accent, speed = 1, onTime }: PlayOptions = {}): () => void {
  let t = at ?? effect.still, frame = 0, last = 0;
  const show = () => { drawAt(canvas, effect, t, { accent }); onTime?.(t); };
  const still = at !== undefined || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tick = (now: number) => {
    t = (t + (last ? Math.min(now - last, 100) / 1000 / effect.seconds : 0) * speed) % 1;
    last = now;
    show();
    frame = requestAnimationFrame(tick);
  };
  const size = new ResizeObserver(show);
  size.observe(canvas);
  // A change of theme changes the ink.
  const theme = new MutationObserver(show);
  theme.observe(document.documentElement, { attributeFilter: ['class', 'data-theme'] });
  const seen = new IntersectionObserver((entries) => {
    cancelAnimationFrame(frame);
    last = 0;
    if (entries[entries.length - 1].isIntersecting && !still && trigger === 'loop') frame = requestAnimationFrame(tick);
  });
  seen.observe(canvas);
  const scroll = !still && trigger === 'scroll' ? scrollProgress(canvas, { onProgress: (raw) => { t = Math.min(0.9999, Math.max(0, raw)); show(); } }) : null;
  return () => {
    cancelAnimationFrame(frame);
    size.disconnect();
    theme.disconnect();
    seen.disconnect();
    scroll?.destroy();
  };
}
