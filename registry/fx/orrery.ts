import { along, oval, TAU, type Effect, type Pt } from '@/lib/pen';

const planets = [[52, 6, 6, 0.3], [82, 9, 4, 2.2], [116, 8, 3, 4.1], [156, 15, 1, 5.2]] as const;

export const orrery: Effect = {
  id: 'orrery', title: 'Orrery', family: 'Sky', note: 'Six years, four, three and one, all on brass arms.',
  seconds: 16, size: [400, 300], still: 0.06,
  draw(p, t) {
    const [X, Y, F] = [200, 106, 0.36], turn = (n: number, a: number) => a + t * TAU * n;
    // Stand.
    const foot = (y: number, r: number, h: number) => { p.line([...oval(X, y, r, r * 0.2, Math.PI, TAU), ...oval(X, y + h, r, r * 0.2, 0, Math.PI)], { solid: true, closed: true, w: 1.6 }); p.line(oval(X, y, r, r * 0.2), { w: 1.2 }); };
    foot(268, 56, 8); foot(258, 40, 7);
    const post: Pt[] = along(40, (k): Pt => [4 + 3.4 * Math.sin(k * TAU * 1.5) ** 2 + (k > 0.8 ? (k - 0.8) * 40 : 0), Y + 20 + k * 134]);
    p.line([...post.map(([w, y]): Pt => [X + w, y]), ...post.map(([w, y]): Pt => [X - w, y]).reverse()], { solid: true, closed: true, w: 1.6 });
    for (const k of [0.17, 0.5, 0.82]) p.line(oval(X, Y + 20 + k * 134, 9, 2.6), { solid: true, closed: true, w: 1.3 });
    // The dial, marked off in degrees.
    const dial = 178; p.line(oval(X, Y + 16, dial, dial * F), { w: 1.4 }); p.line(oval(X, Y + 16, dial - 9, (dial - 9) * F), { w: 0.9 });
    p.lines(along(119, (_, i): Pt[] => { const a = (i / 120) * TAU, d = i % 10 ? 4 : 9; return [[X + Math.cos(a) * dial, Y + 16 + Math.sin(a) * dial * F], [X + Math.cos(a) * (dial - d), Y + 16 + Math.sin(a) * (dial - d) * F]]; }), { w: 0.8 });
    for (const [r] of planets) p.lines(along(59, (_, i) => oval(X, Y, r, r * F, (i / 60) * TAU, ((i + 0.45) / 60) * TAU)), { w: 0.6 });
    const ball = (x: number, y: number, r: number, pen: 0 | 1, n: number) => {
      const c = oval(x, y, r); p.line(c, { solid: true, closed: true, pen, w: 1.6 });
      p.inside(c, () => { for (let i = 0; i < n; i++) p.line(oval(x - r * 0.42, y - r * 0.5, r * (1 + i * 0.17), r * (1 + i * 0.17), -0.5, 2.2), { pen, w: 0.9 }); });
    };
    const arm = (r: number, i: number, a: number) => { const x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r * F, d = 10 + i * 3; p.line([[X, Y + d], [x, y + d]], { w: 2 }); p.line([[x, y + d], [x, y]], { w: 1.5 }); p.dot(x, y + d, 2); return [x, y] as const; };
    const sun = () => { ball(X, Y - 6, 25, 1, 7); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + t * (TAU / 24) * 4, r = 30 + (i % 2) * 3; p.line([[X + Math.cos(a) * r, Y - 6 + Math.sin(a) * r], [X + Math.cos(a) * (r + 7), Y - 6 + Math.sin(a) * (r + 7)]], { pen: 1, w: 1.3 }); } };
    const all = planets.map(([r, size, n, a], i) => ({ r, size, i, a: turn(n, a) })).sort((a, b) => Math.sin(a.a) - Math.sin(b.a));
    let lit = false;
    for (const { r, size, i, a } of all) {
      if (!lit && Math.sin(a) > 0) { sun(); lit = true; }
      const [x, y] = arm(r, i, a);
      if (i === 3) p.line(oval(x, y, 26, 7, Math.PI, TAU, -0.3), { w: 1.4 });
      const m = turn(12, 1), mx = x + Math.cos(m) * 17, my = y + Math.sin(m) * 6;
      if (i === 2 && Math.sin(m) < 0) ball(mx, my, 2.8, 0, 0);
      ball(x, y, size, 0, 5);
      if (i === 2 && Math.sin(m) >= 0) ball(mx, my, 2.8, 0, 0);
      if (i === 3) for (const k of [1, 0.86]) p.line(oval(x, y, 26 * k, 7 * k, 0, Math.PI, -0.3), { w: 1.4 });
    }
    if (!lit) sun();
  },
};
