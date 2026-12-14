/**
 * route-core — what ink-route shares, in no framework: the plotted route (a
 * wandering path across a small map sheet, made from a seed), the sheet's
 * ruling, the three markers, and plotRoute(), the pen that travels it. A
 * marker rides the route with svg-scroll-draw/follow's scrollFollow, turned to
 * the path's direction and drawing the line up to its tip, and each stop's
 * name is written beside the route, in a Hershey single-stroke font with
 * scrollWrite, as the marker passes it. All of it is one drawing: tied to the
 * scroll (the marker reaching the end as the sheet reaches the middle of the
 * screen) or played once in view. The React, Vue and Svelte components all
 * draw with it, so they draw alike.
 *
 * plotRoute() has the shape of a Svelte action (`use:plotRoute={options}`);
 * React and Vue call it from an effect and a mounted hook.
 *
 * Part of scrollfx (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: svg-scroll-draw 2.32 or later (follow, write) and lib/plotter (installed with it).
 */

import { scrollFollow, type ScrollFollowInstance } from 'svg-scroll-draw/follow';
import { scrollWrite, writePaths } from 'svg-scroll-draw/write';
import { random, route, scrollWindow } from './plotter';

export type RouteMarker = 'pen' | 'plane' | 'pin';
export type RouteTrigger = 'scroll' | 'view';

export interface RouteStop {
  label: string;
  /** How far along the route it is, 0 to 1. Left out, the stops are spread evenly, the first at the start and the last at the end. */
  at?: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const f = (v: number) => v.toFixed(1);
type Pt = [number, number];

/** The stops with every `at` filled in: the ones without are spread evenly along the route. */
export function routeStops(stops: RouteStop[]): { label: string; at: number }[] {
  const n = stops.length;
  return stops.map((s, i) => ({ label: s.label, at: clamp01(s.at ?? (n > 1 ? i / (n - 1) : 1)) }));
}

/** A pleasing route across a width × height sheet, from a seed: left to right, rising and falling, each leg bowed a little. */
export function wanderingRoute({ seed = 1, width = 1000, height = 560 }: { seed?: number; width?: number; height?: number } = {}): string {
  const rand = random(seed * 7919 + 13);
  const n = 6;
  const flip = rand() < 0.5;
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const inner = i > 0 && i < n - 1;
    const x = width * (0.1 + (0.8 * i) / (n - 1)) + (inner ? (rand() - 0.5) * width * 0.05 : 0);
    const high = (i % 2 === 0) !== flip;
    pts.push([x, height * ((high ? 0.3 : 0.7) + (rand() - 0.5) * 0.14)]);
  }
  return route(pts, seed, 0.16);
}

/** A closed curve through points (Catmull-Rom as cubic Béziers). */
function closed(pts: Pt[]): string {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], e = pts[(i + 2) % n];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + 'Z';
}

export interface RouteSheet {
  /** The double neatline round the sheet. */
  rules: string;
  /** Graticule ticks between its two lines. */
  ticks: string;
  /** Crosses where the grid meets. */
  grid: string;
  /** Contour rings round two hills. */
  hills: string;
}

/** The map sheet the route is plotted on: neatline, graticule, grid crosses and a couple of hills, as path data. */
export function routeSheet({ seed = 1, width: W = 1000, height: H = 560 }: { seed?: number; width?: number; height?: number } = {}): RouteSheet {
  const rect = (i: number) => `M${i} ${i}H${W - i}V${H - i}H${i}Z`;
  let ticks = '';
  for (let i = 1; i < 20; i++) {
    const x = f((W * i) / 20);
    ticks += `M${x} 10V17M${x} ${H - 17}V${H - 10}`;
  }
  for (let j = 1; j < 12; j++) {
    const y = f((H * j) / 12);
    ticks += `M10 ${y}H17M${W - 17} ${y}H${W - 10}`;
  }
  let grid = '';
  const step = W / 10, y0 = (H % step) / 2;
  for (let x = step; x < W - 1; x += step) {
    for (let y = y0 + step; y < H - step / 2; y += step) grid += `M${f(x - 5)} ${f(y)}H${f(x + 5)}M${f(x)} ${f(y - 5)}V${f(y + 5)}`;
  }
  const rand = random(seed * 31 + 7);
  let hills = '';
  for (let h = 0; h < 2; h++) {
    const cx = W * (h ? 0.18 + rand() * 0.2 : 0.6 + rand() * 0.22), cy = H * (h ? 0.18 + rand() * 0.25 : 0.55 + rand() * 0.25);
    const R = Math.min(W, H) * (0.15 + rand() * 0.07);
    const p1 = rand() * 6.28, p2 = rand() * 6.28;
    for (const ring of [1, 0.74, 0.5, 0.28]) {
      const pts: Pt[] = [];
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const r = R * ring * (1 + 0.14 * Math.sin(a * 2 + p1) + 0.09 * Math.sin(a * 3 + p2));
        pts.push([cx + r * Math.cos(a) * 1.4, cy + r * Math.sin(a)]);
      }
      hills += closed(pts);
    }
  }
  return { rules: rect(10) + rect(17), ticks, grid, hills };
}

interface Glyph {
  w: number;
  h: number;
  /** The point that rides the route, as a share of the glyph's box. */
  anchor: [number, number];
  /** Whether it turns to the path's direction unless told otherwise. */
  rotate: boolean;
  body: string;
}

const PAPER = 'var(--background, #fff)';

/** The built-in markers, drawn in line: a pen at the angle it is held, a plane seen from above, a map pin. */
export const GLYPHS: Record<RouteMarker, Glyph> = {
  // Its nib at the end of the line, the barrel trailing behind it, up and to the left.
  pen: {
    w: 44, h: 36, anchor: [42 / 44, 30 / 36], rotate: false,
    body: `<g transform="translate(42 30) rotate(208)" fill="${PAPER}"><path d="M0 0L10 -3.4V3.4Z"/><rect x="10" y="-3.6" width="30" height="7.2" rx="2"/><path d="M16 -3.6V3.6M33 -3.6V3.6" fill="none"/></g>`,
  },
  plane: {
    w: 40, h: 40, anchor: [0.5, 0.5], rotate: true,
    body: `<g fill="${PAPER}"><path d="M3 20C10 17 29 17 38 20C29 23 10 23 3 20Z"/><path d="M24 18.6L13 3.5H18.5L33 18.6M24 21.4L13 36.5H18.5L33 21.4"/><path d="M8 18.8L3 10.5H6.5L13 18M8 21.2L3 29.5H6.5L13 22"/></g>`,
  },
  pin: {
    w: 32, h: 40, anchor: [0.5, 38 / 40], rotate: false,
    body: `<path d="M16 38C16 38 4 25.5 4 15.5A12 12 0 0 1 28 15.5C28 25.5 16 38 16 38Z" fill="currentColor"/><circle cx="16" cy="15.5" r="4.6" fill="${PAPER}" stroke="none"/>`,
  },
};

/** A marker's svg, `px` tall at most. */
export function glyphSvg(kind: RouteMarker, px: number): string {
  const g = GLYPHS[kind];
  const s = px / Math.max(g.w, g.h);
  return `<svg width="${f(g.w * s)}" height="${f(g.h * s)}" viewBox="0 0 ${g.w} ${g.h}" fill="none" stroke="currentColor" stroke-width="${f(1.5 / s)}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false" style="display:block;overflow:visible">${g.body}</svg>`;
}

export interface RouteOptions {
  stops: RouteStop[];
  /** A built-in marker, or `custom` when the marker's own element holds the children you gave. */
  marker: RouteMarker | 'custom';
  /** Turn the marker to the path's direction. Default: a plane does, a pen and a pin hold their angle. */
  rotate?: boolean;
  /** Degrees added to its turn. */
  angle?: number;
  /** The point of the marker that rides the route, as a share of its box. Default: a pen's nib, a pin's point, the centre of the rest. */
  anchor?: [number, number];
  /** The pen's colour: the route, the stops and the marker. */
  penColor?: string;
  /** The colour the names are written in. */
  inkColor?: string;
  /** The route's line, in px on the screen. */
  strokeWidth?: number;
  /** The names' size, in px to the em, on a full-width sheet. */
  size?: number;
  /** The sheet's own size: its viewBox. */
  width: number;
  height: number;
  trigger?: RouteTrigger;
  /** With `view`, how long the route takes, in ms. */
  duration?: number;
}

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const SVG_NS = 'http://www.w3.org/2000/svg';

interface Label {
  text: string;
  at: number;
  engine: ReturnType<typeof scrollWrite>;
  span: HTMLElement;
  w: number;
  length: number;
  baseline: number;
  from: number;
  to: number;
  seen: number;
  ring: SVGCircleElement;
  dot: SVGCircleElement;
  passed: boolean;
}

/**
 * ink-route's pen: the route in `host`, a marker riding it with scrollFollow,
 * and each stop's name written beside the route with scrollWrite as the marker
 * passes it. `host` holds `[data-slot=path]` (the route, in an svg),
 * `[data-slot=stops]` (a group in that svg), `[data-slot=marker]` and
 * `[data-slot=labels]` (the names' layer, over the sheet). Measured again when
 * the sheet changes size: the names find room beside the route at every width.
 * Shaped as a Svelte action.
 */
export function plotRoute(host: HTMLElement, options: RouteOptions) {
  let opts = options;
  const played = { done: false };
  let teardown: (() => void) | null = null;
  let current: { place: () => void } | null = null;
  let built = '';
  let raf = 0;
  const ro = new ResizeObserver(() => soon());

  const part = <T extends Element>(slot: string) => host.querySelector<T>(`[data-slot="${slot}"]`);

  /** What the sheet's width decides: how big the names and the marker are drawn. */
  function fit() {
    const cw = host.clientWidth || opts.width;
    const scale = Math.min(1, cw / 760);
    return { size: Math.round(Math.max(13, (opts.size ?? 22) * scale)), glyph: Math.round(Math.min(46, Math.max(32, cw * 0.055))) };
  }

  function build(sized: ReturnType<typeof fit>) {
    const path = part<SVGPathElement>('path'), stopsLayer = part<SVGGElement>('stops'), marker = part<HTMLElement>('marker'), layer = part<HTMLElement>('labels');
    if (!path || !stopsLayer || !marker || !layer) return null;
    const { width, height, trigger = 'scroll', duration = 4200, penColor = 'currentColor', inkColor = 'currentColor', strokeWidth = 2.4 } = opts;
    const stops = routeStops(opts.stops).filter((s) => s.label.trim());
    const len = path.getTotalLength();
    const cleanups: (() => void)[] = [];

    // The marker: a built-in glyph, or what the caller put in it.
    const glyph = opts.marker === 'custom' ? null : GLYPHS[opts.marker];
    if (glyph) {
      marker.innerHTML = glyphSvg(opts.marker as RouteMarker, sized.glyph);
      cleanups.push(() => { marker.textContent = ''; });
    }
    const mstyle = marker.getAttribute('style');
    marker.style.color = penColor;
    marker.style.opacity = '1';
    cleanups.push(() => (mstyle === null ? marker.removeAttribute('style') : marker.setAttribute('style', mstyle)));

    // A ring on each stop, filled in once the marker has been.
    const labels: Label[] = [];
    for (const s of stops) {
      const p = path.getPointAtLength(len * s.at);
      const ring = document.createElementNS(SVG_NS, 'circle');
      ring.setAttribute('cx', f(p.x)); ring.setAttribute('cy', f(p.y)); ring.setAttribute('r', '7');
      ring.setAttribute('fill', PAPER); ring.setAttribute('vector-effect', 'non-scaling-stroke'); ring.setAttribute('stroke-width', '1.5');
      ring.style.opacity = '0.55';
      const dot = document.createElementNS(SVG_NS, 'circle');
      dot.setAttribute('cx', f(p.x)); dot.setAttribute('cy', f(p.y)); dot.setAttribute('r', '3');
      dot.setAttribute('fill', penColor); dot.setAttribute('stroke', 'none'); dot.style.opacity = '0';
      stopsLayer.append(ring, dot);

      const layout = writePaths(s.label, { font: 'roman', size: sized.size });
      const span = document.createElement('span');
      span.style.cssText = `position:absolute;display:block;left:0;top:0;width:${Math.ceil(layout.width) + 2}px;height:${sized.size}px;line-height:0;color:${inkColor};pointer-events:none`;
      layer.appendChild(span);
      const engine = scrollWrite(span, { text: s.label, font: 'roman', size: sized.size, strokeWidth: Math.max(1.2, sized.size / 15), color: inkColor });
      const svg = span.querySelector('svg');
      svg?.setAttribute('data-ink', trigger);
      if (svg) svg.style.display = 'block';
      labels.push({ text: s.label, at: s.at, engine, span, w: layout.width, length: layout.strokes.reduce((t, k) => t + k.length, 0), baseline: layout.baseline, from: 0, to: 1, seen: -1, ring, dot, passed: false });
    }
    cleanups.push(() => {
      for (const l of labels) { l.engine.destroy(); l.span.remove(); l.ring.remove(); l.dot.remove(); }
      path.style.removeProperty('stroke-width');
    });

    /** The names beside the route, where there is room, and when each is written. */
    const place = () => {
      const cw = host.clientWidth || width, ch = host.clientHeight || height;
      const k = cw / width;
      path.style.strokeWidth = f(strokeWidth / k);
      const samples: Pt[] = [];
      for (let i = 0; i <= 160; i++) {
        const p = path.getPointAtLength((len * i) / 160);
        samples.push([p.x * k, p.y * k]);
      }
      const size = sized.size, pad = 6, d = 15;
      const inkTop = (l: Label) => l.baseline - 0.7 * size;
      const inkH = size * 0.92;
      const taken: [number, number, number, number][] = [];
      for (const l of labels) {
        const p = path.getPointAtLength(len * l.at);
        const px = p.x * k, py = p.y * k;
        const t = inkTop(l);
        // Right of the stop, level with it; then above it, below it, to the left: whichever the route and the other names leave room in.
        const cands: { x: number; y: number; cost: number }[] = [
          { x: px + d, y: py - t - inkH / 2, cost: 0 },
          { x: px + d * 0.5, y: py - d - t - inkH, cost: 1 },
          { x: px + d * 0.5, y: py + d - t, cost: 1.5 },
          { x: px - d - l.w, y: py - t - inkH / 2, cost: 2 },
          { x: px - l.w - d * 0.5, y: py - d - t - inkH, cost: 3 },
          { x: px - l.w - d * 0.5, y: py + d - t, cost: 3.5 },
          { x: px - l.w / 2, y: py - d - t - inkH, cost: 4 },
          { x: px - l.w / 2, y: py + d - t, cost: 4.5 },
        ];
        let best = cands[0], bestCost = Infinity;
        for (const c of cands) {
          const box: [number, number, number, number] = [c.x - pad, c.y + t - pad, c.x + l.w + pad, c.y + t + inkH + pad];
          let cost = c.cost;
          for (const [sx, sy] of samples) if (sx > box[0] && sx < box[2] && sy > box[1] && sy < box[3]) cost += 4;
          for (const o of taken) if (box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1]) cost += 40;
          if (box[0] < 24 || box[2] > cw - 24 || box[1] < 24 || box[3] > ch - 24) cost += 25;
          if (cost < bestCost) { bestCost = cost; best = c; }
        }
        const x = Math.min(Math.max(best.x, 24), Math.max(24, cw - 24 - l.w)), y = Math.min(Math.max(best.y, 24 - t), Math.max(24 - t, ch - 24 - t - inkH));
        l.span.style.left = `${f(x)}px`;
        l.span.style.top = `${f(y)}px`;
        taken.push([x - pad, y + t - pad, x + l.w + pad, y + t + inkH + pad]);
        // The pen writes at the speed it travels: the name takes about as much route as it is long, a little faster.
        const share = Math.min(0.16, Math.max(0.035, (l.length * 0.55) / (len * k)));
        l.from = Math.min(l.at, 1 - share);
        l.to = l.from + share;
      }
    };
    place();

    /** One progress, 0 to 1 along the route, for everything: the names, and the rings the marker has passed. */
    const apply = (p: number) => {
      for (const l of labels) {
        const v = clamp01(l.to > l.from ? (p - l.from) / (l.to - l.from) : +(p >= l.to));
        if (v !== l.seen) l.engine.seek((l.seen = v));
        const passed = p >= l.at - 1e-3;
        if (passed !== l.passed) {
          l.passed = passed;
          l.ring.style.opacity = passed ? '1' : '0.55';
          l.dot.style.opacity = passed ? '1' : '0';
        }
      }
    };
    for (const l of labels) { l.ring.setAttribute('stroke', penColor); }

    const follow: ScrollFollowInstance = scrollFollow(marker, path, {
      rotate: opts.rotate ?? glyph?.rotate ?? false,
      angle: opts.angle ?? 0,
      anchor: opts.anchor ?? glyph?.anchor ?? [0.5, 0.5],
      draw: true,
      easing: 'linear',
      trigger: scrollWindow(0),
      progressVar: false,
      onProgress: apply,
    });
    cleanups.push(() => follow.destroy());
    // The route is set: show it (the markup hides it until now, so it never flashes whole).
    path.closest('[data-scroll-draw-pending]')?.removeAttribute('data-scroll-draw-pending');
    if (reduced()) apply(1);
    else if (trigger === 'view') {
      let frame = 0;
      const step = (p: number) => { follow.seek(p); apply(p); };
      if (played.done) step(1);
      else {
        step(0);
        const io = new IntersectionObserver((entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io.disconnect();
          const t0 = performance.now();
          const tick = (now: number) => {
            const g = Math.min(1, (now - t0) / duration);
            step(g);
            if (g < 1) frame = requestAnimationFrame(tick);
            else played.done = true;
          };
          frame = requestAnimationFrame(tick);
        }, { threshold: 0.25 });
        io.observe(host);
        cleanups.push(() => { io.disconnect(); cancelAnimationFrame(frame); });
      }
    }
    // Reduced motion turned on mid-visit: svg-scroll-draw finishes the marker; the names follow.
    const media = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    const onMotion = () => { if (media?.matches) apply(1); };
    media?.addEventListener('change', onMotion);
    cleanups.push(() => media?.removeEventListener('change', onMotion));

    return {
      place: () => { place(); follow.refresh(); apply(follow.getProgress()); },
      destroy: () => { cleanups.reverse().forEach((c) => c()); },
    };
  }

  const keyOf = (s: ReturnType<typeof fit>) => JSON.stringify([opts, s]);

  function run(force = false) {
    raf = 0;
    const sized = fit();
    const key = keyOf(sized);
    if (!force && key === built) { current?.place(); return; }
    teardown?.();
    built = key;
    const b = build(sized);
    current = b;
    teardown = b ? b.destroy : null;
  }
  function soon() { if (!raf) raf = requestAnimationFrame(() => run()); }

  ro.observe(host);
  run(true);
  document.fonts?.ready.then(() => soon());

  return {
    update(next: RouteOptions) {
      const keys = new Set([...Object.keys(opts), ...Object.keys(next)] as (keyof RouteOptions)[]);
      if ([...keys].every((k) => Object.is(opts[k], next[k]) || JSON.stringify(opts[k]) === JSON.stringify(next[k]))) return;
      opts = next;
      run(true);
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      teardown?.();
      teardown = null;
      current = null;
    },
  };
}
