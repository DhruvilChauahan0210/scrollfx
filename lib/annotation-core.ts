/**
 * annotation-core — ink-annotation's pen, in no framework: a handwritten note
 * laid out beside what it is about (noteLayout(), planAnnotation()), written a
 * line at a time by svg-scroll-draw/write's scrollWrite, then a pointer to the
 * target (an arrow, a brace, a loop or an underline) drawn by svg-scroll-draw,
 * all timed as one drawing by annotate(). The React, Vue and Svelte versions
 * of ink-annotation all draw with it, so they draw alike. annotate() has the
 * shape of a Svelte action (`use:annotate={options}`).
 *
 * Its own file, apart from lib/ink-core, because it needs svg-scroll-draw 2.31
 * or later (svg-scroll-draw/write); the other ink pieces do not.
 *
 * Part of scrollfx (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: svg-scroll-draw 2.31 or later, lib/plotter and lib/ink-core (installed with it).
 */

import { scrollDraw, type ScrollDrawInstance } from 'svg-scroll-draw';
import { scrollWrite, writePaths, type WriteFont } from 'svg-scroll-draw/write';
import { inkArrow, inkLoop, inkUnderline, paced, random, scrollWindow, staggerFor, type Point, type Stroke } from './plotter';
import { blockOf, type InkTrigger } from './ink-core';

/** Where the note sits, from what it is about. */
export type AnnotationSide = 'left' | 'right' | 'above' | 'below';
/** What the pen draws to the target once the words are written. */
export type AnnotationPointer = 'arrow' | 'bracket' | 'circle' | 'underline' | 'none';
/** Hershey's script (joined up), roman (upright print), or italic (roman, slanted). */
export type AnnotationFont = WriteFont;

// The pen's lifts, in em of line it could have written in the time: between
// letters and at a space (scrollWrite's own), at the end of a line, and
// before it goes to the target.
const LETTER_LIFT = 0.3;
const WORD_LIFT = 2;
const LINE_LIFT = 2.5;
const POINTER_LIFT = 3;
/** Baseline to baseline, in em: handwriting sits closer than type. */
const PITCH = 0.86;

type Ink = { x0: number; y0: number; x1: number; y1: number };
export type AnnotationRect = { x: number; y: number; w: number; h: number };

export interface NoteLine {
  text: string;
  /** The top of its em box, from the note's. */
  y: number;
  /** Its advance width, in px. */
  w: number;
  /** The pen's travel, letters and lifts, in em. */
  run: number;
}

export interface NoteLayout {
  lines: NoteLine[];
  /** The note's box: the widest line, and the lines' em boxes stacked. */
  w: number;
  h: number;
  /** Where the ink is in that box. */
  ink: Ink;
  /** The first written line's ink, for an arrow to leave from. */
  first: Ink;
}

/** The box round path data's points (control points included: a hair generous). */
function inkOf(ds: string[], dy = 0): Ink | null {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const d of ds) {
    for (const [, x, y] of d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)) {
      x0 = Math.min(x0, +x); x1 = Math.max(x1, +x); y0 = Math.min(y0, +y + dy); y1 = Math.max(y1, +y + dy);
    }
  }
  return x0 <= x1 ? { x0, y0, x1, y1 } : null;
}

const union = (a: Ink | null, b: Ink | null): Ink | null =>
  !a ? b : !b ? a : { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) };

/**
 * `text` set as a note: broken at each `\n`, wrapped to `width` px, each line
 * laid out by svg-scroll-draw/write's writePaths in `font` at `size` px to the
 * em, with the pen's travel along it. Pure, so the server lays it out alike.
 */
export function noteLayout(text: string, { font = 'script', size = 40, width = 240 }: { font?: WriteFont; size?: number; width?: number } = {}): NoteLayout {
  const lines: NoteLine[] = [];
  let ink: Ink | null = null, first: Ink | null = null;
  const set = (t: string) => writePaths(t, { font, size });
  const push = (t: string) => {
    const laid = set(t);
    let run = 0;
    laid.strokes.forEach((s, i) => {
      const p = laid.strokes[i - 1];
      if (p) run += s.word !== p.word ? WORD_LIFT : s.letter !== p.letter ? LETTER_LIFT : 0;
      run += s.length / size;
    });
    const y = Math.round(lines.length * size * PITCH);
    const own = inkOf(laid.strokes.map((s) => s.d), y);
    ink = union(ink, own);
    first ??= own;
    lines.push({ text: laid.text, y, w: Math.ceil(laid.width), run });
  };
  for (const para of text.split('\n')) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (!words.length) { push(''); continue; }
    let line = words[0];
    for (const word of words.slice(1)) {
      const next = `${line} ${word}`;
      if (set(next).width <= width) line = next;
      else { push(line); line = word; }
    }
    push(line);
  }
  const none = { x0: 0, y0: 0, x1: 0, y1: 0 };
  const h = lines.length ? lines[lines.length - 1].y + size : 0;
  return { lines, w: Math.max(0, ...lines.map((l) => l.w)), h, ink: ink ?? none, first: first ?? none };
}

/** The target as measured: its box; its first and last lines (words that wrap); and the edge a margin note clears (the paragraph's, for words in one). */
export interface AnnotationTarget {
  box: AnnotationRect;
  /** Each line the words take, in order (one, for a box). */
  lines: AnnotationRect[];
  first: AnnotationRect;
  last: AnnotationRect;
  margin: AnnotationRect;
  inline: boolean;
}

/** A curly brace L long and D deep, as a hand draws one in a margin: from (0, 0) to (0, L), its point at (D, L / 2). */
function brace(L: number, D: number, seed: number): Point[] {
  const rand = random(seed);
  const r = Math.min(D * 1.1, L * 0.2);
  const m = D * 0.48;
  const pts: Point[] = [];
  const q = (a: Point, c: Point, b: Point) => {
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      pts.push([(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]);
    }
  };
  const run = (a: number, b: number) => {
    const n = Math.max(1, Math.round((b - a) / 3));
    for (let k = 1; k < n; k++) pts.push([m, a + ((b - a) * k) / n]);
  };
  q([0, 0], [m, 0], [m, r]);
  run(r, L / 2 - r);
  q([m, L / 2 - r], [m, L / 2], [D, L / 2]);
  q([D, L / 2], [m, L / 2], [m, L / 2 + r]);
  run(L / 2 + r, L - r);
  q([m, L - r], [m, L], [0, L]);
  // A hand's tremor across the stroke, and the second half a touch deeper than the first.
  const phase = rand() * 6, amp = 0.35 + rand() * 0.35, lean = (rand() - 0.5) * 0.06 * D;
  return pts.map(([u, v]): Point => [u + Math.sin(v / 19 + phase) * amp + (v / L) * lean, v]);
}

const braceDepth = (L: number) => Math.min(15, Math.max(8, L * 0.09));
const circlePad = (t: AnnotationRect) => ({ x: Math.min(14, 5 + t.h * 0.12), y: Math.min(16, 3 + t.h * 0.3) });

/** How far the pointer reaches past the target towards the note, so the note clears it. */
function reach(pointer: AnnotationPointer, side: AnnotationSide, t: AnnotationTarget) {
  const across = side === 'left' || side === 'right';
  switch (pointer) {
    case 'bracket': return 8 + braceDepth(across ? t.box.h + 4 : t.box.w + 4);
    case 'circle': return t.inline && across ? 0 : across ? circlePad(t.box).x : circlePad(t.box).y;
    case 'underline': return side === 'below' ? 10 : 0;
    default: return 0;
  }
}

/** The space between what the pointer reaches and the note's ink, by default. */
export const annotationGap = (pointer: AnnotationPointer, side: AnnotationSide) =>
  pointer === 'arrow' ? (side === 'left' || side === 'right' ? 92 : 56) : 18;

/** The pointer's strokes, in a box of their own, from the note's ink (in the same frame as the target) to the target. */
function pointerFor(pointer: AnnotationPointer, side: AnnotationSide, t: AnnotationTarget, note: Ink, first: Ink, { bend, seed }: { bend: number; seed: number }): { box: AnnotationRect; strokes: Stroke[] } | null {
  const T = t.box;
  const inBox = (pts: Point[], pad: number) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const box = { x: Math.floor(x0 - pad), y: Math.floor(y0 - pad), w: 0, h: 0 };
    box.w = Math.ceil(x1 + pad) - box.x;
    box.h = Math.ceil(y1 + pad) - box.y;
    return box;
  };
  switch (pointer) {
    case 'arrow': {
      const fy = (first.y0 + first.y1) / 2;
      let a: Point, b: Point, k = bend;
      if (side === 'right' || side === 'left') {
        const right = side === 'right';
        a = [right ? note.x0 - 8 : note.x1 + 8, fy];
        // To words in a paragraph, over the line onto their top; to a box, its near edge.
        b = t.inline
          ? [t.first.x + t.first.w * (right ? 0.8 : 0.2), t.first.y - 2]
          : [right ? T.x + T.w + 8 : T.x - 8, T.y + T.h / 2];
        if (!right) k = -bend;
      } else {
        const above = side === 'above';
        const line = above ? t.first : t.last;
        a = [note.x0 + Math.min(28, (note.x1 - note.x0) * 0.3), above ? note.y1 + 6 : note.y0 - 6];
        b = [Math.min(Math.max(a[0] - 34, line.x + 6), line.x + line.w - 6), above ? line.y - 6 : line.y + line.h + 6];
        if (above) k = -bend;
      }
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 12) return null;
      const box = inBox([a, b], Math.abs(k) * len * 0.6 + 14);
      const share = ([x, y]: Point): [number, number] => [(x - box.x) / box.w, (y - box.y) / box.h];
      return { box, strokes: inkArrow({ w: box.w, h: box.h, kind: 'curved', from: share(a), to: share(b), bend: k, seed, head: 10, step: 7 }) };
    }
    case 'bracket': {
      const across = side === 'left' || side === 'right';
      const L = (across ? T.h : T.w) + 4;
      const D = braceDepth(L);
      const pts = brace(L, D, seed).map(([u, v]): Point =>
        side === 'right' ? [t.margin.x + t.margin.w + 8 + u, T.y - 2 + v]
        : side === 'left' ? [t.margin.x - 8 - u, T.y - 2 + v]
        : side === 'above' ? [T.x - 2 + v, T.y - 8 - u]
        : [T.x - 2 + v, T.y + T.h + 8 + u]);
      const box = inBox(pts, 4);
      return { box, strokes: paced([{ pts: pts.map(([x, y]): Point => [x - box.x, y - box.y]), pen: 1 }], 7) };
    }
    case 'circle': {
      const o = t.inline ? t.first : T;
      const p = circlePad(o);
      const box = { x: Math.round(o.x - p.x), y: Math.round(o.y - p.y), w: Math.round(o.w + p.x * 2), h: Math.round(o.h + p.y * 2) };
      return { box, strokes: inkLoop({ w: box.w, h: box.h, seed }) };
    }
    case 'underline': {
      // A stroke under each line the words take, one after another.
      const marks = t.lines.map((l) => ({ x: Math.round(l.x - 3), y: Math.round(l.y + l.h - 5), w: Math.round(l.w + 6), h: 12 }));
      const box = inBox(marks.flatMap((m): Point[] => [[m.x, m.y], [m.x + m.w, m.y + m.h]]), 0);
      const move = (k: Stroke, dx: number, dy: number): Stroke => ({ ...k, d: k.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${(+x + dx).toFixed(1)} ${(+y + dy).toFixed(1)}`) });
      return { box, strokes: marks.flatMap((m, i) => inkUnderline({ w: m.w, h: m.h, seed: seed + i }).map((k) => move(k, m.x - box.x, m.y - box.y))) };
    }
    default:
      return null;
  }
}

export interface AnnotationPlan {
  /** The side it was set on; in the flow, where it fell (above or below). */
  side: AnnotationSide;
  /** Set in the page's flow where it was put, there being no room beside the target. */
  flow: boolean;
  note: NoteLayout;
  /** The note's box's corner. */
  at: { x: number; y: number };
  pointer: { box: AnnotationRect; strokes: Stroke[] } | null;
  /** Everything it draws, the note's ink and the pointer: one drawing, timed as one. */
  group: AnnotationRect;
}

/**
 * Where a note goes beside a target, and its pointer, in one frame (the
 * target's box measured from wherever the note is laid out): to the `side`
 * of the target, clear of the pointer by `gap`, inside `bounds` across (a
 * note over or under it stays `inside`, its box, as well). Words
 * in a paragraph are noted in its margin, level with them. Null if it does
 * not fit there. `y` sets the note's top instead (in the flow, under or over
 * the target).
 */
export function planAnnotation(o: {
  t: AnnotationTarget;
  note: NoteLayout;
  side: AnnotationSide;
  pointer: AnnotationPointer;
  gap?: number;
  size: number;
  bend: number;
  seed: number;
  bounds: { x0: number; x1: number };
  inside?: { x0: number; x1: number };
  y?: number;
}): AnnotationPlan | null {
  const { t, note: N, side, pointer, size, bounds } = o;
  const T = t.box, M = t.margin;
  const G = reach(pointer, side, t) + (o.gap ?? annotationGap(pointer, side));
  const firstMid = (N.first.y0 + N.first.y1) / 2;
  let x: number, y: number;
  if (side === 'right' || side === 'left') {
    x = side === 'right' ? M.x + M.w + G - N.ink.x0 : M.x - G - N.ink.x1;
    // An arrow leaves from the first line, a little above what it points at; anything else sits level with it.
    const level = t.inline ? t.first.y + t.first.h / 2 : T.y + T.h / 2;
    y = pointer === 'arrow' ? level - size * 0.42 - firstMid : level - (N.ink.y0 + N.ink.y1) / 2;
    if (x + N.ink.x0 < bounds.x0 - 0.5 || x + N.ink.x1 > bounds.x1 + 0.5) return null;
  } else {
    const line = side === 'above' ? t.first : t.last;
    // Over or under it; an arrow's note starts a little right of its middle, so the arrow comes in at a slant.
    x = pointer === 'arrow' ? line.x + Math.min(line.w / 2, 60) + 26 - N.ink.x0 : line.x + line.w / 2 - (N.ink.x0 + N.ink.x1) / 2;
    const room = o.inside ?? bounds;
    x = Math.max(room.x0 - N.ink.x0, Math.min(x, room.x1 - N.ink.x1));
    y = side === 'above' ? T.y - G - N.ink.y1 : T.y + T.h + G - N.ink.y0;
  }
  if (o.y !== undefined) y = o.y;
  x = Math.round(x);
  y = Math.round(y);
  const ink = { x0: x + N.ink.x0, y0: y + N.ink.y0, x1: x + N.ink.x1, y1: y + N.ink.y1 };
  const first = { x0: x + N.first.x0, y0: y + N.first.y0, x1: x + N.first.x1, y1: y + N.first.y1 };
  const p = pointerFor(pointer, side, t, ink, first, o);
  let g: Ink = ink;
  if (p) g = union(g, { x0: p.box.x, y0: p.box.y, x1: p.box.x + p.box.w, y1: p.box.y + p.box.h })!;
  const group = { x: Math.floor(g.x0), y: Math.floor(g.y0), w: 0, h: 0 };
  group.w = Math.ceil(g.x1) - group.x;
  group.h = Math.ceil(g.y1) - group.y;
  return { side, flow: o.y !== undefined, note: N, at: { x, y }, pointer: p, group };
}

export interface AnnotationOptions {
  /** The note. `\n` breaks a line; lines wrap at `width`. */
  text: string;
  font?: AnnotationFont;
  /** px to the em. */
  size?: number;
  /** The widest a line runs before it wraps, in px. */
  width?: number;
  /** The pen's colour. */
  color?: string;
  strokeWidth?: number;
  side?: AnnotationSide;
  pointer?: AnnotationPointer;
  /** What it is about: an element, or a selector for one. None: the note stands alone, in the flow. */
  target?: Element | string | null;
  /** Where a selector `target` is looked for first: the wrapped content. */
  within?: Element | null;
  gap?: number;
  /** How far an arrow bows, as a share of its length. */
  bend?: number;
  seed?: number;
  trigger?: InkTrigger;
  /** With `view`, how long the note and its pointer take, in ms. */
  duration?: number;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A placed host is a point at its containing block's corner, the note laid out from it; a host in the flow takes the note's room where it was put. */
const PLACED = 'position:absolute;left:0;top:0;width:0;height:0';

function measureTarget(el: Element, origin: DOMRect, k: number): AnnotationTarget {
  const rel = (r: DOMRectReadOnly): AnnotationRect => ({ x: (r.left - origin.left) / k, y: (r.top - origin.top) / k, w: r.width / k, h: r.height / k });
  const box = rel(el.getBoundingClientRect());
  const lines = [...el.getClientRects()].filter((r) => r.width > 1 && r.height > 1).map(rel);
  const inline = el instanceof HTMLElement && getComputedStyle(el).display === 'inline';
  const block = inline ? rel(blockOf(el).getBoundingClientRect()) : box;
  return { box, lines: lines.length ? lines : [box], first: lines[0] ?? box, last: lines[lines.length - 1] ?? box, margin: { x: block.x, y: box.y, w: block.w, h: box.h }, inline };
}

/**
 * ink-annotation's pen: a handwritten note laid out in `host`, written with
 * svg-scroll-draw/write's scrollWrite a line at a time, then its pointer to
 * the target drawn by svg-scroll-draw, all as one drawing: tied to the scroll
 * (the last stroke landing as the drawing reaches the middle of the screen)
 * or played once in view. Beside the target when there is room on its
 * `side`, in the flow where `host` was put when there is not. Measured again
 * when the target, the page or the fonts change. Each written line keeps
 * scrollWrite's visually hidden copy of its words, for screen readers.
 * Shaped as a Svelte action.
 */
export function annotate(host: HTMLElement, options: AnnotationOptions) {
  let opts = options;
  const original = { html: host.innerHTML, style: host.getAttribute('style') };
  const played = { done: false };
  let teardown: (() => void) | null = null;
  let built = '';
  let raf = 0;
  const ro = new ResizeObserver(() => soon());

  const resolve = (): Element | null => {
    const t = opts.target;
    if (!t) return null;
    return typeof t === 'string' ? opts.within?.querySelector(t) ?? document.querySelector(t) : t;
  };

  function measure(): AnnotationPlan {
    const { text, font = 'script', size = 40, width = 240, side = 'right', pointer = 'arrow', gap, bend = 0.3, seed = 1 } = opts;
    const el = resolve();
    if (!el) {
      const note = noteLayout(text, { font, size, width: Math.min(width, host.parentElement?.clientWidth || width) });
      host.style.cssText = `position:relative;display:block;width:${note.w}px;max-width:100%;height:${note.h}px`;
      const g = note.ink;
      return { side, flow: true, note, at: { x: 0, y: 0 }, pointer: null, group: { x: Math.floor(g.x0), y: Math.floor(g.y0), w: Math.ceil(g.x1 - g.x0) + 1, h: Math.ceil(g.y1 - g.y0) + 1 } };
    }
    const html = el as HTMLElement;
    const scale = (r: DOMRect) => (html.offsetWidth ? r.width / html.offsetWidth : 1) || 1;
    const frame = () => {
      const origin = host.getBoundingClientRect();
      const k = scale(el.getBoundingClientRect());
      const vw = document.documentElement.clientWidth;
      const bounds = { x0: (8 - origin.left) / k, x1: (vw - 8 - origin.left) / k };
      // Over or under the target, the note stays in the box it is laid out in too: its containing block, or the host itself in the flow.
      const cb = host.style.position === 'relative' ? host : (host.offsetParent as HTMLElement | null);
      const box = cb && cb !== document.body ? cb.getBoundingClientRect() : null;
      const inside = box ? { x0: Math.max(bounds.x0, (box.left - origin.left) / k), x1: Math.min(bounds.x1, (box.right - origin.left) / k) } : bounds;
      return { t: measureTarget(el, origin, k), bounds, inside };
    };
    const base = { side, pointer, gap, size, bend, seed };

    // Beside the target, narrower if that is what it takes.
    host.style.cssText = PLACED;
    let { t, bounds, inside } = frame();
    let note = noteLayout(text, { font, size, width });
    const room = side === 'right' ? bounds.x1 - (t.margin.x + t.margin.w) - reach(pointer, side, t) - (gap ?? annotationGap(pointer, side))
      : side === 'left' ? t.margin.x - reach(pointer, side, t) - (gap ?? annotationGap(pointer, side)) - bounds.x0
      : inside.x1 - inside.x0;
    if (note.ink.x1 - note.ink.x0 > room && room >= Math.min(width, 150)) note = noteLayout(text, { font, size, width: Math.floor(room) - 4 });
    const beside = planAnnotation({ ...base, t, note, bounds, inside });
    if (beside) return beside;

    // No room: in the flow where the host was put, under the target (or over it, if the host comes first).
    const below = !!(el.compareDocumentPosition(host) & Node.DOCUMENT_POSITION_FOLLOWING);
    const flowSide: AnnotationSide = below ? 'below' : 'above';
    const across = Math.min(width, host.parentElement?.clientWidth || width);
    note = noteLayout(text, { font, size, width: across });
    const space = Math.round(reach(pointer, flowSide, t) + (pointer === 'none' ? 8 : Math.min(gap ?? annotationGap(pointer, flowSide), 44)));
    host.style.cssText = `position:relative;display:block;height:${note.h + space}px`;
    ({ t, bounds, inside } = frame());
    return planAnnotation({ ...base, side: flowSide, t, note, bounds, inside, y: below ? space - note.ink.y0 : 0 })!;
  }

  function build(plan: AnnotationPlan) {
    const { font = 'script', size = 40, color = 'currentColor', strokeWidth = 1.6, trigger = 'scroll', duration = 3200 } = opts;
    const { group: G, at, note, pointer } = plan;
    const group = document.createElement('div');
    group.setAttribute('data-ink-group', '');
    group.style.cssText = `position:absolute;left:${G.x}px;top:${G.y}px;width:${G.w}px;height:${G.h}px;pointer-events:none`;
    // In the page before the engines start: they measure what they draw.
    host.textContent = '';
    host.appendChild(group);
    const engines: { engine: ScrollDrawInstance; span: [number, number]; last?: number }[] = [];
    let t = 0;
    note.lines.forEach((line, i) => {
      if (i) t += LINE_LIFT;
      const from = t;
      t += line.run;
      if (!line.text) return;
      const span = document.createElement('span');
      span.style.cssText = `position:absolute;display:block;left:${at.x - G.x}px;top:${at.y + line.y - G.y}px;width:${line.w}px;height:${size}px;line-height:0;color:${color}`;
      group.appendChild(span);
      engines.push({ engine: scrollWrite(span, { text: line.text, font, size, strokeWidth, color }), span: [from, t] });
      const svg = span.querySelector('svg');
      svg?.setAttribute('data-ink', trigger);
      if (svg) svg.style.display = 'block';
    });
    if (pointer) {
      const svg = document.createElementNS(SVG_NS, 'svg');
      const { box, strokes } = pointer;
      const attrs: Record<string, string> = {
        width: String(box.w), height: String(box.h), viewBox: `0 0 ${box.w} ${box.h}`, fill: 'none', stroke: color,
        'stroke-width': String(strokeWidth), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
        focusable: 'false', 'data-ink': trigger, 'data-scroll-draw-pending': '',
        style: `position:absolute;left:${box.x - G.x}px;top:${box.y - G.y}px;overflow:visible`,
      };
      for (const k in attrs) svg.setAttribute(k, attrs[k]);
      for (const s of strokes) svg.appendChild(document.createElementNS(SVG_NS, 'path')).setAttribute('d', s.d);
      group.appendChild(svg);
      const n = strokes.length;
      const length = [...svg.querySelectorAll('path')].reduce((sum, p) => sum + p.getTotalLength(), 0);
      t += POINTER_LIFT;
      const from = t;
      t += length / size;
      // Even pieces in turn: the pen keeps one speed down the line and round the head.
      engines.push({ engine: scrollDraw(svg, { selector: 'path', stagger: staggerFor(n, n - 1), easing: 'linear', native: false, progressVar: false, trigger: scrollWindow(n - 1) }), span: [from, t] });
    }
    for (const e of engines) e.span = [e.span[0] / (t || 1), e.span[1] / (t || 1)];

    const seek = (g: number) => {
      for (const e of engines) {
        const [a, b] = e.span;
        const v = clamp01(b > a ? (g - a) / (b - a) : +(g >= b));
        if (e.last !== v) e.engine.seek((e.last = v));
      }
    };
    let off = () => {};
    if (!reduced()) {
      if (trigger === 'scroll') {
        // The window scrollWindow() gives a drawing: from its centre at `start` of the screen to `end`.
        const w = scrollWindow(0);
        const from = parseFloat(w.start.split(' ')[1]) / 100, to = parseFloat(w.end.split(' ')[1]) / 100;
        let frame = 0;
        const update = () => {
          frame = 0;
          const r = group.getBoundingClientRect();
          seek(clamp01((from * innerHeight - (r.top + r.height / 2)) / ((from - to) * innerHeight)));
        };
        const later = () => { if (!frame) frame = requestAnimationFrame(update); };
        update();
        addEventListener('scroll', later, { passive: true });
        addEventListener('resize', later);
        off = () => { cancelAnimationFrame(frame); removeEventListener('scroll', later); removeEventListener('resize', later); };
      } else if (played.done) {
        seek(1);
      } else {
        seek(0);
        let frame = 0;
        const io = new IntersectionObserver((entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io.disconnect();
          const t0 = performance.now();
          const step = (now: number) => {
            const g = Math.min(1, (now - t0) / duration);
            seek(g);
            if (g < 1) frame = requestAnimationFrame(step);
            else played.done = true;
          };
          frame = requestAnimationFrame(step);
        }, { threshold: 0.25 });
        io.observe(group);
        off = () => { io.disconnect(); cancelAnimationFrame(frame); };
      }
    }
    // Reduced motion turned on mid-visit: svg-scroll-draw finishes the strokes; stop moving them.
    const media = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    const onMotion = () => { if (media?.matches) { off(); off = () => {}; } };
    media?.addEventListener('change', onMotion);
    return () => {
      off();
      media?.removeEventListener('change', onMotion);
      engines.forEach((e) => e.engine.destroy());
      group.remove();
    };
  }

  const keyOf = (p: AnnotationPlan) => JSON.stringify([p.note.lines.map((l) => l.text), p.at, p.pointer?.box, p.group, p.side, p.flow]);

  function run(force = false) {
    raf = 0;
    const plan = measure();
    const key = keyOf(plan);
    if (!force && key === built) return;
    teardown?.();
    built = key;
    teardown = build(plan);
  }
  function soon() { if (!raf) raf = requestAnimationFrame(() => run()); }

  function watch() {
    ro.disconnect();
    const el = resolve();
    // The target, the paragraph a word in it reflows in, and the box the note is laid out in.
    for (const e of [host.parentElement, el, el instanceof HTMLElement && getComputedStyle(el).display === 'inline' ? blockOf(el) : null]) if (e) ro.observe(e);
  }

  watch();
  run(true);
  addEventListener('resize', soon);
  document.fonts?.ready.then(() => soon());

  return {
    update(next: AnnotationOptions) {
      const keys = new Set([...Object.keys(opts), ...Object.keys(next)] as (keyof AnnotationOptions)[]);
      if ([...keys].every((k) => Object.is(opts[k], next[k]))) return;
      opts = next;
      watch();
      run(true);
    },
    destroy() {
      cancelAnimationFrame(raf);
      removeEventListener('resize', soon);
      ro.disconnect();
      teardown?.();
      teardown = null;
      host.innerHTML = original.html;
      if (original.style === null) host.removeAttribute('style');
      else host.setAttribute('style', original.style);
    },
  };
}
