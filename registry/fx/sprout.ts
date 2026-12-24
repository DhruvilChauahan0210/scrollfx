import { curve, ease, move, oval, TAU, type Effect, type Pt } from '@/lib/pen';

/** Grows, flowers, and is rolled back into the pot. */
export const sprout: Effect = {
  id: 'sprout', title: 'Flower', family: 'Nature', note: 'From nothing to a flower, then back into the soil.',
  seconds: 9, size: [400, 300], still: 0.7,
  draw(p, t) {
    const g = t < 0.8 ? ease(t, 0.02, 0.42) : 1 - ease(t, 0.86, 0.99);
    const bloom = t < 0.8 ? ease(t, 0.36, 0.56) : 1 - ease(t, 0.8, 0.9);
    const sway = Math.sin(t * TAU * 3) * 5;
    const stem = curve([[200, 226], [193, 190], [203, 150], [204 + sway * 0.4, 118], [200 + sway, 84]]);
    const at = (k: number) => stem[Math.round(k * (stem.length - 1))];
    p.line(stem, { w: 2.2, to: g });
    const leaf = (k: number, dir: 1 | -1, size: number, turn: number) => {
      const open = ease(g, k, k + 0.34) * size;
      if (open <= 0.02) return;
      const [x, y] = at(k), a = turn + Math.sin(t * TAU * 3 + k * 8) * 0.05;
      const top = curve([[0, 0], [20, -13], [44, -13], [66, 0]]), low = curve([[66, 0], [42, 10], [18, 8], [0, 0]]);
      const put = (pts: Pt[]) => move(pts.map(([u, v]): Pt => [u * dir, v]), x, y, a * dir, open);
      p.line(put([...top, ...low]), { solid: true, closed: true });
      p.line(put(curve([[0, 0], [30, -2], [60, 0]])), { w: 1 });
      for (let i = 1; i < 8; i++) { const u = i * 8; p.line(put([[u - 5, -1], [u + 3, -11 + Math.abs(i - 4) * 1.5]]), { w: 0.7 }); p.line(put([[u - 5, -1], [u + 2, 7 - Math.abs(i - 4)]]), { w: 0.7 }); }
    };
    leaf(0.2, 1, 1, -0.52); leaf(0.34, -1, 0.92, -0.42); leaf(0.54, 1, 0.66, -0.62); leaf(0.66, -1, 0.5, -0.7);
    const [hx, hy] = at(g);
    if (bloom > 0.01) {
      for (const [n, size, off] of [[9, 1, 0], [9, 0.74, TAU / 18]] as const) for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + off + Math.sin(t * TAU * 3) * 0.05 - (1 - bloom) * 0.9;
        const len = 44 * size * bloom, w = 12 * size * (0.35 + 0.65 * bloom);
        const petal = move(curve([[6, 0], [len * 0.5, -w * 0.82], [len * 0.9, -w * 0.6], [len, 0], [len * 0.9, w * 0.6], [len * 0.5, w * 0.82]], true), hx, hy, a);
        p.line(petal, { solid: true, closed: true, pen: 1, w: 1.4 });
        for (const v of [-0.42, 0, 0.42]) p.line(move(curve([[8, v * w * 0.4], [len * 0.45, v * w], [len * (0.8 - Math.abs(v) * 0.25), v * w * 0.8]]), hx, hy, a), { pen: 1, w: 0.8 });
      }
      const eye = oval(hx, hy, 9.5 * bloom);
      p.line(eye, { solid: true, closed: true });
      for (let i = 1; i < 34; i++) { const a = i * 2.39996, r = Math.sqrt(i / 34) * 8 * bloom; p.dot(hx + Math.cos(a) * r, hy + Math.sin(a) * r, 0.8 * bloom); }
    } else if (g > 0.05 && g < 1) p.line(move(curve([[-3, 3], [-5, -5], [0, -12], [5, -5], [3, 3]], true), hx, hy, 0, Math.min(1, g * 2)), { solid: true, closed: true });
    // The pot.
    const pot: Pt[] = [[160, 236], [171, 284], [229, 284], [240, 236]];
    p.line([[112, 284], [288, 284]], { w: 1 });
    p.line(pot, { solid: true, closed: true, w: 1.6 });
    p.hatch([[206, 236], [204, 284], [229, 284], [240, 236]], { gap: 3.6, angle: 98, w: 0.8 });
    const lip: Pt[] = [[153, 222], [247, 222], [244, 238], [156, 238]];
    p.line(lip, { solid: true, closed: true, w: 1.6 });
    p.hatch([[207, 222], [247, 222], [244, 238], [207, 238]], { gap: 3.6, angle: 82, w: 0.8 });
  },
};
