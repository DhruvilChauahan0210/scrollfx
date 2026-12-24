import { along, curve, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const coffee: Effect = {
  id: 'coffee', title: 'Fresh coffee', family: 'Things', note: 'Steam that folds over itself.',
  seconds: 7, size: [400, 300], still: 0.4,
  draw(p, t) {
    const cx = 192;
    for (let r = 0; r < 3; r++) {
      const x0 = cx + (r - 1) * 32, top = 128 + (r % 2) * 14, phase = r * 2.2;
      for (let i = 0; i < 7; i++) {
        const v = i / 6 - 0.5;
        const strand = along(60, (k): Pt => {
          const bend = Math.sin(k * 5.6 - t * TAU * 2 + phase) * 13 * k ** 0.7 + Math.sin(k * 3 - t * TAU + phase * 2) * 12 * k;
          const width = 17 * Math.sin(k * Math.PI) ** 0.6 * Math.cos(k * 7 - t * TAU * 2 + phase);
          return [x0 + bend + v * width, 150 - k * top];
        });
        const lag = 0.05 * Math.abs(v);
        p.line(strand, { w: 0.95, from: 0.03 + lag, to: 0.94 - lag * 2 - 0.06 * Math.sin(t * TAU * 2 + r * 2) });
      }
    }
    // Saucer, handle, cup.
    p.line(oval(cx, 262, 116, 21), { solid: true, closed: true, w: 1.5 });
    p.line(oval(cx, 260, 104, 17), { w: 0.8 });
    p.line(oval(cx, 268, 116, 21, 0.12, Math.PI - 0.12), { w: 1.1 });
    p.hatch([...oval(cx, 261, 98, 15, 0.1, 1.45), ...oval(cx, 255, 66, 8, 0.1, 1.45).reverse()], { gap: 3.2, angle: -30, w: 0.7 });
    const inner = curve([[262, 180], [286, 175], [294, 188], [282, 205], [250, 214]]);
    p.line([...curve([[262, 164], [298, 157], [312, 186], [294, 220], [246, 230]]), ...inner.reverse()], { solid: true, closed: true, w: 1.5 });
    const body: Pt[] = [...oval(cx, 156, 76, 15, 0, Math.PI).reverse(), ...curve([[cx + 76, 156], [cx + 71, 196], [cx + 55, 232], [cx + 34, 254]]), ...oval(cx, 254, 34, 6, 0, Math.PI), ...curve([[cx - 34, 254], [cx - 55, 232], [cx - 71, 196], [cx - 76, 156]])];
    p.line(body, { solid: true, closed: true, w: 1.6 });
    p.inside(body, () => {
      p.hatch([[cx + 26, 160], [cx + 80, 150], [cx + 80, 262], [cx + 6, 262]], { gap: 3.8, angle: 100, w: 0.8 });
      for (let i = 0; i < 5; i++) p.line(oval(cx, 178 + i * 4.4, 76 - i * 1.4, 15, 0, Math.PI), { pen: 1, w: 1.8 });
    });
    const rim = oval(cx, 156, 76, 15);
    p.line(rim, { solid: true, closed: true, w: 1.6 });
    const drink = oval(cx, 159, 69, 11.4);
    p.inside(rim, () => { p.line(drink, { closed: true }); p.hatch(drink, { gap: 2.4, angle: 0, w: 0.9 }); });
  },
};
