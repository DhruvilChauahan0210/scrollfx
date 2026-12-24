import { along, clamp, curve, ease, lerp, move, oval, random, TAU, type Effect, type Pt } from '@/lib/pen';

const rand = random(31), [GX, GY] = [200, 262];
interface Limb { a: Pt; b: Pt; w: number; bend: number }
interface Leaf { at: Pt; a: number; size: number; born: number; turns: number; falls: number; land: Pt; spin: number }
const limbs: Limb[] = [], leaves: Leaf[] = [];
(function grow(a: Pt, dir: number, len: number, w: number, deep: number) {
  const b: Pt = [a[0] + Math.cos(dir) * len, a[1] + Math.sin(dir) * len]; limbs.push({ a, b, w, bend: (rand() - 0.5) * len * 0.22 });
  if (deep < 4) for (let i = 0; i < Math.round((5 - deep) / 2); i++) { const k = 0.25 + rand() * 0.75, falls = 0.52 + rand() * 0.2; leaves.push({ at: [lerp(a[0], b[0], k) + (rand() - 0.5) * 12, lerp(a[1], b[1], k) + (rand() - 0.5) * 12], a: rand() * TAU, size: 5.8 + rand() * 3, born: 0.03 + rand() * 0.12, turns: falls - 0.03 - rand() * 0.09, falls, land: [0, 0], spin: rand() < 0.5 ? -1 : 1 }); }
  if (deep) for (const s of deep > 4 ? [-1, 0.1, 1] : [-1, 1]) grow(b, dir + s * (0.36 + rand() * 0.26) - (dir + Math.PI / 2) * 0.12, len * (0.7 + rand() * 0.14), w * 0.66, deep - 1);
})([GX, GY], -Math.PI / 2, 56, 11, 5);
for (const l of leaves) l.land = [l.at[0] + 14 + (rand() - 0.4) * 60, GY + 3 + rand() * 16];

export const seasons: Effect = {
  id: 'seasons', title: 'Four seasons', family: 'Nature', note: 'A year in sixteen seconds. It feels like that.',
  seconds: 16, size: [400, 300], still: 0.52,
  draw(p, t) {
    const snow = ease(t, 0.76, 0.92), thaw = t < 0.5 ? 1 - ease(t, 0, 0.09) : snow, breeze = (y: number) => Math.sin(t * TAU * 5 + y * 0.03) * ((GY - y) / 220) ** 2 * 2.4;
    const at = ([x, y]: Pt): Pt => [x + breeze(y), y];
    // The ground, and the snow that comes and goes on it.
    const lie = (x: number) => GY + 1 - 5 * Math.sin((x / 400) * Math.PI) + 5;
    p.line(along(60, (k): Pt => [k * 400, lie(k * 400)]), { w: 1.5 });
    for (let i = 0; i < 34; i++) { const x = 8 + ((i * 67) % 386), h = (6 + (i % 4) * 2.4) * (1 - thaw); p.line(curve([[x, lie(x)], [x + 1, lie(x) - h * 0.6], [x + 3 + breeze(120), lie(x) - h]], false, 4), { w: 0.9 * (1 - thaw) }); }
    // The trunk and branches, thick to thin.
    const tube = ({ a, b, w, bend }: Limb) => { const [q, r] = [at(a), at(b)], l = Math.hypot(r[0] - q[0], r[1] - q[1]), nx = -(r[1] - q[1]) / l, ny = (r[0] - q[0]) / l, m: Pt = [(q[0] + r[0]) / 2 + nx * bend, (q[1] + r[1]) / 2 + ny * bend], c = curve([q, m, r], false, 5); return { c, shape: [...c.map(([x, y], i): Pt => [x + nx * lerp(w, w * 0.7, i / 10) / 2, y + ny * lerp(w, w * 0.7, i / 10) / 2]), ...c.map(([x, y], i): Pt => [x - nx * lerp(w, w * 0.7, i / 10) / 2, y - ny * lerp(w, w * 0.7, i / 10) / 2]).reverse()] }; };
    const thick = limbs.filter((l) => l.w > 2.6).map(tube), thin = limbs.filter((l) => l.w <= 2.6);
    for (const [lo, hi] of [[0, 1.6], [1.6, 2.6]]) p.lines(thin.filter((l) => l.w > lo && l.w <= hi).map((l) => tube(l).c), { w: hi * 0.62 });
    const roots = curve([[GX - 22, GY + 1], [GX - 9, GY - 4], [GX - 5, GY - 20], [GX + 5, GY - 20], [GX + 9, GY - 4], [GX + 24, GY + 1]]);
    p.union([...thick.map((q) => q.shape), roots], { w: 1.4 }); for (const { shape } of thick) p.hatch(shape, { gap: 2.6, angle: 78, w: 0.7 }); p.hatch(roots, { gap: 2.6, angle: 78, w: 0.7 });
    if (thaw > 0) p.lines(limbs.filter((l) => Math.abs(l.b[0] - l.a[0]) > 5).map((l) => tube(l).c.map(([x, y]): Pt => [x, y - l.w * 0.5 - 2 * thaw])), { w: 1.7 * thaw });
    // Blossom, leaf, gold, ground.
    const green: Pt[][] = [], gold: Pt[][] = [], blossom: Pt[][] = [];
    for (const l of leaves) {
      const size = l.size * ease(t, l.born + 0.06, l.born + 0.2) * (1 - ease(t, 0.79, 0.88)), k = clamp((t - l.falls) / 0.13), [x0, y0] = at(l.at), bloom = ease(t, l.born, l.born + 0.05) * (1 - ease(t, l.born + 0.11, l.born + 0.16));
      if (bloom > 0.02) for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + l.a; blossom.push(oval(x0 + Math.cos(a) * 2.1 * bloom, y0 + Math.sin(a) * 2.1 * bloom, 1.7 * bloom)); }
      if (size < 0.3) continue;
      const x = lerp(x0, l.land[0], k) + Math.sin(k * Math.PI * 3) * 11 * l.spin * (1 - k), y = lerp(y0, l.land[1], k ** 1.4), a = l.a + k * 5 * l.spin + Math.sin(t * TAU * 5 + l.at[0]) * 0.12;
      const leaf = move([[-1, 0], [-0.3, -0.52], [0.35, -0.44], [1, 0], [0.35, 0.44], [-0.3, 0.52], [-1, 0], [0.8, 0]], x, y, a, size);
      (t > l.turns ? gold : green).push(leaf);
    }
    // A few at a time, so that the later ones cover the earlier.
    for (let i = 0; i < 12; i++) { const some = (list: Pt[][]) => list.filter((_, j) => j % 12 === i); p.lines(some(green), { solid: true, w: 0.95 }); p.lines(some(gold), { solid: true, pen: 1, w: 1.1 }); } p.lines(blossom, { pen: 1, w: 0.9 });
    // Snow.
    const fall = ease(t, 0.74, 0.8) * (1 - ease(t, 0.94, 0.995)); if (fall > 0) for (let i = 0; i < 70; i++) { const v = 3 + (i % 3), k = (t * v * 2 + i * 0.618) % 1; p.dot(((i * 71) % 400) + Math.sin(k * 7 + i) * 7, k * 272 - 4, (0.8 + (i % 3) * 0.35) * fall); }
    if (thaw > 0) { const drift = [...along(60, (k): Pt => [k * 400, lie(k * 400) - thaw * (6 + 2.4 * Math.sin(k * 17) + 9 * Math.exp(-(((k - 0.5) * 9) ** 2)))]), ...along(60, (k): Pt => [400 - k * 400, lie(400 - k * 400) + 3])]; p.erase(drift); p.line(drift.slice(0, 61), { w: 1.5 * thaw }); }
  },
};
