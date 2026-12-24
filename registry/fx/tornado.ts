import { along, curve, lerp, move, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const tornado: Effect = {
  id: 'tornado', title: 'Tornado', family: 'Sky', note: 'It has already taken one house and a fence.',
  seconds: 7, size: [400, 300], still: 0.3,
  draw(p, t) {
    // k: 0 on the ground, 1 at the cloud.
    const mid = (k: number) => 200 + Math.sin(t * TAU - k * 3.2) * 20 * (1 - k * 0.5) + Math.sin(t * TAU * 2 + k * 5) * 7 + (k - 0.4) * 34;
    const wide = (k: number) => 9 + 116 * k ** 1.75 + Math.sin(k * 26 + t * TAU * 3) * 2.5, high = (k: number) => 268 - k * 226;
    const thing = (k: number, a0: number, n: number, far: boolean, draw: (x: number, y: number, a: number) => void) => { const a = a0 + t * TAU * n; if (Math.sin(a) < 0 === far) draw(mid(k) + Math.cos(a) * (wide(k) + 26), high(k) + Math.sin(a) * (wide(k) * 0.2 + 7), a); };
    const house = (x: number, y: number, a: number) => { const put = (pts: Pt[]) => move(pts, x, y, a * 1), s = 0.95; const w = put([[-13 * s, 11], [-13 * s, -6], [13 * s, -6], [13 * s, 11]]); p.line(w, { solid: true, closed: true, w: 1.5 }); const r = put([[-18, -5], [0, -21], [18, -5]]); p.line(r, { solid: true, closed: true, pen: 1, w: 1.6 }); p.hatch(r, { pen: 1, gap: 2.8, angle: (a * 180) / Math.PI, w: 1.1 }); p.line(put([[-3, 11], [-3, 1], [4, 1], [4, 11]]), { w: 1.2 }); p.line(put([[-10, -1], [-6, -1], [-6, 4], [-10, 4]]), { closed: true, w: 1 }); };
    const plank = (l: number) => (x: number, y: number, a: number) => p.line(move([[-l, -2], [l, -2], [l, 2], [-l, 2]], x, y, a * 2 + l), { solid: true, closed: true, w: 1.3 });
    const loose = (far: boolean) => { thing(0.5, 0.4, 2, far, house); thing(0.24, 2, 3, far, plank(9)); thing(0.3, 4.2, 3, far, plank(12)); thing(0.7, 3, 2, far, plank(8)); thing(0.4, 5.4, 2, far, plank(6)); thing(0.12, 1, 4, far, plank(5)); };
    // Ground, with its dust.
    p.line(curve([[14, 270], [120, 267], [260, 271], [386, 267]]), { w: 1.4 });
    for (let i = 0; i < 26; i++) { const x = 26 + ((i * 71) % 350), lean = (mid(0) - x) / Math.max(40, Math.abs(mid(0) - x)); p.line(curve([[x, 270], [x + lean * 3, 265], [x + lean * (8 + Math.sin(t * TAU * 8 + i) * 2), 262]]), { w: 0.9 }); }
    loose(true);
    // Far halves, then near halves over a clean funnel.
    const N = 46, funnel: Pt[] = [...along(N, (k): Pt => [mid(k) - wide(k), high(k)]), ...along(N, (k): Pt => [mid(1 - k) + wide(1 - k), high(1 - k)])];
    p.line(funnel, { solid: true, w: 0.01 });
    for (let i = 0; i <= N; i++) {
      const k = i / N, x = mid(k), y = high(k), w = wide(k), turn = t * TAU * (i % 3 === 0 ? 4 : 3) + i * 1.93;
      for (let j = 0; j < 2; j++) { const a = turn + j * 2.9, len = 1.5 + Math.sin(i * 5 + j) * 0.7; p.line(oval(x, y, w, w * 0.17 + 1, a, a + len), { w: 0.7 + k * 0.65 }); p.line(oval(x, y + 2.2, w * 0.93, w * 0.15 + 1, a + 0.4, a + len * 0.7), { w: 0.6 }); }
    }
    for (let i = 0; i < 6; i++) { const k = (t * 3 + i / 6) % 1, a = t * TAU * 5 + i * 1.05; p.line(oval(mid(0), 268 - k * 12, 14 + k * 44, 3 + k * 9, a, a + 2.4), { w: 1.4 * (1 - k) }); }
    loose(false);
    // The cloud it hangs from.
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = lerp(-4, 400, i / 8) + (r % 2) * 20 + Math.sin(t * TAU + i + r) * 4, y = 6 + r * 12 + ((i * 5) % 3) * 3, s = 29 - r * 3 + ((i * 7 + r) % 3) * 4; if (Math.abs(x - mid(1)) < 178 - r * 26) { p.line(oval(x, y, s, s * 0.72), { solid: true, closed: true, w: 1.4 }); for (let j = 1; j < 4; j++) p.line(oval(x, y, s * (1 - j * 0.16), s * 0.72 * (1 - j * 0.16), 0.2, 1.9), { w: 0.7 }); } }
  },
};
