import { move, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const gears: Effect = {
  id: 'gears', title: 'Gear train', family: 'Machines', note: '24, 12 and 16 teeth, meshing as they should.',
  seconds: 20, size: [400, 300], still: 0,
  draw(p, t) {
    const unit = 3.55; // pitch radius per tooth
    const wheel = (x: number, y: number, n: number, a: number, pen: 0 | 1, arms: number) => {
      const r = n * unit, step = TAU / n;
      const rim = Array.from({ length: n }, (_, i) => {
        const b = a + i * step;
        return ([[-0.3, r - 7.6], [-0.25, r - 6], [-0.13, r + 5], [0.13, r + 5], [0.25, r - 6], [0.3, r - 7.6]] as const).map(([k, q]): Pt => [x + Math.cos(b + k * step) * q, y + Math.sin(b + k * step) * q]);
      }).flat();
      p.line(rim, { solid: true, closed: true, pen, w: 1.5 });
      p.line(oval(x, y, r - 13), { pen, w: 1 });
      const hub = n * 0.55 + 5;
      for (let i = 0; i < arms; i++) {
        const b0 = a + (i / arms) * TAU, w = 0.2, r1 = r - 17, r0 = hub + 6;
        const hole = [...oval(x, y, r1, r1, b0 + w, b0 + TAU / arms - w), ...oval(x, y, r0, r0, b0 + w * 2.1, b0 + TAU / arms - w * 2.1).reverse()];
        if (r1 - r0 > 6) { p.line(hole, { closed: true, pen, w: 1.2 }); p.hatch(hole, { pen, gap: 3.6, angle: 45, w: 0.65 }); }
      }
      p.line(oval(x, y, hub), { pen, w: 1.2 });
      p.line(oval(x, y, hub * 0.55), { pen, w: 1.4 });
      const key = move([[hub * 0.5, -2.2], [hub * 0.5 + 3.4, -2.2], [hub * 0.5 + 3.4, 2.2], [hub * 0.5, 2.2]], x, y, a);
      p.line(key, { solid: true, closed: true, pen, w: 1.2 });
    };
    const turn = t * TAU * 2;
    const [n1, n2, n3] = [24, 12, 16];
    const [x1, y1, f12, f23] = [126, 166, -0.62, 0.74];
    const [x2, y2] = [x1 + Math.cos(f12) * (n1 + n2) * unit, y1 + Math.sin(f12) * (n1 + n2) * unit];
    const [x3, y3] = [x2 + Math.cos(f23) * (n2 + n3) * unit, y2 + Math.sin(f23) * (n2 + n3) * unit];
    const next = (a: number, n: number, m: number, f: number) => f + Math.PI + Math.PI / m - (n / m) * (a - f);
    const a2 = next(turn, n1, n2, f12), a3 = next(a2, n2, n3, f23);
    // Centre lines, as on a drawing sheet.
    for (const [x, y, n] of [[x1, y1, n1], [x2, y2, n2], [x3, y3, n3]] as const) {
      const r = n * unit + 15;
      for (const [dx, dy] of [[1, 0], [0, 1]]) for (let s = -r; s < r; s += 13) { p.line([[x + dx * s, y + dy * s], [x + dx * (s + 7), y + dy * (s + 7)]], { w: 0.6 }); p.dot(x + dx * (s + 10), y + dy * (s + 10), 0.45); }
    }
    wheel(x1, y1, n1, turn, 0, 6); wheel(x3, y3, n3, a3, 0, 5); wheel(x2, y2, n2, a2, 1, 3);
  },
};
