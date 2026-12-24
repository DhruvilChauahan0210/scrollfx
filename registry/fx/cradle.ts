import { oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const cradle: Effect = {
  id: 'cradle', title: 'Newton’s cradle', family: 'Machines', note: 'The hit goes straight through the middle.',
  seconds: 2.6, size: [400, 300], still: 0.04,
  draw(p, t) {
    const R = 19, top = 58, len = 148, swing = Math.cos(t * TAU) * 0.62;
    const post = (dx: number, dy: number, w: number) => p.line([[86 + dx, 250 + dy], [86 + dx, top + dy], [314 + dx, top + dy], [314 + dx, 250 + dy]], { w });
    post(14, -16, 1); 
    const base: Pt[] = [[62, 252], [92, 230], [348, 230], [334, 252]];
    p.line(base, { solid: true, closed: true });
    p.hatch(base, { gap: 5, angle: 0, w: 0.7 });
    p.line([[62, 252], [334, 252], [334, 266], [62, 266]], { solid: true, closed: true, w: 1.6 });
    p.line([[334, 252], [348, 230], [348, 245], [334, 266]], { solid: true, closed: true });
    p.hatch([[334, 252], [348, 230], [348, 245], [334, 266]], { gap: 2.6, angle: 90, w: 0.8 });
    p.line([[100, 230], [100, 42], [328, 42], [328, 230]], { w: 1.4 });
    for (let i = 0; i < 5; i++) {
      const a = i === 0 ? Math.max(0, swing) : i === 4 ? Math.min(0, swing) : 0;
      const x0 = 200 + (i - 2) * R * 2, x = x0 - Math.sin(a) * len, y = top + Math.cos(a) * len;
      p.line([[x0, top], [x, y - R]], { w: 0.9 });
      p.line([[x0 + 14, 42], [x, y - R]], { w: 0.9 });
    }
    for (let i = 0; i < 5; i++) {
      const a = i === 0 ? Math.max(0, swing) : i === 4 ? Math.min(0, swing) : 0;
      const hot = Math.abs(a) > 0.012 ? 1 : 0;
      const x0 = 200 + (i - 2) * R * 2, x = x0 - Math.sin(a) * len, y = top + Math.cos(a) * len;
      // Where it has just been.
      if (hot) for (let g = 1; g <= 3; g++) { const b = a * (1 - g * 0.16); p.line(oval(x0 - Math.sin(b) * len, top + Math.cos(b) * len, R - 0.5, R - 0.5, 1.2, 2.4), { pen: 1, w: 0.9 - g * 0.2 }); }
      const ball = oval(x, y, R - 0.4);
      p.line(ball, { solid: true, closed: true, pen: hot, w: 1.6 });
      p.inside(ball, () => { for (let k = 0; k < 8; k++) p.line(oval(x - 9 + k * 0.4, y - 9 + k * 0.4, 13 + k * 2.6, 13 + k * 2.6, -0.5 + k * 0.03, 2 - k * 0.03), { pen: hot, w: 0.85 }); });
      p.line(oval(x, y - R, 2.4), { solid: true, closed: true, pen: hot, w: 1 });
    }
    p.line([[86, 252], [86, top], [314, top], [314, 252]], { w: 3 });
  },
};
