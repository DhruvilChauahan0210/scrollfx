import { lerp, TAU, type Effect, type Pt } from '@/lib/pen';

export const torus: Effect = {
  id: 'torus', title: 'Torus', family: 'Shapes', note: 'Rolls through itself and never gets anywhere.',
  seconds: 12, size: [400, 300], still: 0.1,
  draw(p, t) {
    const [N, M, R, r] = [48, 20, 92, 45], tilt = 0.98 + Math.sin(t * TAU) * 0.3, lean = Math.sin(t * TAU + 1) * 0.35;
    const [ct, st, cl, sl] = [Math.cos(tilt), Math.sin(tilt), Math.cos(lean), Math.sin(lean)];
    const dots = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: M + 1 }, (_, j) => {
      const u = (i / N) * TAU + t * (TAU / N) * 8, v = (j / M) * TAU + t * (TAU / M) * 8, q = R + r * Math.cos(v);
      const [x, y, z] = [q * Math.cos(u), q * Math.sin(u), r * Math.sin(v)], y2 = y * ct - z * st, z2 = y * st + z * ct, far = 620 / (620 - z2);
      return [200 + (x * cl - y2 * sl) * far, 150 + (x * sl + y2 * cl) * far, z2] as const;
    }));
    const faces = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
      const [a, b, c, d] = [dots[i][j], dots[i + 1][j], dots[i + 1][j + 1], dots[i][j + 1]];
      if ((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0) faces.push({ z: a[2] + b[2] + c[2] + d[2], pts: [a, b, c, d].map(([x, y]): Pt => [x, y]), red: ((i - Math.round((j / M) * 0) + N) % 8) < 1 || (i + N) % 8 === 1 });
    }
    faces.sort((a, b) => a.z - b.z);
    // Back to front, a dozen faces at a time.
    for (let i = 0; i < faces.length; i += 12) {
      const some = faces.slice(i, i + 12), w = lerp(0.5, 1.25, (some[0].z / 4 + 140) / 280);
      p.erase(...some.map((f) => f.pts));
      for (const { pts, red } of some) if (red) p.hatch(pts, { pen: 1, gap: 2.6, angle: 50, w: 1.1 });
      p.lines(some.map((f) => f.pts), { closed: true, w });
    }
  },
};
