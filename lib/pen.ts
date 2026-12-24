/**
 * pen — a small pen for animated line drawings on a canvas. An effect is one
 * function that draws a single moment, `t` from 0 to 1, with nothing but lines:
 * play it as a loop, or tie `t` to the scroll.
 *
 * Shapes hide what is behind them by erasing it, so a drawing has no
 * background of its own and sits on any page, light or dark.
 *
 * Part of scrollfx (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 */

export type Pt = [number, number];

export interface Line {
  /** 0 is the ink, 1 the accent pen. */
  pen?: 0 | 1;
  /** Line width, in the drawing's own units. */
  w?: number;
  closed?: boolean;
  /** Erase what is behind the shape first. */
  solid?: boolean;
  /** Draw only this part of the line, 0 to 1. */
  from?: number;
  to?: number;
}

export interface Effect {
  id: string;
  title: string;
  family: string;
  /** One line on what moves. */
  note: string;
  /** How long one loop takes, in seconds. */
  seconds: number;
  size: [number, number];
  /** The moment to show when nothing may move. */
  still: number;
  draw: (p: Pen, t: number) => void;
}

export const TAU = Math.PI * 2;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** How far `t` is from a to b, eased at both ends. */
export const ease = (t: number, a = 0, b = 1) => {
  const k = clamp((t - a) / (b - a));
  return k * k * (3 - 2 * k);
};
/** `n` + 1 values of a function over 0 to 1. */
export const along = <T,>(n: number, fn: (k: number, i: number) => T): T[] => Array.from({ length: n + 1 }, (_, i) => fn(i / n, i));

/** Points of an ellipse, or of a part of one. */
export function oval(cx: number, cy: number, rx: number, ry = rx, a = 0, b = TAU, turn = 0): Pt[] {
  const c = Math.cos(turn), s = Math.sin(turn);
  return along(Math.max(8, Math.ceil((Math.abs(b - a) / TAU) * 72)), (k) => {
    const v = lerp(a, b, k), x = Math.cos(v) * rx, y = Math.sin(v) * ry;
    return [cx + x * c - y * s, cy + x * s + y * c];
  });
}

/** A smooth curve through a few points. */
export function curve(pts: Pt[], closed = false, steps = 10): Pt[] {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  const out: Pt[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < steps; k++) {
      const u = k / steps, u2 = u * u, u3 = u2 * u;
      const f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(closed ? [...out[0]] : pts[n - 1]);
  return out;
}

/** Move, turn and scale points. */
export const move = (pts: Pt[], x: number, y: number, turn = 0, size = 1): Pt[] => {
  const c = Math.cos(turn) * size, s = Math.sin(turn) * size;
  return pts.map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
};

/** Chance that repeats: the same numbers, 0 to 1, for the same seed. Math.random() would flicker. */
export function random(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth noise over x and y, about -0.7 to 0.7: hills, smoke, a wandering line. */
export function noise2(seed: number) {
  const rand = random(seed);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  const perm = [...p, ...p];
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const grad = (h: number, x: number, y: number) => ((h & 1) ? -x : x) + ((h & 2) ? -y : y);
  return (x: number, y: number) => {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    x -= Math.floor(x);
    y -= Math.floor(y);
    const u = fade(x);
    const v = fade(y);
    const a = perm[X] + Y;
    const b = perm[X + 1] + Y;
    const l1 = grad(perm[a], x, y) + u * (grad(perm[b], x - 1, y) - grad(perm[a], x, y));
    const l2 = grad(perm[a + 1], x, y - 1) + u * (grad(perm[b + 1], x - 1, y - 1) - grad(perm[a + 1], x, y - 1));
    return l1 + v * (l2 - l1);
  };
}

export class Pen {
  private c: CanvasRenderingContext2D;
  private inks: [string, string];
  private weight: number;
  constructor(c: CanvasRenderingContext2D, inks: [string, string], weight = 1.3) {
    this.c = c;
    this.inks = inks;
    this.weight = weight;
  }

  private path(list: Pt[][], closed?: boolean) {
    this.c.beginPath();
    for (const pts of list) {
      pts.forEach(([x, y], i) => (i ? this.c.lineTo(x, y) : this.c.moveTo(x, y)));
      if (closed) this.c.closePath();
    }
  }

  line(pts: Pt[], { pen = 0, w = this.weight, closed, solid, from = 0, to = 1 }: Line = {}) {
    if (pts.length < 2 || w <= 0 || to <= from) return;
    if (solid) this.erase(pts);
    if (from > 0 || to < 1) {
      pts = part(closed ? [...pts, pts[0]] : pts, from, to);
      closed = false;
    }
    this.lines([pts], { pen, w, closed });
  }

  /** Many lines in one go, all alike. Far quicker than one at a time: spokes, grass, rain, the faces of a mesh. */
  lines(list: Pt[][], { pen = 0, w = this.weight, closed, solid }: Pick<Line, 'pen' | 'w' | 'closed' | 'solid'> = {}) {
    if (!list.length || w <= 0) return;
    if (solid) this.erase(...list);
    this.path(list, closed);
    this.c.lineWidth = w;
    this.c.strokeStyle = this.inks[pen];
    this.c.stroke();
  }

  /** Several shapes as one solid thing, with one outline round them all: the tubes of a frame, an arm and its hand. */
  union(shapes: Pt[][], { pen, w = this.weight }: Pick<Line, 'pen' | 'w'> = {}) {
    this.lines(shapes, { pen, w: w * 2, closed: true });
    for (const s of shapes) this.erase(s);
  }

  /** Wipe a shape clean, or several. */
  erase(...shapes: Pt[][]) {
    this.c.globalCompositeOperation = 'destination-out';
    // All the same way round, or two that overlap would cancel out and leave a hole.
    this.path(shapes.length > 1 ? shapes.map((s) => (area(s) < 0 ? [...s].reverse() : s)) : shapes, true);
    this.c.fill();
    this.c.globalCompositeOperation = 'source-over';
  }

  /** Fill a shape so that it reads dark, or light, whichever way round the page is: a pupil, a glint. */
  tone(pts: Pt[], tone: 'dark' | 'light') {
    if (isLight(this.inks[0]) === (tone === 'dark')) return this.erase(pts);
    this.path([pts], true);
    this.c.fillStyle = this.inks[0];
    this.c.fill();
  }

  /** Whatever `fn` draws stays inside the shape. */
  inside(pts: Pt[], fn: () => void) {
    this.c.save();
    this.path([pts], true);
    this.c.clip();
    fn();
    this.c.restore();
  }

  /** Whatever `fn` draws is moved, and scaled and turned (in radians) if you like. */
  at(x: number, y: number, fn: () => void, size = 1, turn = 0) {
    this.c.save();
    this.c.translate(x, y);
    this.c.rotate(turn);
    this.c.scale(size, size);
    fn();
    this.c.restore();
  }

  /** Fill a shape with parallel lines. `angle` in degrees. */
  hatch(pts: Pt[], { gap = 5, angle = 60, shift = 0, pen, w = 0.9 }: Pick<Line, 'pen' | 'w'> & { gap?: number; angle?: number; shift?: number } = {}) {
    const a = (angle * Math.PI) / 180, [ux, uy] = [Math.cos(a), Math.sin(a)];
    let [lo, hi, s0, s1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const [x, y] of pts) {
      const across = -x * uy + y * ux, down = x * ux + y * uy;
      lo = Math.min(lo, across); hi = Math.max(hi, across);
      s0 = Math.min(s0, down); s1 = Math.max(s1, down);
    }
    const rows: Pt[][] = [];
    for (let v = Math.ceil((lo - shift) / gap) * gap + shift; v < hi; v += gap) rows.push([[-v * uy + s0 * ux, v * ux + s0 * uy], [-v * uy + s1 * ux, v * ux + s1 * uy]]);
    this.inside(pts, () => this.lines(rows, { pen, w }));
  }

  dot(x: number, y: number, r = 1.2, pen: 0 | 1 = 0) {
    this.c.beginPath();
    this.c.arc(x, y, r, 0, TAU);
    this.c.fillStyle = this.inks[pen];
    this.c.fill();
  }
}

const area = (pts: Pt[]) => pts.reduce((sum, [x, y], i) => { const [a, b] = pts[(i + 1) % pts.length]; return sum + x * b - a * y; }, 0);

const light = new Map<string, boolean>();
/** Whether a colour, in any form CSS takes, is a light one. */
function isLight(color: string) {
  let v = light.get(color);
  if (v === undefined) {
    const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!;
    c.fillStyle = color;
    c.fillRect(0, 0, 1, 1);
    const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
    light.set(color, (v = r * 0.3 + g * 0.59 + b * 0.11 > 128));
  }
  return v;
}

function part(pts: Pt[], from: number, to: number): Pt[] {
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = len[len.length - 1], a = from * total, b = to * total;
  const at = (v: number): Pt => {
    let i = 1;
    while (i < len.length - 1 && len[i] < v) i++;
    const k = clamp((v - len[i - 1]) / (len[i] - len[i - 1] || 1));
    return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)];
  };
  return [at(a), ...pts.filter((_, i) => len[i] > a && len[i] < b), at(b)];
}

/** Draw one moment of an effect on a canvas, as sharp as the screen allows. */
export function drawAt(canvas: HTMLCanvasElement, effect: Effect, t: number, { ink, accent = '#e0482a', weight }: { ink?: string; accent?: string; weight?: number } = {}) {
  const c = canvas.getContext('2d');
  if (!c || !canvas.clientWidth) return;
  const [w, h] = effect.size;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const [cw, ch] = [Math.round(canvas.clientWidth * dpr), Math.round(canvas.clientHeight * dpr)];
  if (canvas.width !== cw || canvas.height !== ch) [canvas.width, canvas.height] = [cw, ch];
  const k = Math.min(cw / w, ch / h);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, cw, ch);
  c.setTransform(k, 0, 0, k, (cw - w * k) / 2, (ch - h * k) / 2);
  c.lineCap = c.lineJoin = 'round';
  effect.draw(new Pen(c, [ink ?? getComputedStyle(canvas).color, accent], weight), t);
}
