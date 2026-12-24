import { along, clamp, curve, ease, oval, random, TAU, type Effect, type Pt } from '@/lib/pen';

const flakes = (() => { const r = random(17); return Array.from({ length: 96 }, () => ({ x: r() * 2 - 1, y: r(), n: 1 + Math.floor(r() * 2), spin: r() * TAU, big: r() < 0.3 })); })();
const [CX, CY, R] = [200, 130, 98];

export const snowglobe: Effect = {
  id: 'snowglobe', title: 'Snow globe', family: 'Things', note: 'Shaken once a round, so it never settles.',
  seconds: 10, size: [400, 300], still: 0.45,
  draw(p, t) {
    const shake = Math.sin(clamp(t / 0.16) * Math.PI), jog = shake * Math.sin(t * TAU * 26) * 6, x0 = CX + jog;
    const q = (x: number, y: number): Pt => [x0 + x, y];
    const ball = oval(x0, CY, R);
    p.line([[56, 284], [344, 284]], { w: 1.3 });
    // The base first: the glass sits in it.
    const base: Pt[] = [q(-74, 206), ...curve([q(-80, 224), q(-88, 246), q(-96, 262)]), q(-96, 284), q(96, 284), ...curve([q(96, 262), q(88, 246), q(80, 224)]), q(74, 206)];
    p.line(base, { solid: true, closed: true, w: 1.7 });
    p.inside(base, () => { p.line(oval(x0, 256, 100, 9, 0, Math.PI), { w: 1.2 }); p.line(oval(x0, 251, 100, 9, 0, Math.PI), { w: 1.2 }); p.hatch([q(28, 200), q(100, 200), q(100, 290), q(44, 290)], { gap: 3.6, angle: 74, w: 0.75 }); });
    p.line(ball, { solid: true, closed: true, w: 1.9 });
    p.inside(ball, () => {
      const snow = curve([q(-110, 190), q(-60, 176), q(-10, 183), q(48, 174), q(110, 188)]);
      const tree = (x: number, y: number, s: number) => {
        p.line([q(x, y), q(x, y - 12 * s)], { w: 2.6 });
        for (let i = 0; i < 4; i++) { const w = (24 - i * 5) * s, b = y - 9 * s - i * 14 * s, e: Pt[] = [q(x - w, b), q(x, b - 24 * s), q(x + w, b), ...along(6, (k): Pt => q(x + w - k * 2 * w, b + (Math.round(k * 6) % 2 ? 3.4 : -0.5) * s))]; p.line(e, { solid: true, closed: true, w: 1.3 }); p.inside(e, () => p.hatch([q(x + w * 0.1, b - 26 * s), q(x + w, b - 26 * s), q(x + w, b + 6), q(x - w * 0.1, b + 6)], { gap: 2.7, angle: 70, w: 0.7 })); }
      };
      tree(-52, 182, 1); tree(62, 180, 0.76); tree(-28, 188, 0.62);
      // The house, with somebody in.
      const wall = [q(-8, 186), q(-8, 148), q(36, 148), q(36, 186)]; p.line(wall, { solid: true, closed: true, w: 1.5 });
      p.line([q(26, 122), q(26, 106), q(34, 106), q(34, 130)], { solid: true, w: 1.3 });
      const roof = [q(-16, 149), q(14, 116), q(44, 149)]; p.line(roof, { solid: true, closed: true, pen: 1, w: 1.6 }); p.hatch(roof, { pen: 1, gap: 3.2, angle: 0, w: 1.1 });
      for (const wx of [1, 21]) { p.line([q(wx, 156), q(wx + 9, 156), q(wx + 9, 167), q(wx, 167)], { closed: true, pen: 1, w: 1.2 }); p.line([q(wx + 4.5, 156), q(wx + 4.5, 167)], { pen: 1, w: 0.9 }); }
      p.line([q(12, 186), q(12, 168), q(19, 168), q(19, 186)], { w: 1.2 });
      for (let i = 0; i < 3; i++) { const k = (t * 4 + i / 3) % 1; p.line(oval(x0 + 30 + k * 13 + Math.sin(k * 6) * 3, 102 - k * 30, 2 + k * 5), { w: 1 - k }); }
      p.line([...snow, q(110, 240), q(-110, 240)], { solid: true, w: 1.4 });
      for (let i = 0; i < 4; i++) p.line(curve([q(-92 + i * 9, 197 + i * 7), q(-20, 192 + i * 8), q(80 - i * 12, 196 + i * 7)]), { w: 0.6, from: i % 2 ? 0.1 : 0.4 });
      const stir = shake * 0.5 + ease(t, 0, 0.16) - ease(t, 0.16, 0.9);
      for (const f of flakes) {
        const k = (f.y + t * f.n) % 1, a = t * TAU * f.n + f.spin;
        const x = x0 + f.x * R + Math.sin(a) * (7 + stir * 26), y = CY - R + k * R * 2 + Math.cos(a * 2) * stir * 16;
        if (f.big) for (let i = 0; i < 3; i++) { const b = a + (i * Math.PI) / 3; p.line([[x - Math.cos(b) * 3, y - Math.sin(b) * 3], [x + Math.cos(b) * 3, y + Math.sin(b) * 3]], { w: 0.9 }); }
        else p.dot(x, y, 1.25);
      }
    });
    p.line(oval(x0, CY, 86, 86, 3.5, 4.5), { w: 1.2 }); p.line(oval(x0, CY, 80, 80, 3.75, 4.2), { w: 1 }); p.line(oval(x0, CY, 86, 86, 0.3, 0.75), { w: 0.9 });
    const ring: Pt[] = [...oval(x0, 208, 77, 10, 0, Math.PI), ...oval(x0, 218, 80, 11, Math.PI, 0)];
    p.line(ring, { solid: true, closed: true, pen: 1, w: 1.5 }); p.hatch(ring, { pen: 1, gap: 3, angle: 90, w: 1 });
  },
};
