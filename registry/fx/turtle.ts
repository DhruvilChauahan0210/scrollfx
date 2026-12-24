import { along, curve, lerp, move, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const turtle: Effect = {
  id: 'turtle', title: 'Sea turtle', family: 'Water', note: 'Two strokes, then a long think.',
  seconds: 9, size: [400, 300], still: 0.12,
  draw(p, t) {
    // Two strokes to a loop: down quickly, back slowly.
    const stroke = (lag: number) => { const k = (t * 2 - lag + 4) % 1; return k < 0.34 ? Math.cos((k / 0.34) * Math.PI) : -Math.cos(((k - 0.34) / 0.66) * Math.PI); };
    const push = stroke(0.12), turn = -0.42 + Math.sin(t * TAU) * 0.07, [X, Y] = [196 - push * 5, 156 + Math.sin(t * TAU * 2) * 4 + push * 2];
    // Light on the water overhead, going by.
    for (let i = 0; i < 7; i++) { const y = 24 + i * 43; p.line(along(60, (k): Pt => [k * 400, y + Math.sin(k * TAU * 2 + t * TAU + i * 2.1) * 6 + Math.sin(k * TAU * 5 + t * TAU * 2 + i) * 2.2]), { w: 0.55, from: (i * 0.29) % 0.5, to: ((i * 0.29) % 0.5) + 0.38 }); }
    for (let i = 0; i < 6; i++) { const u = (t + i * 0.021) % 1, q = i * 2.2; const x = 440 - u * 480, y = 236 + Math.sin(q) * 18 - u * 10, wag = Math.sin(t * TAU * 14 + i) * 2; p.line(curve([[x - 8, y], [x, y - 3], [x + 7, y], [x + 13, y - 3.5 + wag], [x + 13, y + 3.5 + wag], [x + 7, y], [x, y + 3], [x - 8, y]], false, 5), { pen: 1, w: 1.1 }); }
    const put = (pts: Pt[]) => move(pts, X, Y, turn, 0.9), skin = (shape: Pt[], spots: [number, number, number][]) => { p.line(shape, { solid: true, closed: true, w: 1.6 }); p.inside(shape, () => p.lines(spots.map(([x, y, r]) => put(curve([[x - r, y - r * 0.3], [x - r * 0.2, y - r * 0.8], [x + r, y - r * 0.4], [x + r * 0.8, y + r * 0.6], [x - r * 0.5, y + r * 0.75]], true, 3))), { w: 0.75 })); };
    // Back legs steer.
    for (const s of [-1, 1]) { const a = s * (2.62 + stroke(0.4) * 0.16), leg = (x: number, y: number): Pt => [-58 + Math.cos(a) * x - Math.sin(a) * y * s, s * 28 + Math.sin(a) * x + Math.cos(a) * y * s]; skin(put(curve([leg(-8, -8), leg(16, -11), leg(40, -6), leg(47, 3), leg(30, 10), leg(4, 9)], true)), [6, 18, 30, 40].map((x, i) => [...leg(x, (i % 2) * 5 - 3), 4.4] as [number, number, number])); }
    p.line(put([[-82, -5], [-98, 0], [-82, 5]]), { solid: true, w: 1.4 });
    // Front flippers row. The far part of the blade comes last.
    for (const s of [-1, 1]) {
      const a = s * lerp(1.95, 0.92, (stroke(0) + 1) / 2), lag = s * (stroke(0.13) - stroke(0)) * 0.5, long = 1 - 0.16 * (1 - Math.abs(stroke(0)));
      const at = (x: number, y: number): Pt => { const b = a + lag * (x / 100) - s * 0.3 * (x / 100) ** 2 * -1, q = x * long; return [48 + Math.cos(b) * q + Math.sin(b) * y * s, s * 36 + Math.sin(b) * q - Math.cos(b) * y * s]; };
      skin(put(curve([at(-10, 12), at(22, 17), at(56, 13), at(92, 3), at(112, -9), at(88, -13), at(50, -12), at(18, -13), at(-8, -12)], true)), [[6, 5], [8, -6], [22, 8], [24, -5], [38, 6], [41, -6], [54, 5], [57, -6], [70, 2], [74, -7], [86, -4], [98, -7]].map(([x, y], i) => [...at(x, y), 6 - i * 0.24] as [number, number, number]));
    }
    // Head.
    const nod = Math.sin(t * TAU + 1) * 3, H = put(curve([[74, -15], [92, -16 + nod * 0.4], [112, -13 + nod], [124, -1 + nod], [112, 12 + nod], [92, 15 + nod * 0.4], [74, 15]], true));
    skin(H, [[84, -7, 5], [84, 6, 5], [95, 0, 5.5], [106, -6 + nod, 4], [106, 5 + nod, 4], [96, -11, 3.4], [96, 11, 3.4]]);
    for (const s of [-1, 1]) { const e = put(oval(109, s * 9.6 + nod, 3.4, 2.4)); p.tone(e, 'dark'); p.line(e, { w: 1 }); }
    // The shell: a rim of small plates, five down the middle, four each side.
    const shell = (k: number) => curve([[84, 0], [66, 34], [26, 55], [-24, 54], [-66, 32], [-90, 0], [-66, -32], [-24, -54], [26, -55], [66, -34]].map(([x, y]): Pt => [x * k - (1 - k) * 2, y * k]), true);
    const outer = shell(1), inner = shell(0.84); p.line(put(outer), { solid: true, closed: true, w: 1.8 }); p.line(put(inner), { closed: true, w: 1.1 });
    p.lines(along(23, (_, i) => { const j = Math.round((i / 24) * 100); return put([outer[j], inner[j]]); }), { w: 0.9 });
    const mids = [66, 37, 9, -20, -48, -74], wide = [8, 17, 20, 19, 15, 6];
    const plates: Pt[][] = [];
    for (let i = 0; i < 5; i++) { const m = (mids[i] + mids[i + 1]) / 2, w = Math.max(wide[i], wide[i + 1]); plates.push([[mids[i], -wide[i] * 0.55], [m, -w], [mids[i + 1], -wide[i + 1] * 0.55], [mids[i + 1], wide[i + 1] * 0.55], [m, w], [mids[i], wide[i] * 0.55]]); }
    p.inside(put(inner), () => {
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const m = (mids[i] + mids[i + 1]) / 2, w = Math.max(wide[i], wide[i + 1]); p.line(put([[m, s * w], [m * 1.12, s * 60]]), { w: 1.3 }); }
      plates.forEach((c, i) => { const [cx, m] = [(mids[i] + mids[i + 1]) / 2, c.map(([x, y]): Pt => [x, y])]; p.line(put(m), { closed: true, w: 1.3 }); for (const k of [0.74, 0.48]) p.line(put(m.map(([x, y]): Pt => [cx + (x - cx) * k, y * k])), { closed: true, pen: 1, w: 1 }); });
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const [a, b] = [(mids[i] + mids[i + 1]) / 2, (mids[i + 1] + mids[i + 2]) / 2], [w0, w1] = [Math.max(wide[i], wide[i + 1]), Math.max(wide[i + 1], wide[i + 2])], c = (a + b) / 2, q: Pt[] = [[a, s * w0], [mids[i + 1], s * wide[i + 1] * 0.6], [b, s * w1], [b * 1.08, s * 43], [a * 1.08, s * 43]], my = q.reduce((v, [, y]) => v + y, 0) / 5; for (const k of [0.72, 0.42]) p.line(put(q.map(([x, y]): Pt => [c + (x - c) * k, my + (y - my) * k])), { closed: true, pen: 1, w: 1 }); }
    });
  },
};
