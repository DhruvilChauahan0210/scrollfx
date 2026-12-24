import { along, curve, oval, TAU, type Effect, type Pt } from '@/lib/pen';

/** Two koi that never catch each other. */
export const koi: Effect = {
  id: 'koi', title: 'Koi', family: 'Water', note: 'Two fish circle a pond, tails a beat behind.',
  seconds: 9, size: [400, 300], still: 0.12,
  draw(p, t) {
    for (let i = 0; i < 4; i++) {
      const s = (t * 2 + i / 4) % 1;
      p.line(oval(200, 150, 20 + s * 172, 14 + s * 130), { w: 0.8 * (1 - s) * Math.min(1, s * 6) });
    }
    for (const fish of [0, 1] as const) {
      const at = (s: number): [number, number, number] => {
        // s: 0 at the nose, 1 at the tail. The body bends along its path and beats from side to side.
        const a = t * TAU + fish * Math.PI - s * 1.62;
        const beat = Math.sin(t * TAU * 9 - s * 5 + fish * 2) * (1 + s * s * 10);
        const r = 1 + beat / 92;
        const x = 200 + Math.cos(a) * 118 * r, y = 150 + Math.sin(a) * 88 * r;
        return [x, y, Math.atan2(Math.cos(a) * 88, -Math.sin(a) * 118)];
      };
      const wide = (s: number) => 21.5 * Math.min(1, s / 0.17) ** 0.52 * Math.cos(Math.max(0, s - 0.2) * 1.86) ** 1.15 + (s > 0.5 ? 1.8 : 0);
      const side = (s: number, k: number): Pt => {
        const [x, y, a] = at(s), w = wide(s) * k;
        return [x - Math.sin(a) * w, y + Math.cos(a) * w];
      };
      // Tail and fins first, the body over them.
      const [tx, ty, ta] = at(0.93);
      for (let i = 0; i <= 8; i++) {
        const v = (i / 8 - 0.5) * 2, flick = Math.sin(t * TAU * 9 - 6 + fish * 2) * 0.34;
        const reach = 27 + 17 * Math.abs(v);
        p.line(curve([[tx, ty], [tx - Math.cos(ta + v * 0.3 + flick * 0.4) * reach * 0.5, ty - Math.sin(ta + v * 0.3 + flick * 0.4) * reach * 0.5], [tx - Math.cos(ta + v * 0.66 + flick) * reach, ty - Math.sin(ta + v * 0.66 + flick) * reach]]), { w: 0.9, pen: fish });
      }
      for (const [s, reach] of [[0.27, 30], [0.62, 16]] as const) for (const k of [-1, 1]) {
        const [x, y] = side(s, k * 0.85), a = at(s)[2], open = 0.75 + Math.sin(t * TAU * 6 + s * 9) * 0.14;
        const tip = (o: number, r: number): Pt => [x - Math.cos(a - k * o) * r, y - Math.sin(a - k * o) * r];
        const fin = curve([[x, y], tip(open + 0.42, reach * 0.8), tip(open + 0.1, reach), tip(open - 0.42, reach * 0.72)], true);
        p.line(fin, { solid: true, closed: true, w: 1 });
        for (const o of [-0.22, 0, 0.22]) p.line([[x, y], tip(open + o, reach * 0.86)], { w: 0.7 });
      }
      const body = [...along(60, (k) => side(k * k, 1)), ...along(60, (k) => side((1 - k) ** 2, -1))];
      p.line(body, { solid: true, closed: true, w: 1.5 });
      p.inside(body, () => {
        // Scales: rows of small arcs, and the markings hatched in.
        for (let s = 0.3; s < 0.9; s += 0.052) for (let k = -1; k <= 1; k += 0.4) {
          const off = Math.round((s - 0.3) / 0.052) % 2 ? 0.2 : 0;
          p.line(curve([side(s, k + off - 0.2), side(s + 0.034, k + off), side(s, k + off + 0.2)]), { w: 0.75 });
        }
        const patch = (s0: number, s1: number, k0: number, k1: number) => curve([side(s0, k0), side((s0 + s1) / 2, k0 - 0.35), side(s1, k0 + 0.1), side(s1 + 0.04, (k0 + k1) / 2), side(s1, k1), side((s0 + s1) / 2, k1 + 0.3), side(s0, k1), side(s0 - 0.04, (k0 + k1) / 2)], true);
        for (const spot of fish ? [patch(0.08, 0.2, -0.7, 0.7), patch(0.36, 0.56, -1.1, 0.35), patch(0.7, 0.82, -0.3, 1.1)] : [patch(0.3, 0.44, -0.2, 1.2), patch(0.6, 0.74, -1.2, 0.2)]) p.hatch(spot, { pen: fish, gap: 2.5, angle: 40 + t * 360, w: 1.1 });
      });
      p.line(curve([side(0.2, -1), side(0.235, 0), side(0.2, 1)]), { w: 1 });
      for (const k of [-1, 1]) {
        const [x, y] = side(0.085, k * 0.62);
        p.dot(x, y, 1.7);
        const [nx, ny, na] = at(0.005);
        p.line(curve([[nx, ny], [nx + Math.cos(na + k * 0.5) * 7, ny + Math.sin(na + k * 0.5) * 7], [nx + Math.cos(na + k * 1.05) * 12, ny + Math.sin(na + k * 1.05) * 12]]), { w: 0.8 });
      }
      p.line(along(24, (k) => side(0.24 + k * 0.62, 0)), { w: 0.8 });
    }
  },
};
