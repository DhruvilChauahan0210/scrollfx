import { along, curve, lerp, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const whale: Effect = {
  id: 'whale', title: 'Whale', family: 'Water', note: 'Twelve small fish hope it is going their way.',
  seconds: 12, size: [640, 300], still: 0.1,
  draw(p, t) {
    // The surface from below, and light coming through it.
    for (let r = 0; r < 4; r++) p.line(along(130, (k): Pt => [k * 640, 15 + r * 7 + Math.sin(k * (34 - r * 5) + t * TAU * (2 + (r % 2)) + r) * (3.4 - r * 0.5)]), { w: 1.2 - r * 0.2 });
    for (let i = 0; i < 7; i++) { const x = 60 + i * 92 + Math.sin(t * TAU + i) * 12; for (let j = 0; j < 4; j++) p.line([[x + j * 5, 48], [x + j * 9 - 62, 48 + 96 + ((i * 37) % 60)]], { w: 0.4 }); }
    const [CY, NOSE, LEN] = [160, 520, 372];
    // s: 0 at the nose, 1 where the tail starts.
    const spine = (s: number): Pt => [NOSE - s * LEN, CY + Math.sin(t * TAU) * 7 + Math.sin(t * TAU * 3 - s * 3.4) * (2 + s ** 2 * 26)];
    const nose = (s: number) => Math.sin((Math.min(1, s / 0.3) * Math.PI) / 2) ** 0.56;
    const top = (s: number) => (56 * Math.sin(Math.PI * Math.min(1, s * 0.93 + 0.07) ** 0.56) * (1 - s) ** 0.32 ) * nose(s) + 5 * nose(s);
    const low = (s: number) => (58 * Math.sin(Math.PI * Math.min(1, s * 0.93 + 0.07) ** 0.47) * (1 - s) ** 0.62) * nose(s) + 5 * nose(s);
    const on = (s: number, v: number): Pt => { const [x, y] = spine(s); return [x, y + (v < 0 ? v * top(s) : v * low(s))]; };
    // The far fin, the body, the near fin.
    const flap = Math.sin(t * TAU * 3 - 1) * 0.24;
    const fin = (x: number, y: number, a: number, l: number): Pt[] => curve(([[0, -9], [0.4, -15], [0.86, -9], [1, 2], [0.7, 7], [0.36, 10], [0, 11]] as Pt[]).map(([u, v]): Pt => [x + Math.cos(a) * u * l - Math.sin(a) * v, y + Math.sin(a) * u * l + Math.cos(a) * v]), true);
    const [fx, fy] = on(0.27, 0.62);
    p.line(fin(fx + 26, fy - 4, 1.9 - flap, 74), { solid: true, closed: true, w: 1.2 });
    const body = [...along(110, (k) => on(k * k, -1)), ...along(110, (k) => on((1 - k) ** 2, 1))];
    p.line(body, { solid: true, closed: true, w: 1.9 });
    p.inside(body, () => {
      // Engraved back, grooved throat.
      for (let i = 0; i < 17; i++) { const v = -0.97 + i * 0.075; p.line(along(80, (k) => on(lerp(0.03 + i * 0.011, 0.99, k), v)), { w: 1.15 - i * 0.045, from: (i % 3) * 0.02, to: 1 - i * 0.022 }); }
      for (let i = 0; i < 9; i++) p.line(along(50, (k) => on(lerp(0.012, 0.52 - i * 0.012, k), 0.36 + i * 0.076)), { w: 0.95 });
    });
    // Tail flukes, seen a little from above.
    const [tx, ty] = spine(1), wag = Math.cos(t * TAU * 3 - 3.4), q = (x: number, y: number): Pt => [tx + x, ty + y + wag * x * -0.32];
    for (const s of [-1, 1]) {
      const fluke = curve([q(10, 0), q(-18, s * 9), q(-46, s * 35 + 4), q(-66, s * 46 + 6), q(-58, s * 24 + 4), q(-44, s * 7), q(-40, 0)]);
      p.line(fluke, { solid: true, closed: true, w: 1.6 });
      p.inside(fluke, () => { for (let i = 0; i < 5; i++) p.line(curve([q(2, s * 2), q(-22 - i * 4, s * (4 + i * 5)), q(-48 - i * 3, s * (8 + i * 9))]), { w: 0.7 }); });
    }
    p.line(curve([on(0.012, 0.3), on(0.07, 0.32), on(0.15, 0.24), on(0.2, 0.32)]), { w: 1.7 });
    const [ex, ey] = on(0.205, 0.12);
    p.line(oval(ex, ey, 6, 4.6), { solid: true, closed: true, w: 1.1 }); p.dot(ex + 1, ey, 2.4);
    p.line(curve([[ex - 9, ey - 5], [ex, ey - 9], [ex + 9, ey - 5]]), { w: 0.9 });
    const [bx, by] = on(0.68, -0.98);
    p.line(curve([[bx + 15, by + 2], [bx - 4, by - 13], [bx - 14, by - 12], [bx - 13, by + 2]]), { solid: true, w: 1.5 });
    const near = fin(fx, fy, 2.25 + flap, 98);
    p.line(near, { solid: true, closed: true, w: 1.7 });
    p.inside(near, () => { for (let i = 0; i < 4; i++) p.line(fin(fx, fy - 6 + i * 4, 2.25 + flap, 92 - i * 6).slice(4, 34), { w: 0.7 }); });
    // Small fish keep up.
    for (let i = 0; i < 12; i++) {
      const x = 232 + ((i * 83) % 250) + Math.sin(t * TAU * 2 + i * 1.7) * 11, y = 246 + ((i * 29) % 38) + Math.sin(t * TAU * 3 + i) * 5, w = Math.sin(t * TAU * 16 + i * 2) * 2.2;
      p.line(curve([[x + 9, y], [x + 2, y - 3.4], [x - 7, y], [x - 13, y - 4 + w], [x - 11, y + w * 0.5], [x - 13, y + 4 + w], [x - 7, y], [x + 2, y + 3.4]], true), { solid: true, closed: true, pen: 1, w: 1.3 });
      p.dot(x + 5, y - 0.6, 0.9, 1);
    }
    for (let i = 0; i < 8; i++) { const k = (t * 3 + i / 8) % 1; p.line(oval(530 + Math.sin(i * 5 + k * 6) * 9 + k * 14, 152 - k * 112, 1.4 + (i % 3) * 1.4), { w: 0.9 }); }
  },
};
