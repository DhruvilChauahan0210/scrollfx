import { TAU, type Effect, type Pen, type Pt } from '@/lib/pen';

type V = [number, number, number];

function bird(p: Pen, t: number, beats: number, lag: number) {
  const beat = t * TAU * beats + lag, lift = Math.sin(beat - 1.3) * 5, roll = Math.sin(t * TAU + lag) * 0.1;
  // x runs along the body, y up, z out to the side; seen from the front and a little above.
  const [yaw, pitch] = [0.62 + roll, 0.52], see = ([x, y, z]: V): Pt => { const x1 = x * Math.cos(yaw) - z * Math.sin(yaw), z1 = x * Math.sin(yaw) + z * Math.cos(yaw); return [x1, -(y * Math.cos(pitch) - z1 * Math.sin(pitch)) - lift]; };
  const face = (pts: V[], shade?: { gap: number; angle: number; pen?: 0 | 1; w?: number }) => { const s = pts.map(see); p.line(s, { solid: true, closed: true, w: 1.5 }); if (shade) p.hatch(s, shade); };
  const fold = (...pts: V[]) => p.line(pts.map(see), { w: 0.75 });
  const wing = (s: 1 | -1) => {
    // The tip comes after the elbow.
    const a = 0.28 + Math.sin(beat) * 0.52, b = 0.2 + Math.sin(beat - 0.85) * 0.75, [L, M] = [58, 60];
    const elbow = (x: number): V => [x, 8 + Math.sin(a) * L, s * (8 + Math.cos(a) * L)], tip: V = [-16, 8 + Math.sin(a) * L + Math.sin(b) * M, s * (8 + Math.cos(a) * L + Math.cos(b) * M)];
    face([[-30, 6, s * 6], [30, 6, s * 6], elbow(17), elbow(-25)], { gap: 4.4, angle: s > 0 ? 38 : 80, pen: 1, w: 0.9 });
    face([elbow(17), tip, elbow(-25)], { gap: 3.2, angle: s > 0 ? 62 : 100, pen: 1, w: 0.9 });
    fold([0, 6, s * 6], elbow(-3), tip);
  };
  wing(-1);
  const nod = Math.sin(beat - 2) * 3;
  face([[-22, 4, 0], [-8, -20, 0], [-104, 58 - nod, 0]]); fold([-17, -6, 0], [-104, 58 - nod, 0]);
  face([[22, 4, 0], [8, -20, 0], [84, 66 + nod, 0], [80, 74 + nod, 0]]); fold([16, -6, 0], [81, 70 + nod, 0]);
  face([[80, 74 + nod, 0], [84, 64 + nod, 0], [112, 52 + nod, 0]], { gap: 2.4, angle: 20 });
  face([[-34, 6, 0], [0, 30, 0], [34, 6, 0], [0, -26, 0]], { gap: 3.4, angle: 90, w: 0.7 }); fold([0, 30, 0], [0, -26, 0]);
  wing(1);
}

export const crane: Effect = {
  id: 'crane', title: 'Paper cranes', family: 'Things', note: 'A thousand is the custom. This is a start.',
  seconds: 8, size: [400, 300], still: 0.17,
  draw(p, t) {
    const drift = (n: number, by: number) => Math.sin(t * TAU + n) * by;
    p.at(322 + drift(1, 8), 58 + drift(2.4, 5), () => bird(p, t, 5, 1.1), 0.36);
    p.at(66 + drift(3, 6), 66 + drift(0.4, 5), () => bird(p, t, 5, 3.4), 0.42);
    p.at(204 + drift(0, 5), 184 + drift(1.6, 6), () => bird(p, t, 4, 0), 1.2);
  },
};
