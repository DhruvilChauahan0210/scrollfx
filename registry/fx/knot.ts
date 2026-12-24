import { lerp, TAU, type Effect, type Pt } from '@/lib/pen';

type V = [number, number, number];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V): V => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const path = (u: number): V => [Math.sin(u) + 2 * Math.sin(2 * u), Math.cos(u) - 2 * Math.cos(2 * u), -1.25 * Math.sin(3 * u)];
const [N, M] = [190, 12];
/** The tube, once: rings of points along a trefoil. */
const tube = Array.from({ length: N + 1 }, (_, i) => {
  const u = (i / N) * TAU, e = 0.01, [a, b, c] = [path(u - e), path(u), path(u + e)];
  const T = unit([c[0] - a[0], c[1] - a[1], c[2] - a[2]]), side = unit(cross(T, [c[0] + a[0] - 2 * b[0], c[1] + a[1] - 2 * b[1], c[2] + a[2] - 2 * b[2]])), up = cross(side, T);
  return Array.from({ length: M + 1 }, (_, j): V => { const v = (j / M) * TAU, [x, y] = [Math.cos(v) * 0.6, Math.sin(v) * 0.6]; return [b[0] + up[0] * x + side[0] * y, b[1] + up[1] * x + side[1] * y, b[2] + up[2] * x + side[2] * y]; });
});

export const knot: Effect = {
  id: 'knot', title: 'Trefoil', family: 'Shapes', note: 'One tube, three crossings, no ends.',
  seconds: 14, size: [400, 300], still: 0.12,
  draw(p, t) {
    const a = t * TAU, b = 0.5 + Math.sin(t * TAU) * 0.35, [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
    const dots = tube.map((ring) => ring.map(([x, y, z]) => { const x1 = x * ca + z * sa, z1 = z * ca - x * sa, y1 = y * cb - z1 * sb, z2 = y * sb + z1 * cb, f = 13 / (13 - z2); return [200 + x1 * 41 * f, 150 + y1 * 41 * f, z2] as const; }));
    const front = (i: number, j: number) => { const [q, r, s] = [dots[i][j], dots[i + 1][j], dots[i][j + 1]]; return (r[0] - q[0]) * (s[1] - q[1]) - (r[1] - q[1]) * (s[0] - q[0]) < 0; };
    const faces: { z: number; i: number; j: number }[] = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) if (front(i, j)) faces.push({ z: dots[i][j][2] + dots[i + 1][j + 1][2], i, j });
    faces.sort((q, r) => q.z - r.z);
    const at = (i: number, j: number): Pt => [dots[i][j][0], dots[i][j][1]];
    // Back to front, sixteen faces at a time.
    for (let n = 0; n < faces.length; n += 16) {
      const some = faces.slice(n, n + 16), rings: [Pt[][], Pt[][]] = [[], []], edges: Pt[][] = [];
      for (const { i, j } of some) {
        rings[Math.floor((i / N) * 9) % 3 === 1 ? 1 : 0].push([at(i, j), at(i, j + 1)]);
        // The edge of the tube, where it turns away.
        if (!front(i, (j + M - 1) % M)) edges.push([at(i, j), at(i + 1, j)]);
        if (!front(i, (j + 1) % M)) edges.push([at(i, j + 1), at(i + 1, j + 1)]);
      }
      p.erase(...some.map(({ i, j }) => [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]));
      for (const pen of [0, 1] as const) p.lines(rings[pen], { w: lerp(0.55, 1.2, (some[0].z / 2 + 3) / 6), pen });
      p.lines(edges, { w: 1.8 });
    }
  },
};
