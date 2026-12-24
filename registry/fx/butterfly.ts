import { along, curve, move, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const butterfly: Effect = {
  id: 'butterfly', title: 'Butterfly', family: 'Nature', note: 'A few quick beats, then a glide.',
  seconds: 6, size: [400, 300], still: 0.62,
  draw(p, t) {
    // Two bursts of beats, wings held open between them.
    const burst = Math.sin(t * TAU) ** 2, phase = t * TAU * 8;
    const open = 0.94 - burst * (0.42 - 0.42 * Math.cos(phase));
    const cx = 200 + Math.sin(t * TAU) * 26, cy = 156 + Math.sin(t * TAU * 2) * 12 + burst * Math.sin(phase) * 5, tilt = -0.22 + Math.cos(t * TAU) * 0.1;
    const put = (pts: Pt[]) => move(pts, cx, cy, tilt, 1.12);
    const upper: Pt[] = [[2, -10], [26, -54], [68, -92], [104, -88], [106, -58], [88, -24], [48, -2], [10, 0]];
    const lower: Pt[] = [[4, 2], [42, 2], [76, 16], [84, 46], [66, 66], [58, 92], [46, 72], [24, 58], [10, 28]];
    for (const s of [-1, 1]) {
      const fold = (pts: Pt[]) => put(pts.map(([x, y]): Pt => [s * x * open, y - (1 - open) * x * 0.16]));
      for (const [shape, root, n] of [[lower, [4, 6], 7], [upper, [4, -6], 8]] as const) {
        const size = (k: number) => shape.map(([x, y]): Pt => [root[0] + (x - root[0]) * k, root[1] + (y - root[1]) * k]);
        const edge = curve([...shape], true), inner = curve(size(0.82), true);
        p.line(fold(edge), { solid: true, closed: true, w: 1.7 });
        p.inside(fold(edge), () => {
          p.hatch(fold(edge), { gap: 2.7, angle: s * 62, w: 0.9 });
          // Pale spots along the dark border.
          for (let i = 1; i < 15; i++) { const [x, y] = curve(size(0.915), true)[Math.floor(((i + 0.5) / 16) * shape.length * 10)]; if (x > 34) p.line(fold(oval(x, y, 3.3)), { solid: true, closed: true, w: 0.8 }); }
        });
        p.line(fold(inner), { solid: true, closed: true, w: 1.3 });
        p.inside(fold(inner), () => {
          p.hatch(fold(inner), { pen: 1, gap: 3.6, angle: -s * 38, w: 0.95 });
          for (let i = 1; i <= n; i++) { const [x, y] = inner[Math.floor((i / (n + 1)) * inner.length)]; p.line(fold(curve([[root[0], root[1]], [x * 0.5, y * 0.55 + 2], [x, y]])), { w: 1.1 }); }
        });
      }
    }
    for (const s of [-1, 1]) {
      const tip: Pt = [s * (20 + Math.sin(t * TAU * 3) * 1.5), -66];
      p.line(put(curve([[s * 2, -24], [s * 9, -46], tip])), { w: 1.1 });
      p.dot(...put([tip])[0], 2.1);
    }
    p.line(put(oval(0, 22, 4.6, 32)), { solid: true, closed: true, w: 1.5 });
    for (const y of along(8, (k) => -2 + k * 50)) p.line(put(curve([[-4, y], [0, y + 2], [4, y]])), { w: 0.9 });
    p.line(put(oval(0, -10, 6.4, 13)), { solid: true, closed: true, w: 1.5 });
    p.hatch(put(oval(0, -10, 6.4, 13)), { gap: 2.4, angle: 20 });
    p.line(put(oval(0, -25, 4.8, 4.6)), { solid: true, closed: true, w: 1.5 });
  },
};
