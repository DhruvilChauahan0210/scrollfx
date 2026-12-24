import { along, curve, move, oval, random, TAU, type Effect, type Pt } from '@/lib/pen';

const stars = (() => { const r = random(41); return Array.from({ length: 46 }, () => [r(), r(), r()] as const); })();

export const rocket: Effect = {
  id: 'rocket', title: 'Rocket', family: 'Sky', note: 'Mostly smoke, if we are honest.',
  seconds: 4, size: [400, 300], still: 0.2,
  draw(p, t) {
    const A = 0.62, back = [-Math.sin(A), Math.cos(A)] as const;
    for (const [u, v, w] of stars) { const k = (v + t * (w > 0.6 ? 2 : 1)) % 1, d = k * 420 - 60, x = 60 + u * 460 + back[0] * d, y = -40 + (u - 0.5) * 40 + back[1] * d, l = 3 + w * 15; p.line([[x, y], [x + back[0] * l, y + back[1] * l]], { w: 0.7 + w * 0.4 }); }
    const [X, Y] = [242 + Math.sin(t * TAU * 2) * 2, 112 + Math.sin(t * TAU * 3) * 1.6];
    // Smoke, oldest first.
    for (const [k, i] of along(21, (_, i) => [(t + i / 22) % 1, i] as const).sort((a, b) => b[0] - a[0])) {
      const d = 74 + k * 215, side = Math.sin(i * 2.7) * (2 + k * 26), x = X + back[0] * d + Math.cos(A) * side, y = Y + back[1] * d + Math.sin(A) * side, r = 6 + k * 27;
      p.line(curve(along(6, (v, j): Pt => { const b = v * TAU + i * 1.3, q = r * (1 + ((j * 5 + i) % 3) * 0.1); return [x + Math.cos(b) * q, y + Math.sin(b) * q]; }).slice(0, 6), true), { solid: true, closed: true, w: 1.6 - k * 0.9 });
      p.line(oval(x, y, r * 0.66, r * 0.66, 0.2 + i, 1.7 + i), { w: 0.8 - k * 0.4 });
    }
    const put = (pts: Pt[]) => move(pts, X, Y, A);
    for (const [w, l] of [[11, 58], [7, 40], [3.5, 22]] as const) { const e = l * (1 + 0.16 * Math.sin(t * TAU * 16 + w)); p.line(put(curve([[-w, 60], [-w * 1.1, 60 + e * 0.4], [Math.sin(t * TAU * 12) * 2, 60 + e], [w * 1.1, 60 + e * 0.4], [w, 60]])), { solid: w === 11, closed: true, pen: 1, w: 1.5 }); }
    for (const s of [-1, 1]) { const fin = put(curve([[s * 21, 14], [s * 40, 36], [s * 44, 66], [s * 34, 58], [s * 17, 52]])); p.line(fin, { solid: true, closed: true, pen: 1, w: 1.7 }); p.hatch(fin, { pen: 1, gap: 3, angle: 35.5, w: 1.1 }); }
    p.line(put([[-11, 50], [11, 50], [14, 62], [-14, 62]]), { solid: true, closed: true, w: 1.6 }); for (const x of [-7, 0, 7]) p.line(put([[x * 0.9, 51], [x * 1.2, 62]]), { w: 0.9 });
    const hull = curve([[0, -84], [15, -58], [24, -20], [23, 18], [15, 52], [-15, 52], [-23, 18], [-24, -20], [-15, -58]], true);
    p.line(put(hull), { solid: true, closed: true, w: 1.9 });
    p.inside(put(hull), () => {
      p.hatch(put([[-30, -90], [30, -90], [30, -50], [-30, -50]]), { pen: 1, gap: 3, angle: 35.5, w: 1.1 });
      for (const y of [-50, -45, 34]) p.line(put(curve([[-26, y - 3], [0, y + 3], [26, y - 3]])), { w: 1.3 });
      for (let i = 0; i < 6; i++) p.line(put(curve([[11 + i * 2.2, -48], [13 + i * 2, 0], [8 + i * 2, 56]])), { w: 0.8 });
      for (let i = 0; i < 9; i++) p.dot(...put([[-16 + i * 4, 40 - (i % 2) * 0]])[0], 0.9);
    });
    p.line(put(oval(0, -17, 12.5)), { solid: true, closed: true, w: 1.7 }); p.line(put(oval(0, -17, 9.5)), { w: 1.1 }); p.line(put(oval(0, -17, 6.5, 6.5, 3.4, 4.6)), { w: 1 });
    p.line(put(oval(0, 14, 6.5)), { solid: true, closed: true, w: 1.5 }); p.line(put(oval(0, 14, 4)), { w: 0.9 });
    const mid = put([[-2.6, 24], [2.6, 24], [3, 68], [-3, 68]]); p.line(mid, { solid: true, closed: true, pen: 1, w: 1.5 });
  },
};
