import { along, curve, ease, lerp, oval, random, TAU, type Effect, type Pt } from '@/lib/pen';

const spokes = (() => { const r = random(3); return along(118, (k) => ({ a: k * TAU, from: 0.34 + r() * 0.16, to: 0.8 + r() * 0.19, w: 0.7 + r() * 0.7 })); })();

export const eye: Effect = {
  id: 'eye', title: 'Eye', family: 'Things', note: 'It has noticed the pointer.',
  seconds: 8, size: [400, 300], still: 0.02,
  draw: (p, t) => p.at(0, 30, () => {
    const look = ease(t, 0.12, 0.16) - 2 * ease(t, 0.38, 0.43) + ease(t, 0.7, 0.75), up = ease(t, 0.38, 0.43) - ease(t, 0.7, 0.75);
    const lid = [0.27, 0.56, 0.6, 0.86].reduce((v, at) => Math.max(v, 1 - (Math.abs(t - at) / 0.022) ** 1.6), 0);
    const [L, R] = [62, 338];
    const upper = (k: number, o: number): Pt => [lerp(L, R, k), lerp(164, 156, k) - Math.sin(Math.PI * k ** 0.92) ** 0.8 * 66 * o];
    const lower = (k: number): Pt => [lerp(L, R, k), lerp(164, 156, k) + Math.sin(Math.PI * k ** 1.1) ** 0.9 * 44];
    const o = lerp(1, -0.8, lid), top = along(60, (k): Pt => [upper(k, o)[0], Math.min(upper(k, o)[1], lower(k)[1])]), rim = along(60, lower);
    const white = [...top, ...[...rim].reverse()];
    const [x, y, r] = [200 + look * 42, 142 - up * 9, 57], wide = 0.36 + 0.07 * Math.sin(t * TAU * 2) + 0.1 * lid;
    if (lid < 0.97) p.inside(white, () => {
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) p.line(curve([[200 + s * (134 - i * 3), 150 + i * 3], [200 + s * (112 - i * 4), 146 + i * 6], [200 + s * (92 - i * 2), 150 + i * 5]]), { w: 0.5 });
      p.line(oval(x, y, r), { solid: true, closed: true, w: 2 });
      for (const s of spokes) { const q = Math.max(s.from, wide + 0.05); p.line(along(5, (k): Pt => { const d = lerp(q, s.to, k) * r, b = s.a + Math.sin(k * 5 + s.a * 7) * 0.016; return [x + Math.cos(b) * d, y + Math.sin(b) * d]; }), { pen: 1, w: s.w }); }
      p.line(oval(x, y, r * 0.95), { w: 0.9 });
      p.tone(oval(x, y, r * wide), 'dark'); p.line(oval(x, y, r * wide), { w: 1 });
      p.tone(oval(x - 15, y - 21, 9, 12, 0, TAU, 0.5), 'light'); p.line(oval(x - 15, y - 21, 9, 12, 0, TAU, 0.5), { w: 0.9 });
      p.tone(oval(x + 16, y + 17, 4), 'light');
      // The lid's shadow.
      for (let i = 1; i < 6; i++) p.line(top.map(([a, b]): Pt => [a, b + i * 3.4]), { w: 0.9 - i * 0.12 });
    });
    p.line(rim, { w: 1.4 });
    p.line(top, { w: 3 });
    for (let i = 0; i < 25; i++) {
      const k = 0.06 + (i / 24) * 0.9, [ax, ay] = top[Math.round(k * 60)], a = lerp(-2.5, -0.62, k), len = 20 + Math.sin(k * Math.PI) * 9 + (i % 2) * 5, d = lerp(1, -0.55, lid);
      p.line(curve([[ax, ay], [ax + Math.cos(a) * len * 0.55, ay + Math.sin(a) * len * 0.35 * d], [ax + Math.cos(a) * len, ay + Math.sin(a) * len * d]]), { w: 1.6 });
    }
    for (let i = 0; i < 17; i++) { const k = 0.14 + (i / 16) * 0.76, [ax, ay] = lower(k), a = lerp(2.3, 0.8, k); p.line([[ax, ay + 1], [ax + Math.cos(a) * 9, ay + Math.sin(a) * 9]], { w: 1 }); }
    for (let i = 0; i < 4; i++) p.line(along(40, (k): Pt => { const [a, b] = upper(0.05 + k * 0.92, lerp(1, 0.55, lid)); return [a, b - 17 - i * 4.5 - (1 - lid) * 2]; }), { w: 1.4 - i * 0.3, from: i * 0.07, to: 1 - i * 0.05 });
    for (let i = 0; i < 44; i++) { const k = i / 43, bx = lerp(58, 344, k), by = 52 - Math.sin(Math.PI * k ** 0.8) * 26 - up * 4 + lid * 4 + k * 10; for (const d of [0, 6]) p.line([[bx, by + d + 5], [bx + 13, by + d - 6 + k * 13]], { w: 1.4 - k * 0.6 }); }
  }),
};
