import { along, curve, lerp, oval, TAU, type Effect, type Pt } from '@/lib/pen';

/** Hills that repeat every 320 units, so they can go by for ever. */
const hills = (x: number) => { const a = (x / 320) * TAU; return 0.5 + 0.24 * Math.sin(a + 1) + 0.15 * Math.sin(a * 2 + 4) + 0.09 * Math.sin(a * 5) + 0.04 * Math.sin(a * 9 + 2) + 0.02 * Math.sin(a * 17); };

export const train: Effect = {
  id: 'train', title: 'Night train', family: 'Machines', note: 'The wheels turn exactly as far as the bridge goes by.',
  seconds: 11, size: [640, 300], still: 0.1,
  draw(p, t) {
    // One turn of the big wheels to an arch, six arches to a loop.
    const [RAIL, ARCH] = [196, 107], R = ARCH / TAU, gone = t * ARCH * 6;
    // The far hills stand still; the near ones go by at half the speed of the bridge.
    const range = (i: number) => along(110, (k): Pt => { const x = k * 640; return [x, i ? 178 - hills(x + t * 320) * 46 : 152 - hills(x * 0.46 + 90) * 84]; });
    for (let i = 0; i < 2; i++) { const h = range(i); p.line([...h, [640, 220], [0, 220]], { solid: true, w: 0.01 }); p.line(h, { w: 1 }); for (let j = 1; j < 6; j++) p.line(h.map(([x, y]): Pt => [x, y + j * (5 + j)]), { w: 0.45 }); }
    for (let i = 0; i < 14; i++) p.line([[548 - Math.sqrt(Math.max(0, 27 ** 2 - (i * 4 - 26) ** 2)), 52 + i * 4 - 26], [548 + Math.sqrt(Math.max(0, 27 ** 2 - (i * 4 - 26) ** 2)), 52 + i * 4 - 26]], { pen: 1, w: 1.2 });
    // The viaduct.
    p.line([[-4, RAIL], [644, RAIL], [644, 304], [-4, 304]], { solid: true, closed: true, w: 1.6 });
    p.line([[0, RAIL + 5], [640, RAIL + 5]], { w: 0.9 }); p.line([[0, RAIL + 12], [640, RAIL + 12]], { w: 1.4 });
    for (let i = -1; i < 8; i++) {
      const x = i * ARCH - (gone % ARCH) + 20, arch: Pt[] = [[x - 38, 304], [x - 38, 256], ...oval(x, 256, 38, 38, Math.PI, TAU), [x + 38, 304]];
      p.line(arch, { w: 1.5 }); p.line([[x - 44, 304], [x - 44, 256], ...oval(x, 256, 44, 43, Math.PI, TAU), [x + 44, 304]], { w: 0.8 });
      p.lines(along(14, (k): Pt[] => { const b = Math.PI + k * Math.PI; return [[x + Math.cos(b) * 38, 256 + Math.sin(b) * 38], [x + Math.cos(b) * 44, 256 + Math.sin(b) * 43]]; }), { w: 0.8 });
      p.inside(arch, () => p.hatch([[x - 40, 210], [x - 20, 210], [x - 24, 304], [x - 40, 304]], { gap: 3, angle: 90, w: 0.7 }));
      p.lines(along(13, (_, j): Pt[] => [[x + 45 + (j % 2) * 9, 222 + j * 6], [x + 53 + (j % 2) * 9, 222 + j * 6]]), { w: 0.7 });
      p.lines(along(3, (_, j): Pt[] => [[x - 40 + (j * ARCH) / 4, RAIL + 5], [x - 40 + (j * ARCH) / 4, RAIL + 12]]), { w: 0.8 });
    }
    const jolt = Math.sin(t * TAU * 24) * 0.5, y = RAIL + jolt, box = (x0: number, y0: number, x1: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    // Smoke, thinning as it falls behind.
    for (const [k, i] of along(17, (_, i) => [(t * 4 + i / 18) % 1, i] as const).sort((a, b) => b[0] - a[0])) {
      const x = 497 - k * 520, yy = y - 92 - Math.sqrt(k) * 58 + Math.sin(i * 2.4) * 7, r = (5 + k * 30) * Math.min(1, k * 14);
      p.line(curve(along(7, (v, j): Pt => { const b = v * TAU + i, q = r * (1 + ((j * 7 + i * 3) % 4) * 0.07); return [x + Math.cos(b) * q, yy + Math.sin(b) * q * 0.8]; }).slice(0, 7), true), { solid: true, closed: true, w: 1.4 * (1 - k) + 0.15 });
      p.line(oval(x, yy, r * 0.62, r * 0.48, 0.3, 1.9), { w: 0.8 * (1 - k) });
    }
    const wheel = (x: number, r: number, spokes: number) => {
      // The small ones are rounded to a whole number of spokes, or they would jump where the loop joins.
      const a = t * Math.round((ARCH * 6 * spokes) / (TAU * r)) * (TAU / spokes);
      p.line(oval(x, RAIL - r, r), { solid: true, closed: true, w: 1.6 }); p.line(oval(x, RAIL - r, r - 3), { w: 0.8 }); p.lines(along(spokes, (k): Pt[] => [[x, RAIL - r], [x + Math.cos(a + k * TAU) * (r - 3), RAIL - r + Math.sin(a + k * TAU) * (r - 3)]]), { w: 0.9 });
      p.dot(x, RAIL - r, 2);
    };
    // Carriages.
    for (const x of [-22, 146]) {
      for (const w of [16, 40, 112, 136]) wheel(x + w, 8.5, 6);
      p.line([[x + 150, y - 15], [x + 170, y - 15]], { w: 2 });
      p.line([[x, y - 14], [x, y - 62], ...curve([[x + 2, y - 68], [x + 76, y - 72], [x + 150, y - 68]]), [x + 152, y - 62], [x + 152, y - 14]], { solid: true, closed: true, w: 1.6 });
      p.line([[x, y - 60], [x + 152, y - 60]], { w: 0.9 }); p.line([[x, y - 28], [x + 152, y - 28]], { w: 0.9 });
      p.hatch(box(x + 1, y - 28, x + 151, y - 14), { gap: 3, angle: 90, w: 0.7 });
      for (let i = 0; i < 6; i++) { const w = box(x + 9 + i * 24, y - 54, x + 25 + i * 24, y - 36); p.line(w, { closed: true, pen: 1, w: 1.4 }); p.hatch(w, { pen: 1, gap: 3, angle: 0, w: 0.9 }); }
    }
    // Tender and engine.
    for (const w of [330, 356]) wheel(w, 9, 6);
    p.line([[314, y - 16], [314, y - 52], [322, y - 56], [366, y - 56], [372, y - 50], [372, y - 16]], { solid: true, closed: true, w: 1.6 }); p.hatch(box(315, y - 48, 371, y - 17), { gap: 3.4, angle: 0, w: 0.8 });
    p.line(curve([[318, y - 55], [328, y - 64], [340, y - 60], [352, y - 66], [368, y - 56]]), { w: 1.4 });
    const boiler: Pt[] = [[420, y - 58], ...along(6, (k): Pt => [lerp(420, 510, k), y - 58]), ...oval(510, y - 40, 7, 18, -Math.PI / 2, Math.PI / 2), [420, y - 22]];
    p.line(boiler, { solid: true, closed: true, w: 1.7 });
    for (let i = 0; i < 7; i++) p.line([[420, y - 26 - i * i * 0.28 - i], [512, y - 26 - i * i * 0.28 - i]], { w: 0.9 });
    for (const x of [440, 466, 492]) p.line([[x, y - 58], [x, y - 22]], { w: 1.1 });
    p.line([[490, y - 58], [488, y - 76], [484, y - 84], [510, y - 84], [506, y - 76], [504, y - 58]], { solid: true, closed: true, w: 1.6 });
    p.line([[446, y - 58], ...oval(454, y - 62, 8, 9, Math.PI, TAU), [462, y - 58]], { solid: true, w: 1.5 }); p.line([[470, y - 58], ...oval(475, y - 60, 5, 6, Math.PI, TAU), [480, y - 58]], { solid: true, w: 1.4 });
    p.line([[384, y - 14], [384, y - 72], [424, y - 72], [424, y - 14]], { solid: true, closed: true, w: 1.6 }); p.line(curve([[378, y - 72], [404, y - 79], [430, y - 72]]), { solid: true, closed: true, w: 1.6 });
    const cab = box(392, y - 64, 416, y - 44); p.line(cab, { closed: true, pen: 1, w: 1.5 }); p.hatch(cab, { pen: 1, gap: 3, angle: 0, w: 1 }); p.hatch(box(385, y - 38, 423, y - 15), { gap: 3, angle: 60, w: 0.8 });
    p.line(box(380, y - 23, 524, y - 18), { solid: true, closed: true, w: 1.4 });
    p.line([[524, y - 18], [540, RAIL - 2], [512, RAIL - 2]], { solid: true, w: 1.5 }); for (const k of [0.25, 0.5, 0.75]) p.line([[518 + k * 3, y - 16], [512 + k * 28, RAIL - 2]], { w: 0.9 });
    p.line(oval(520, y - 52, 5, 6), { solid: true, closed: true, pen: 1, w: 1.5 }); for (const v of [-0.16, 0, 0.16]) p.line([[530, y - 52 + v * 20], [610, y - 52 + v * 190]], { pen: 1, w: 0.8 });
    for (const x of [404, 441, 478]) wheel(x, R, 10);
    wheel(507, 8.5, 6);
    const a = gone / R, rod = (x: number): Pt => [x + Math.cos(a) * 9, RAIL - R + Math.sin(a) * 9];
    p.line([rod(404), rod(478)], { w: 3 }); p.line([rod(441), [500, RAIL - R]], { w: 2 });
    p.line(box(492, RAIL - 25, 516, RAIL - 12), { solid: true, closed: true, w: 1.5 });
    for (const x of [404, 441, 478]) p.line(oval(...rod(x), 2.6), { solid: true, closed: true, w: 1.3 });
  },
};
