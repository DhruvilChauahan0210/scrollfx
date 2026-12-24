import { along, clamp, curve, ease, oval, random, TAU, type Effect, type Pt } from '@/lib/pen';

const rand = random(12), rays = along(119, (_, i) => ({ a: (i / 120) * TAU, len: 0.45 + rand() * 0.55, bend: rand() - 0.5 }));

export const eclipse: Effect = {
  id: 'eclipse', title: 'Total eclipse', family: 'Sky', note: 'Lunchtime, with a short night in the middle.',
  seconds: 12, size: [400, 300], still: 0.5,
  draw(p, t) {
    const [X, Y, R] = [200, 112, 46], u = (t - 0.5) * 2, off = 104 * (0.3 * u + 0.7 * u ** 3), mx = X - off, my = Y + off * 0.32, d = Math.hypot(mx - X, my - Y);
    const dark = 1 - ease(d, 2, 70), full = 1 - ease(d, 1, 7), sun = oval(X, Y, R), moon = oval(mx, my, R + 1.5);
    // The sky closes in as rings, thin at first.
    for (let i = 0; i < 26; i++) p.line(oval(X, Y, R + 22 + i * 9.5), { w: 1.15 * dark * (0.45 + 0.55 * clamp(i / 12)) });
    const glow = oval(X, Y, R + 34 * full + 2); if (full > 0) p.erase(glow);
    // The corona shows only when the last of the sun has gone.
    p.lines(rays.map(({ a, len, bend }) => along(8, (k): Pt => { const r = R + 4 + k * full * (22 + 58 * len * (0.55 + 0.45 * Math.abs(Math.cos(a - 0.3)))), q = a + bend * k * 0.22 + Math.sin(t * TAU * 6 + a * 5) * 0.012 * k; return [X + Math.cos(q) * r, Y + Math.sin(q) * r]; })), { pen: 1, w: 1.15 * full });
    p.lines(along(19, (_, i) => { const a = (i / 20) * TAU + t * (TAU / 20) * 2, r = R + 9; return [[X + Math.cos(a) * r, Y + Math.sin(a) * r], [X + Math.cos(a) * (r + 9), Y + Math.sin(a) * (r + 9)]] as Pt[]; }), { pen: 1, w: 1.6 * (1 - ease(1 - d / 104, 0.1, 0.6)) });
    p.line(sun, { solid: true, closed: true, pen: 1, w: 1.8 }); p.hatch(sun, { pen: 1, gap: 4, angle: 0, w: 1.6 });
    // The moon cannot be seen until it is in the way.
    p.inside(oval(X, Y, R + 1.2), () => { p.erase(moon); p.line(moon, { pen: 1, w: 1.6 }); });
    if (full > 0) { p.line(moon, { solid: true, closed: true, w: 1.8 * full }); p.inside(moon, () => { for (let i = 0; i < 9; i++) p.line(oval(mx - 16, my - 14, 20 + i * 6, 20 + i * 6, -0.3, 1.9), { w: 0.8 * full }); }); }
    // The one bright bead as the edge comes back.
    const bead = ease(t, 0.592, 0.606) * (1 - ease(t, 0.63, 0.66)); if (bead > 0) p.lines(along(9, (k): Pt[] => { const a = k * TAU * 0.9, r = bead * (k * 9 % 2 < 1 ? 20 : 11); return [[X + R * 0.95 + Math.cos(a) * 3, Y - R * 0.3 + Math.sin(a) * 3], [X + R * 0.95 + Math.cos(a) * r, Y - R * 0.3 + Math.sin(a) * r]]; }), { pen: 1, w: 2 * bead });
    // Everybody has come out to the hill.
    const hill = (x: number) => 262 - 18 * Math.sin((x / 400) * Math.PI) - 3 * Math.sin(x * 0.03);
    const land = along(80, (k): Pt => [k * 400, hill(k * 400)]); p.line([...land, [400, 400], [0, 400]], { solid: true, w: 0.01 }); p.line(land, { w: 1.7 });
    for (let i = 1; i < 6; i++) p.line(land.map(([x, y]): Pt => [x, y + i * (4 + i)]), { w: 0.6 + dark * 0.5 });
    for (let i = 0; i < 15; i++) {
      const x = 74 + i * 18 + ((i * 41) % 11), y = hill(x), h = 15 + ((i * 29) % 8), point = i % 4 === 1 ? ease(dark, 0.55, 0.9) : 0;
      p.line([[x - 3, y + 1], [x - 2.6, y - h * 0.6], [x + 2.6, y - h * 0.6], [x + 3, y + 1]], { solid: true, w: 1.3 }); p.hatch([[x - 3, y + 1], [x - 2.6, y - h * 0.6], [x + 2.6, y - h * 0.6], [x + 3, y + 1]], { gap: 1.8, angle: 90, w: 0.8 });
      p.line(oval(x + (x < X ? 0.8 : -0.8), y - h * 0.6 - 3.6, 2.9, 3.2), { solid: true, closed: true, w: 1.3 });
      if (point > 0) { const s = x < X ? 1 : -1; p.line([[x, y - h * 0.5], [x + s * (3 + point * 4), y - h * 0.5 - point * 8]], { w: 1.5 }); }
    }
    const [sx, sy] = [340, hill(340)]; p.lines([[[sx, sy - 14], [sx - 6, sy]], [[sx, sy - 14], [sx + 6, sy]], [[sx, sy - 14], [sx + 1, sy + 1]]], { w: 1.2 }); p.line([[sx + 9, sy - 7], [sx - 11, sy - 25], [sx - 8, sy - 28], [sx + 12, sy - 10]], { solid: true, closed: true, w: 1.3 });
    p.line(curve([[30, hill(30)], [32, hill(30) - 20], [30, hill(30) - 36]]), { w: 2 }); p.line(curve([[30, 190], [46, 196], [50, 212], [42, 226], [22, 228], [12, 216], [14, 198]], true), { solid: true, closed: true, w: 1.4 }); p.hatch(curve([[34, 191], [46, 196], [50, 212], [42, 226], [30, 227]], true), { gap: 3, angle: 60, w: 0.8 });
  },
};
