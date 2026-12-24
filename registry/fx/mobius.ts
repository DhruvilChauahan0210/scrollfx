import { along, lerp, oval, TAU, type Effect, type Pt } from '@/lib/pen';

const [N, R, W] = [108, 96, 37];
type V = [number, number, number];
/** The strip: half a twist on the way round, so u and u + a turn are two sides of one place. */
const strip = (u: number, v: number): V => { const q = R + v * Math.cos(u / 2); return [q * Math.cos(u), q * Math.sin(u), v * Math.sin(u / 2)]; };

export const mobius: Effect = {
  id: 'mobius', title: 'Möbius strip', family: 'Shapes', note: 'Five ants, two sides, and no edge to cross.',
  seconds: 16, size: [400, 300], still: 0.36,
  draw(p, t) {
    const spin = t * TAU, tilt = 0.98 + Math.sin(t * TAU) * 0.12, [cs, ss, ct, st] = [Math.cos(spin), Math.sin(spin), Math.cos(tilt), Math.sin(tilt)];
    const see = ([x, y, z]: V): V => { const x1 = x * cs - y * ss, y1 = x * ss + y * cs, y2 = y1 * ct - z * st, z2 = y1 * st + z * ct, f = 640 / (640 - z2); return [200 + x1 * f * 1.12, 150 + y2 * f * 1.12, z2]; };
    const flat = (u: number, v: number): Pt => { const [x, y] = see(strip(u, v)); return [x, y]; }, deep = (u: number) => see(strip(u, 0))[2];
    const parts: { z: number; draw: () => void }[] = [];
    for (let i = 0; i < N; i++) {
      const u = (i / N) * TAU, u2 = ((i + 1) / N) * TAU, z = deep((u + u2) / 2), w = (z + 100) / 200, [a, b, c, d] = [flat(u, -W), flat(u2, -W), flat(u2, W), flat(u, W)];
      parts.push({ z, draw: () => { p.erase([a, b, c, d]); p.lines([[a, d], [b, c]], { w: lerp(0.45, 0.85, w) }); p.lines([[a, b], [d, c]], { w: lerp(1.1, 2, w) }); } });
    }
    for (let i = 0; i < 5; i++) {
      // Twice round is once round for an ant. In one loop each walks to where the second one ahead of it was.
      const u = ((i + t * 2) / 5) * 2 * TAU, step = (i + t * 2) * 9 * TAU, e = 0.02, [o, q, r] = [flat(u, 0), flat(u + e, 0), flat(u, 1)];
      if ((q[0] - o[0]) * (r[1] - o[1]) - (q[1] - o[1]) * (r[0] - o[0]) < 0) continue;
      const on = (pts: Pt[]) => pts.map(([x, y]) => flat(u + (x * 1.25) / R, y * 1.25));
      parts.push({ z: Math.max(...along(8, (k) => deep(u + lerp(-0.25, 0.25, k)))) + 0.5, draw: () => {
        const legs = [-1, 1].flatMap((s) => [0, 1, 2].map((j): Pt[] => { const reach = Math.sin(step + j * Math.PI + (s > 0 ? Math.PI : 0)) * 3, x = (j - 1) * 3; return on([[x, 0], [x + (j - 1) * 4 + reach * 0.4, s * 6.5], [x + (j - 1) * 7 + reach, s * 12]]); }));
        p.lines([...legs, on([[9, 1], [14, 4], [18, 3.5]]), on([[9, -1], [14, -4], [18, -3.5]])], { pen: 1, w: 1.1 });
        for (const [x, a, b] of [[-9, 6.4, 4.2], [0, 3.6, 2.4], [7.5, 3.4, 3]] as const) { const s = on(oval(x, 0, a, b)); p.line(s, { pen: 1, solid: true, closed: true, w: 1.6 }); p.hatch(s, { pen: 1, gap: 1.5, angle: 90, w: 1.1 }); }
      } });
    }
    parts.sort((a, b) => a.z - b.z).forEach((q) => q.draw());
  },
};
