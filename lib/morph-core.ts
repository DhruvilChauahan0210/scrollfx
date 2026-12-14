/**
 * morph-core — ink-morph's pen, in no framework: icons given as names or path
 * data, set down with the plotter's slightly unsteady hand (plotIcon()), and
 * morphed from one into the next by svg-scroll-draw/morph's scrollMorph as
 * the page scrolls, or once as they come into view (morphIcon()). The React,
 * Vue and Svelte versions of ink-morph all draw with it, so they draw alike.
 * morphIcon() has the shape of a Svelte action (`use:morphIcon={options}`).
 *
 * Its own file, apart from lib/ink-core, because it needs svg-scroll-draw 2.32
 * or later (svg-scroll-draw/morph); the other ink pieces do not.
 *
 * Part of scrollfx (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: svg-scroll-draw 2.32 or later, lib/plotter and lib/icon-paths (installed with it).
 */

import { interpolatePaths, scrollMorph } from 'svg-scroll-draw/morph';
import type { ScrollDrawInstance } from 'svg-scroll-draw';
import { ICONS, type IconName } from './icon-paths';
import { noise2, scrollWindow } from './plotter';

/** When the icon morphs: with the scroll, done at mid-screen; or once, as it comes into view. */
export type MorphTrigger = 'scroll' | 'view';

export interface IconMorphOptions {
  /** The first icon: a name from lib/icon-paths, path data (starts with a moveto), or a pair or chain of names, `menu→close→play`. */
  from?: string;
  /** What it morphs into, then into: a name, path data, or a list of them. Leave it out if `from` is a pair. */
  to?: string | readonly string[];
  /** The size of the square the path data is drawn on: 24 for the icons here. */
  grid?: number;
  /** Shapes the pen's wobble: the same seed gives the same hand. */
  seed?: number;
  /** How unsteady the hand is, 0 (ruled) to 1 (the default) and up. */
  wobble?: number;
  /** How closely the in-between shapes follow the outlines (svg-scroll-draw's `points`). */
  points?: number;
  trigger?: MorphTrigger;
  /** With `view`, how long the morph takes between one icon and the next, in ms. */
  duration?: number;
}

const ARROW = /\s*(?:→|->)\s*/;
/** Path data starts with a moveto and a number: `M4 7`, not the name `menu`. */
const isPath = (s: string) => /^\s*[Mm]\s*-?[\d.]/.test(s);

/**
 * The shapes to go through, in order, from what was given: icon names,
 * path data, pairs and chains (`menu→close`), a list. A name that is not an
 * icon is left out, with a warning.
 */
export function iconShapes(from: string = 'menu→close', to?: string | readonly string[]): string[] {
  const shapes: string[] = [];
  for (const item of [from, ...(to === undefined ? [] : typeof to === 'string' ? [to] : to)]) {
    for (const part of isPath(item) ? [item] : item.split(ARROW)) {
      const name = part.trim();
      if (!name) continue;
      if (isPath(name)) shapes.push(name);
      else if (name in ICONS) shapes.push(ICONS[name as IconName]);
      else if (typeof console !== 'undefined') console.warn(`ink-morph: "${name}" is not an icon (${Object.keys(ICONS).join(', ')}) or path data`);
    }
  }
  return shapes;
}

/** What a screen reader is told it is, when there is no `label`: "menu to close" for names, "Icon" for path data. */
export function iconLabel(from: string = 'menu→close', to?: string | readonly string[]): string {
  const parts = [from, ...(to === undefined ? [] : typeof to === 'string' ? [to] : to)].flatMap((i) => (isPath(i) ? [''] : i.split(ARROW).map((n) => n.trim())));
  return parts.every((n) => n in ICONS) ? parts.join(' to ') : 'Icon';
}

/**
 * One shape as the pen would plot it: cut into cubic Béziers along its
 * length, then every point nudged by a smooth noise, the same everywhere in
 * the drawing, so two shapes that share an edge still share it, wobble and
 * all. Pure, so the server draws the same.
 */
export function plotShape(d: string, { grid = 24, seed = 1, wobble = 1, points = 24 }: Pick<IconMorphOptions, 'grid' | 'seed' | 'wobble' | 'points'> = {}): string {
  if (!wobble) return d;
  const flat = interpolatePaths(d, d, { points })(0.5);
  const x = noise2(seed), y = noise2(seed + 977);
  const unit = grid / 24;
  const k = 0.3 / unit;
  const amp = 0.3 * wobble * unit;
  const num = '(-?\\d*\\.?\\d+)';
  return flat.replace(new RegExp(`${num} ${num}`, 'g'), (_, a: string, b: string) => {
    const px = +a * k, py = +b * k;
    // A slow drift, and a finer tremor on it.
    const dx = x(px, py) + 0.2 * x(px * 3.1 + 5.2, py * 3.1 + 1.3);
    const dy = y(px, py) + 0.2 * y(px * 3.1 + 2.7, py * 3.1 + 8.1);
    return `${+(+a + dx * amp).toFixed(2)} ${+(+b + dy * amp).toFixed(2)}`;
  });
}

export interface PlottedIcon {
  /** Every shape the icon goes through, plotted: the first is how it starts, the last how it ends. */
  steps: string[];
  /** The path data `t` of the way through all of them, 0 to 1, as the engine will draw it. */
  at: (t: number) => string;
}

/** The icon as a plotter draws it: its steps, and the shape at any point through them. Pure. */
export function plotIcon({ from, to, grid, seed, wobble, points }: IconMorphOptions): PlottedIcon {
  const steps = iconShapes(from, to).map((d) => plotShape(d, { grid, seed, wobble, points }));
  const rest = steps.slice(1);
  const at = rest.length ? interpolatePaths(steps[0], rest, { points }) : () => steps[0] ?? '';
  return { steps, at };
}

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Play `at` once, from 0 to 1 over `ms`, as soon as `el` is half on screen. */
function playOnView(el: Element, ms: number, show: (t: number) => void) {
  let raf = 0;
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      show(smooth(t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }, { threshold: 0.5 });
  io.observe(el);
  return () => { io.disconnect(); cancelAnimationFrame(raf); };
}

const keyOf = (o: IconMorphOptions) => JSON.stringify([o.from, o.to, o.grid, o.seed, o.wobble, o.points, o.trigger, o.duration]);

/**
 * Hand the `<svg>` that holds the icon's one `<path>` to svg-scroll-draw/morph:
 * the path takes the icon's first shape, and goes through the rest as the
 * page scrolls (done as the icon reaches mid-screen), or once over `duration`
 * ms per step when it comes into view. Reduced motion shows the last shape,
 * and so does an svg inside an element with the class `still` (the drawing
 * office's details). Starts again only when the options change.
 */
export function morphIcon(svg: SVGSVGElement, options: IconMorphOptions) {
  const path = svg.querySelector('path') as SVGPathElement | null;
  let key = '';
  let stop: (() => void) | null = null;

  const run = (o: IconMorphOptions) => {
    stop?.();
    stop = null;
    if (!path) return;
    const { steps } = plotIcon(o);
    path.setAttribute('d', steps[0] ?? '');
    if (steps.length < 2) return;
    const trigger = o.trigger ?? 'scroll';
    if (svg.closest('.still')) {
      path.setAttribute('d', steps[steps.length - 1]);
      return;
    }
    // One engine either way (reduced motion shows the last shape). On `view` it is held and driven by hand, once, when the icon is in view.
    const engine: ScrollDrawInstance = scrollMorph(path, { to: steps.slice(1), points: o.points, trigger: scrollWindow(), easing: 'linear', progressVar: false });
    let cancel = () => {};
    if (trigger === 'view' && !reduced()) {
      engine.pause();
      cancel = playOnView(svg, (o.duration ?? 1400) * (steps.length - 1), (t) => engine.seek(t));
    }
    stop = () => { cancel(); engine.destroy(); };
  };

  key = keyOf(options);
  run(options);
  return {
    update(next: IconMorphOptions) {
      const k = keyOf(next);
      if (k === key) return;
      key = k;
      run(next);
    },
    destroy() {
      stop?.();
      stop = null;
    },
  };
}
