import { along, curve, move, oval, TAU, type Effect, type Pen, type Pt } from '@/lib/pen';

/** A tongue of fire, drawn as flames inside flames. */
function flame(p: Pen, x: number, y: number, wide: number, tall: number, t: number, seed: number) {
  const at = (s: number, side: number, size: number): Pt => {
    const w = wide * size * Math.sin(Math.PI * Math.min(1, s + 0.12) ** 0.58) * (1 - s) ** 0.55;
    const lick = Math.sin((t * 4 - s * 1.15) * TAU + seed) * wide * 0.34 * s ** 1.2 + Math.sin((t * 7 - s * 2) * TAU + seed * 3) * wide * 0.12 * s;
    return [x + side * w * (1 + 0.14 * Math.sin((t * 5 - s * 1.7) * TAU + side * 1.3 + seed)) + lick * size, y - s * tall * size * (1 + 0.07 * Math.sin(t * TAU * 6 + seed))];
  };
  const inner = ([size, ...rest]: number[], first = false) => {
    const edge = [...along(34, (s) => at(s, -1, size)), ...along(34, (s) => at(1 - s, 1, size))];
    p.line(edge, { solid: first, closed: true, pen: 1, w: first ? 1.7 : 1.05 });
    if (rest.length) p.inside(edge, () => inner(rest));
  };
  inner([1, 0.8, 0.61, 0.43, 0.26], true);
}

export const campfire: Effect = {
  id: 'campfire', title: 'Campfire', family: 'Places', note: 'Three flames and the odd spark.',
  seconds: 4, size: [400, 300], still: 0.35,
  draw(p, t) {
    for (let i = 0; i < 13; i++) {
      const k = (t * (1 + (i % 2)) + i * 0.618) % 1, x = 200 + Math.sin(i * 7.3) * 34 * (1 + k) + Math.sin(k * 9 + i) * 9, y = 190 - k * 180;
      const l = 7 * (1 - k);
      p.line([[x, y], [x + Math.cos(k * 9 + i) * 2.6, y - l]], { pen: 1, w: 1.7 * (1 - k) });
    }
    p.line(oval(200, 262, 116, 17), { w: 0.8 });
    for (let i = 0; i < 9; i++) p.line(oval(200, 262, 104 - i * 3, 14 - i * 0.7, 0.3 + i * 0.12, 1.1 + i * 0.13), { w: 0.6 });
    flame(p, 163, 246, 25, 92, t, 1.1);
    flame(p, 240, 246, 24, 80, t, 4.4);
    flame(p, 202, 250, 40, 172, t, 2.6);
    const log = (x: number, y: number, a: number, len: number, r: number) => {
      const put = (pts: Pt[]) => move(pts, x, y, a);
      const side: Pt[] = [...oval(len, 0, r * 0.45, r, -Math.PI / 2, Math.PI / 2), ...oval(0, 0, r * 0.45, r, Math.PI / 2, Math.PI * 1.5)];
      p.line(put(side), { solid: true, closed: true, w: 1.5 });
      for (let i = -2; i <= 2; i++) for (const [a0, b0] of [[0.05, 0.36], [0.42, 0.7], [0.76, 0.96]]) {
        const o = ((i * 0.13 + 0.3) % 0.12);
        p.line(put(curve([[len * (a0 + o), i * r * 0.36], [len * (a0 + b0) / 2, i * r * 0.36 + 1], [len * (b0 - 0.04), i * r * 0.34]])), { w: 0.8 });
      }
      const end = oval(len, 0, r * 0.45, r);
      p.line(put(end), { solid: true, closed: true });
      for (const k of [0.7, 0.42, 0.16]) p.line(put(oval(len, 0, r * 0.45 * k, r * k)), { w: 0.8 });
    };
    log(116, 243, 0.12, 142, 10.5);
    log(284, 240, Math.PI - 0.16, 140, 10);
    log(150, 262, -0.05, 112, 11);
    const stone = (x: number, y: number, w: number, h: number) => {
      const s = curve([[x - w, y], [x - w * 0.7, y - h * 0.8], [x, y - h], [x + w * 0.75, y - h * 0.7], [x + w, y], [x + w * 0.3, y + h * 0.35], [x - w * 0.6, y + h * 0.3]], true);
      p.line(s, { solid: true, closed: true, w: 1.4 });
      p.inside(s, () => p.hatch([[x + w * 0.1, y - h], [x + w, y - h], [x + w, y + h], [x - w * 0.4, y + h]], { gap: 3, angle: 64, w: 0.7 }));
    };
    stone(97, 262, 15, 13); stone(121, 275, 16, 13); stone(155, 283, 18, 13); stone(195, 286, 19, 13); stone(236, 283, 17, 14); stone(273, 275, 17, 13); stone(303, 262, 15, 14);
  },
};
