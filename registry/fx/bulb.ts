import { along, curve, move, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const bulb: Effect = {
  id: 'bulb', title: 'Bulb and moth', family: 'Things', note: 'One of them is having a wonderful evening.',
  seconds: 8, size: [400, 300], still: 0.22,
  draw(p, t) {
    const swing = Math.sin(t * TAU * 2) * 0.09, [x, y] = [200 - Math.sin(swing) * 146, Math.cos(swing) * 146 - 18];
    const put = (pts: Pt[]) => move(pts, x, y, swing);
    const glow = 1 + 0.1 * Math.sin(t * TAU * 6);
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU + 0.11; if (Math.cos(a + Math.PI / 2) > 0.86) continue;
      const r = 72 + (i % 2) * 9;
      p.line(put([[Math.cos(a) * r, 38 + Math.sin(a) * r], [Math.cos(a) * (r + (i % 2 ? 17 : 31) * glow), 38 + Math.sin(a) * (r + (i % 2 ? 17 : 31) * glow)]]), { pen: 1, w: 1.4 });
    }
    p.line(curve([[200, -4], [200 - Math.sin(swing) * 60, 56], [x, y - 36]]), { w: 2.2 });
    // The moth goes round, behind and in front.
    const a = t * TAU * 2, mx = 200 + Math.cos(a) * 112 + Math.sin(a * 5) * 9, my = 172 + Math.sin(a * 2) * 26 + Math.sin(t * TAU * 9) * 7, front = Math.sin(a) > 0;
    const moth = () => {
      const f = 0.45 + 0.55 * Math.abs(Math.sin(t * TAU * 34)), lean = -Math.sin(a) * 0.5;
      const w = (s: number, pts: Pt[]) => move(pts.map(([u, v]): Pt => [u * s * f, v]), mx, my, lean, front ? 1.15 : 0.85);
      for (const s of [-1, 1]) for (const wing of [[[1, 1], [15, 3], [17, 13], [8, 16], [1, 8]], [[1, -4], [12, -15], [25, -13], [22, 0], [10, 5], [1, 3]]] as Pt[][]) { const e = curve(w(s, wing), true, 6); p.line(e, { solid: true, closed: true, w: 1.3 }); p.hatch(e, { gap: 3, angle: 70 * s, w: 0.7 }); }
      p.line(w(1, oval(0, 2, 2.6, 9)), { solid: true, closed: true, w: 1.4 });
      for (const s of [-1, 1]) p.line(w(s, curve([[1, -6], [4, -12], [10, -15]])), { w: 0.9 });
    };
    if (!front) moth();
    const glass = curve([[-15, -10], [-17, 4], [-34, 20], [-43, 42], [-34, 68], [0, 82], [34, 68], [43, 42], [34, 20], [17, 4], [15, -10]]);
    p.line(put(glass), { solid: true, closed: true, w: 1.8 });
    p.line(put(oval(0, 40, 35, 35, 2.5, 3.9)), { w: 1 }); p.line(put(oval(0, 40, 30, 30, 2.8, 3.5)), { w: 1 });
    p.line(put([[-6, -8], [-5, 14], [-15, 33]]), { w: 1 }); p.line(put([[6, -8], [5, 14], [15, 33]]), { w: 1 });
    p.line(put([[-6, 10], [6, 10]]), { w: 0.9 });
    p.line(put(along(90, (k): Pt => [-15 + k * 30 + Math.sin(k * TAU * 6) * 3, 35 - Math.sin(k * Math.PI) * 5 + Math.cos(k * TAU * 6) * 4.4])), { pen: 1, w: 1.3 });
    const cap: Pt[] = [[-16, -10], [-16, -30], [-9, -38], [9, -38], [16, -30], [16, -10]];
    p.line(put(cap), { solid: true, closed: true, w: 1.6 });
    for (let i = 0; i < 4; i++) p.line(put(curve([[-17, -13 - i * 5], [0, -10 - i * 5], [17, -14 - i * 5]])), { w: 1.3 });
    if (front) moth();
  },
};
