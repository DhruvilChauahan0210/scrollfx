import { along, curve, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const candle: Effect = {
  id: 'candle', title: 'Candle', family: 'Things', note: 'Somebody has just opened a door.',
  seconds: 7, size: [400, 300], still: 0.1,
  draw(p, t) {
    const draught = Math.exp(-(((t - 0.55) / 0.1) ** 2)), [x, y] = [190, 112];
    // Rings of light, broken like a dashed line.
    for (let i = 0; i < 4; i++) {
      const r = 46 + i * 11.5 + Math.sin(t * TAU * 5 + i) * 1.6 - draught * 10;
      for (let j = 0; j < 40 + i * 14; j++) { const a = (j / (40 + i * 14)) * TAU + (i % 2 ? 1 : -1) * t * (TAU / (40 + i * 14)) * 3; if (Math.sin(a) < 0.72) p.line(oval(x + draught * 6, y - 26, r, r, a, a + 0.07), { pen: 1, w: 1.1 - i * 0.2 }); }
    }
    // The dish, its ring, and the candle.
    p.line(oval(292, 238, 19, 17), { w: 1.6 }); p.line(oval(292, 238, 12, 10.5), { w: 1.4 });
    const dish: Pt[] = [...oval(x, 240, 88, 15, Math.PI, TAU), ...curve([[x + 88, 240], [x + 62, 262], [x + 34, 270], [x - 34, 270], [x - 62, 262], [x - 88, 240]])];
    p.line(dish, { solid: true, closed: true, w: 1.6 });
    p.line(oval(x, 240, 88, 15), { solid: true, closed: true, w: 1.6 }); p.line(oval(x, 241, 74, 11), { w: 0.8 });
    p.inside(dish, () => p.hatch([[x + 18, 250], [x + 90, 238], [x + 70, 272], [x + 8, 272]], { gap: 3.4, angle: 60, w: 0.8 }));
    p.line([...oval(x, 236, 33, 6, 0, Math.PI), [x - 31, 224], ...oval(x, 224, 31, 5, Math.PI, 0), [x + 33, 236]], { solid: true, closed: true, w: 1.5 });
    const side = [...oval(x, 122, 23, 5, Math.PI, TAU), ...oval(x, 226, 25, 5, 0, Math.PI)];
    p.line(side, { solid: true, closed: true, w: 1.7 });
    p.inside(side, () => p.hatch([[x + 7, 116], [x + 26, 116], [x + 26, 234], [x + 5, 234]].map(([a, b]): Pt => [Math.min(a, x + 23 + (b - 122) * 0.019), Math.min(b, 230)]), { gap: 3.2, angle: 82, w: 0.8 }));
    p.line(oval(x, 122, 23, 5), { solid: true, closed: true, w: 1.4 });
    // Wax running down, slowly.
    for (const [dx, len, w, lag] of [[-19, 46, 4.4, 0], [-7, 26, 3.6, 0.4], [14, 60, 4.6, 0.7]] as const) {
      const grow = len + Math.sin((t + lag) * TAU) * 5;
      p.line([[x + dx - w, 125], ...along(4, (k): Pt => [x + dx - w * (1 - k * 0.2), 125 + grow * k]), ...oval(x + dx, 125 + grow, w * 1.15, w * 1.5, Math.PI, 0), [x + dx + w, 125]], { solid: true, w: 1.3 });
    }
    // Wick and flame.
    const lean = (s: number) => (Math.sin(t * TAU * 6 - s * 3) * 3 + Math.sin(t * TAU * 11 - s * 5) * 1.6) * s ** 1.5 + draught * (34 * s ** 1.4 + Math.sin(t * TAU * 22 - s * 6) * 5 * s);
    const tall = 70 * (1 - draught * 0.36) * (1 + 0.03 * Math.sin(t * TAU * 9));
    p.line(curve([[x, 122], [x + 1, 113], [x + 3 + draught * 2, 106]]), { w: 2.4 });
    const flame = (size: number): Pt[] => {
      const e = (s: number, v: number): Pt => [x + 1 + lean(s * size) + v * 17 * size * Math.sin(Math.PI * Math.min(1, s * 0.94 + 0.06) ** 0.62) * (1 - s) ** 0.35, 114 - s * tall * size];
      return [...along(30, (s) => e(s, -1)), ...along(30, (s) => e(1 - s, 1))];
    };
    p.line(flame(1), { solid: true, closed: true, pen: 1, w: 1.8 });
    for (const k of [0.82, 0.63, 0.44]) p.line(flame(k), { closed: true, pen: 1, w: 1.1 });
    p.line(curve([[x, 122], [x + 1, 113], [x + 3 + draught * 2, 104]]), { w: 2.4 });
    p.line([[24, 271], [376, 271]], { w: 1.3 });
  },
};
