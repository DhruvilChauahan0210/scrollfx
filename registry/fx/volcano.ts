import { along, clamp, curve, lerp, oval, random, TAU, type Effect, type Pt } from '@/lib/pen';

const rand = random(8), rocks = along(33, (_, i) => ({ vx: (rand() - 0.5) * 210, vy: 150 + rand() * 120, born: rand(), r: 1.6 + rand() * 2.4, big: i % 4 === 0 }));

export const volcano: Effect = {
  id: 'volcano', title: 'Volcano', family: 'Places', note: 'Sea views on all sides. Priced to go.',
  seconds: 10, size: [400, 300], still: 0.3,
  draw(p, t) {
    const [X, TOP, SEA] = [200, 142, 252], half = (y: number) => lerp(20, 146, clamp((y - TOP) / (SEA - TOP)) ** 1.55);
    // The plume rolls up, leans on the wind and thins out.
    const puffs = along(25, (_, i) => ({ k: (t * 3 + i / 26) % 1, i })).sort((a, b) => b.k - a.k);
    for (const { k, i } of puffs) {
      const x = X + Math.sin(i * 2.4) * (5 + k * 34) + k * k * 58, y = TOP - 4 - k * 178, r = (9 + k * 33) * Math.min(1, k * 12), roll = t * TAU * 2 * (i % 2 ? 1 : -1) + i;
      const puff = curve(along(8, (v, j): Pt => { const b = v * TAU + roll, q = r * (1 + ((j * 7 + i * 3) % 4) * 0.075); return [x + Math.cos(b) * q, y + Math.sin(b) * q * 0.86]; }).slice(0, 8), true, 5);
      p.line(puff, { solid: true, closed: true, w: 1.5 * (1 - k ** 3) }); p.inside(puff, () => p.lines([0, 1, 2, 3].map((j) => oval(x - r * 0.3, y - r * 0.35, r * (0.72 + j * 0.17), r * (0.66 + j * 0.16), -0.3, 1.8)), { w: 0.75 * (1 - k ** 2) }));
    }
    // Fire: a fountain, and rocks that really do fall.
    const spit = 0.75 + 0.25 * Math.sin(t * TAU * 5) + 0.12 * Math.sin(t * TAU * 13);
    p.lines(along(16, (v) => { const vx = (v - 0.5) * 76, vy = (78 - Math.abs(v - 0.5) * 64) * spit; return along(12, (k): Pt => { const s = k * 1.25; return [X + (v - 0.5) * 22 + vx * s * 0.62, TOP + 5 - vy * s + 58 * s * s]; }); }), { pen: 1, w: 1.3 });
    for (const { vx, vy, born, r, big } of rocks) {
      const s = ((t * 4 + born) % 1) * 2.5, at = (q: number): Pt => [X + vx * q * 0.62, TOP - vy * q + 108 * q * q], [x, y] = at(s), end = clamp((2.5 - s) * 3);
      if (y > TOP + 4 && Math.abs(x - X) < half(y) - 4) continue;
      if (y > SEA - 2) continue;
      if (big) p.line([at(Math.max(0, s - 0.16)), [x, y]], { pen: 1, w: 0.9 * end }); p.line(oval(x, y, r * Math.min(1, s * 5)), { solid: true, closed: true, pen: 1, w: 1.3 * end });
    }
    // The mountain.
    const flank = (s: number, y: number) => X + s * half(y) + Math.sin(y * 0.33 + s) * 1.5, ys = along(28, (k) => lerp(TOP, SEA, k));
    const cone: Pt[] = [...ys.map((y): Pt => [flank(-1, y), y]).reverse(), ...curve([[X - 20, TOP], [X - 11, TOP + 5], [X - 3, TOP + 2], [X + 8, TOP + 6], [X + 20, TOP]]), ...ys.map((y): Pt => [flank(1, y), y])];
    p.line(cone, { solid: true, w: 1.8 });
    p.inside(cone, () => {
      for (let i = 0; i < 30; i++) { const v = -0.96 + (i / 29) * 1.92, k0 = 0.02 + ((i * 13) % 7) * 0.03, k1 = v > 0.1 ? 1 : 0.4 + ((i * 17) % 6) * 0.11; p.line(along(20, (k): Pt => { const y = lerp(TOP, SEA, lerp(k0, k1, k)); return [X + v * half(y) + Math.sin(y * 0.14 + i * 2) * 2.6, y]; }), { w: v > 0.1 ? 0.9 : 0.7 }); }
      // Lava, always on its way down.
      for (const [v, w, end, sway] of [[-0.6, 4.4, 0.62, 3], [-0.12, 4, 0.4, 2.5], [0.46, 5, 1.04, -4]] as const) {
        const mid = (k: number): Pt => { const y = lerp(TOP + 2, SEA, k * end); return [X + v * half(y) + Math.sin(k * 7 + v * 9) * sway, y]; }, wide = (k: number) => w * (0.55 + 0.45 * Math.sin(k * 11 + 1) ** 2) * (1 + 0.3 * Math.exp(-(((k - 0.93) / 0.07) ** 2))) * Math.sqrt(clamp((1 - k) / 0.05));
        const stream: Pt[] = [...along(40, (k): Pt => { const [x, y] = mid(k); return [x - wide(k), y]; }), ...along(40, (k): Pt => { const [x, y] = mid(1 - k); return [x + wide(1 - k), y]; })];
        p.line(stream, { solid: true, closed: true, pen: 1, w: 1.5 });
        p.inside(stream, () => p.lines([-0.55, 0, 0.55].flatMap((lane, n) => along(7, (_, i) => { const k = (t * 2 + i / 8 + n * 0.21) % 1; return along(6, (q): Pt => { const at = Math.min(1, k + q * 0.075), [x, y] = mid(at); return [x + lane * wide(at), y]; }); })), { pen: 1, w: 1.2 }));
      }
    });
    // Steam where it meets the sea, two palms, and the sea.
    for (const [x, h, s] of [[78, 26, -1], [90, 19, 1], [322, 22, 1]] as const) { const tip: Pt = [x + s * 6, SEA - h - 4], blow = Math.sin(t * TAU * 3 + x) * 1.5; p.line(curve([[x, SEA], [x + s * 1, SEA - h * 0.6], tip]), { w: 2 }); for (const a of [-2.9, -2.2, -1.2, -0.4, 0.3, 2.9]) p.line(curve([tip, [tip[0] + Math.cos(a) * 7, tip[1] + Math.sin(a) * 6 - 2], [tip[0] + Math.cos(a) * 14 + blow, tip[1] + Math.sin(a) * 9 + 4]], false, 5), { w: 1.4 }); }
    p.erase([[0, SEA], [400, SEA], [400, 300], [0, 300]]);
    for (let i = 0; i < 9; i++) { const y = SEA + i * 5.4, a = 0.7 + i * 0.3; p.line(along(100, (k): Pt => [k * 400, y + Math.sin(k * TAU * (9 - i * 0.6) + i * 1.7 + (i % 2 ? 1 : -1) * t * TAU * 2) * a]), { w: i ? 0.8 + i * 0.05 : 1.5 }); }
    for (let i = 0; i < 7; i++) { const k = (t * 3 + i / 7) % 1; p.line(oval(X + 66 + Math.sin(i * 2 + k * 3) * 6 + k * 8, SEA - 3 - k * 30, (3 + k * 7) * Math.min(1, k * 8)), { closed: true, w: 1.1 * (1 - k) }); }
  },
};
