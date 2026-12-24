import { along, curve, lerp, oval, TAU, type Effect, type Pt } from '@/lib/pen';

/** Coastlines, very roughly, in degrees east and north. */
const LAND: Pt[][] = [
  [[-168, 66], [-140, 70], [-110, 73], [-85, 70], [-78, 60], [-93, 58], [-82, 52], [-77, 62], [-62, 58], [-56, 50], [-70, 43], [-81, 31], [-81, 25], [-90, 30], [-97, 26], [-95, 18], [-87, 21], [-83, 9], [-95, 15], [-106, 22], [-117, 33], [-125, 45], [-135, 58], [-155, 58]],
  [[-78, 8], [-62, 10], [-50, 0], [-35, -7], [-40, -22], [-55, -35], [-66, -45], [-69, -54], [-74, -48], [-71, -30], [-71, -18], [-81, -5]],
  [[-10, 34], [10, 37], [32, 31], [43, 12], [51, 11], [40, -5], [40, -16], [32, -28], [20, -35], [12, -18], [9, 4], [-8, 5], [-17, 15]],
  [[-9, 43], [-4, 48], [8, 54], [8, 62], [25, 71], [60, 70], [100, 77], [140, 73], [178, 67], [160, 60], [157, 52], [142, 54], [130, 43], [122, 39], [121, 28], [108, 20], [106, 10], [100, 13], [103, 2], [98, 9], [94, 17], [88, 22], [80, 9], [73, 20], [62, 25], [55, 18], [44, 13], [35, 29], [36, 36], [26, 38], [18, 40], [12, 44], [16, 38], [3, 42], [-5, 36]],
  [[114, -22], [130, -12], [142, -11], [153, -27], [147, -38], [135, -33], [116, -34]],
  [[-55, 82], [-20, 80], [-22, 70], [-44, 60], [-54, 70]],
  [[44, -16], [50, -15], [47, -25], [44, -22]], [[131, 33], [141, 41], [141, 36]], [[-5, 50], [1, 52], [-4, 58]], [[96, 5], [106, -6], [102, -3]], [[109, 1], [117, 6], [116, -4]], [[168, -46], [178, -38], [173, -42]],
];

export const globe: Effect = {
  id: 'globe', title: 'Globe', family: 'Places', note: 'One finger would stop it.',
  seconds: 14, size: [400, 300], still: 0.72,
  draw(p, t) {
    const [X, Y, R, TILT] = [200, 126, 92, 0.41], [ct, st] = [Math.cos(TILT), Math.sin(TILT)], [cf, sf] = [Math.cos(0.24), Math.sin(0.24)];
    const at = (lon: number, lat: number): [number, number, number] => {
      const a = (lon * TAU) / 360 + t * TAU, b = (lat * TAU) / 360, [x, y, z] = [Math.cos(b) * Math.sin(a), -Math.sin(b), Math.cos(b) * Math.cos(a)];
      const y1 = y * cf + z * sf, z1 = z * cf - y * sf; return [x * ct - y1 * st, x * st + y1 * ct, z1];
    };
    // Stand and axis.
    const pole = (r: number): Pt => [X + st * r, Y - ct * r], arc = (r: number) => oval(X, Y, r, r, -Math.PI / 2 + TILT, Math.PI / 2 + TILT);
    p.line([[X - 7, 236], [X + 7, 236], [X + 10, 262], [X - 10, 262]], { solid: true, closed: true, w: 1.5 });
    for (const [y, w, h] of [[262, 46, 6], [272, 62, 8]] as const) { p.line([...oval(X, y, w, w * 0.14, Math.PI, TAU), ...oval(X, y + h, w, w * 0.14, 0, Math.PI)], { solid: true, closed: true, w: 1.6 }); p.line(oval(X, y, w, w * 0.14, 0, Math.PI), { w: 1.1 }); }
    p.line([...arc(112), ...arc(103).reverse()], { solid: true, closed: true, w: 1.6 });
    for (let i = 0; i <= 36; i++) { const a = -Math.PI / 2 + TILT + (i / 36) * Math.PI, q = i % 3 ? 107 : 104; p.line([[X + Math.cos(a) * 111, Y + Math.sin(a) * 111], [X + Math.cos(a) * q, Y + Math.sin(a) * q]], { w: 0.8 }); }
    p.line(oval(X, 238, 13, 5), { solid: true, closed: true, w: 1.5 });
    for (const s of [-1, 1]) { p.line([pole(s * R), pole(s * 108)], { w: 2 }); p.line(oval(...pole(s * 112), 4.4), { solid: true, closed: true, w: 1.4 }); }
    const ball = oval(X, Y, R); p.line(ball, { solid: true, closed: true, w: 1.9 });
    // Lines are drawn where they face us.
    const seen = (pts: [number, number, number][], w: number) => { let run: Pt[] = []; for (const [x, y, z] of [...pts, [0, 0, -1] as const]) { if (z > 0) run.push([X + x * R, Y + y * R]); else { p.line(run, { w }); run = []; } } };
    for (let lon = 0; lon < 360; lon += 15) seen(along(48, (k) => at(lon, lerp(-90, 90, k))), 0.55);
    for (let lat = -75; lat <= 75; lat += 15) seen(along(96, (k) => at(k * 360, lat)), lat ? 0.55 : 1);
    p.inside(ball, () => {
      for (const shape of LAND) {
        const pts = curve(shape, true, 6).map(([a, b]) => at(a, b)); if (pts.every(([, , z]) => z < 0)) continue;
        // Behind the edge, follow the edge.
        const e = pts.map(([x, y, z]): Pt => { const l = z < 0 ? (1.02 + -z * 0.4) / Math.max(0.01, Math.hypot(x, y)) : 1; return [X + x * R * l, Y + y * R * l]; });
        p.erase(e); p.hatch(e, { pen: 1, gap: 2.8, angle: 30, w: 1 }); p.line(e, { closed: true, w: 1.3 });
      }
      for (let i = 0; i < 6; i++) p.line(oval(X - 18, Y - 20, R + 4 + i * 5, R + 4 + i * 5, -0.35, 1.9), { w: 0.8 });
    });
    p.line(ball, { closed: true, w: 1.9 });
  },
};
