import { along, lerp, move, oval, TAU, type Effect, type Pt } from '@/lib/pen';

type V4 = [number, number, number, number];
const corners = Array.from({ length: 16 }, (_, i): V4 => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
/** Corners that differ in one direction only are joined. */
const edges = corners.flatMap((_, i) => [1, 2, 4, 8].filter((d) => !(i & d)).map((d) => [i, i | d, d] as const));

export const tesseract: Effect = {
  id: 'tesseract', title: 'Tesseract', family: 'Shapes', note: 'The small cube and the big one are the same size.',
  seconds: 12, size: [400, 300], still: 0.09,
  draw(p, t) {
    // Half a turn through the fourth direction, and half a turn of the shadow it throws, bring every edge back to its own kind.
    const a = t * Math.PI, b = 0.35 + t * Math.PI, tilt = 0.4, [ca, sa, cb, sb, ct, st] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(tilt), Math.sin(tilt)];
    const dots = corners.map(([x, y, z, w]) => {
      const near = 1.62 / (2.75 - (w * ca - x * sa)), [X, Y, Z] = [(x * ca + w * sa) * near, y * near, z * near];
      const x1 = X * cb + Z * sb, z1 = Z * cb - X * sb, y2 = Y * ct - z1 * st, z2 = z1 * ct + Y * st, f = 7 / (7 - z2);
      return [200 + x1 * 80 * f, 150 + y2 * 80 * f, z2] as const;
    });
    const parts: { z: number; draw: () => void }[] = dots.map(([x, y, z]) => ({ z: z + 0.09, draw: () => { const r = lerp(3.4, 6.2, (z + 1.6) / 3.2); p.line(oval(x, y, r), { solid: true, closed: true, w: 1.4 }); p.line(oval(x, y, r * 0.55, r * 0.55, 0.2, 1.9), { w: 0.8 }); } }));
    // Every edge is a bar in five pieces, so that bars pass in front of one another in the right place.
    for (const [i, j, d] of edges) for (let k = 0; k < 5; k++) {
      const at = (v: number) => along(2, (_, n) => lerp(dots[i][n as 0 | 1 | 2], dots[j][n as 0 | 1 | 2], v)), [q, r] = [at(k / 5), at((k + 1) / 5)], z = (q[2] + r[2]) / 2;
      const len = Math.hypot(r[0] - q[0], r[1] - q[1]), turn = Math.atan2(r[1] - q[1], r[0] - q[0]), h = lerp(1.5, 3.1, (z + 1.6) / 3.2);
      const side = (y: number): Pt[] => move([[0, y], [len, y]], q[0], q[1], turn);
      parts.push({ z, draw: () => { p.erase([...side(-h), ...side(h).reverse()]); p.lines(d === 8 ? [side(-h), side(0), side(h)] : [side(-h), side(h)], { pen: d === 8 ? 1 : 0, w: lerp(0.7, 1.5, (z + 1.6) / 3.2) }); } });
    }
    parts.sort((q, r) => q.z - r.z).forEach((q) => q.draw());
  },
};
