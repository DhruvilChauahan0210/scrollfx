import { clamp, curve, ease, lerp, move, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const hourglass: Effect = {
  id: 'hourglass', title: 'Hourglass', family: 'Things', note: 'Runs out, turns over, starts again.',
  seconds: 12, size: [400, 300], still: 0.4,
  draw(p, t) {
    const run = clamp(t / 0.8), flip = ease(t, 0.86, 1), turn = flip * Math.PI;
    const put = (pts: Pt[]) => move(pts, 200, 150, turn);
    const half = (y: number) => 3.5 + 50 * Math.sin((Math.min(1, Math.abs(y) / 62) * Math.PI) / 2) ** 1.7;
    const wall = (a: number, b: number): Pt[] => { const out: Pt[] = []; for (let i = 0; i <= 40; i++) { const y = lerp(a, b, i / 40); out.push([half(y), y]); } return out; };
    const glass = (a: number, b: number) => { const r = wall(a, b); return [...r, ...r.map(([x, y]): Pt => [-x, y]).reverse()]; };
    p.line([[60, 262], [340, 262]], { w: 1.3 });
    // Back posts, then sand, then glass.
    for (const x of [-46, 46]) p.line(put([[x, -94], [x, 94]]), { w: 1 });
    const body = put(glass(-88, 88));
    p.line(body, { solid: true, w: 0.01 });
    const sand = (shape: Pt[], bowl: Pt[], a = 0) => p.inside(put(bowl), () => { p.hatch(put(shape), { pen: 1, gap: 3, angle: a + (turn * 180) / Math.PI, w: 1.1 }); p.line(put(shape), { pen: 1, closed: true, w: 1.3 }); });
    if (run < 1) {
      const level = -74 * (1 - run) ** 0.5, dip = Math.min(16, -level) * Math.min(1, run * 9);
      sand([[-60, level], [-9, level], [0, level + dip], [9, level], [60, level], [60, 0], [-60, 0]], glass(-88, 0));
    }
    if (run > 0) {
      // The pile; turning the glass slides it back to the neck.
      const slide = ease(t, 0.9, 0.99), high = lerp(88 - 74 * run ** 0.6, 0, slide), floor = lerp(89, 74, slide), slope = lerp(20, 0, slide) * Math.min(1, run * 4);
      sand([...curve([[-60, Math.min(floor, high + slope + 4)], [-24, high + slope * 0.7], [0, high], [24, high + slope * 0.7], [60, Math.min(floor, high + slope + 4)]]), [60, floor], [-60, floor]], glass(0, 88));
      if (run < 1) for (let i = 0; i < 16; i++) { const k = (t * 40 + i / 16) % 1, y = k * high; p.line(put([[Math.sin(i * 9) * 1.3, y], [Math.sin(i * 9) * 1.3, y + 3]]), { pen: 1, w: 1.4 }); }
    }
    for (const s of [-1, 1]) {
      p.line(put(wall(-88, 88).map(([x, y]): Pt => [x * s, y])), { w: 1.8 });
      p.line(put(oval(0, s * 88, 53.5, 4)), { w: 0.8 });
      p.line(put(curve([[-s * 40, s * 72], [-s * 41, s * 56], [-s * 34, s * 38]])), { w: 0.9 });
      const plate = put([...curve([[-66, s * 92], [-69, s * 98], [-64, s * 105]]), ...curve([[64, s * 105], [69, s * 98], [66, s * 92]])]);
      p.line(plate, { solid: true, closed: true, w: 1.7 });
      p.inside(plate, () => { for (const y of [96, 101]) p.line(put([[-66, s * y], [66, s * y]]), { w: 0.8 }); });
    }
    for (const x of [-60, 60]) {
      const turned: Pt[] = []; for (let i = 0; i <= 60; i++) { const y = lerp(-92, 92, i / 60); turned.push([3 + 1.7 * Math.cos((i / 60) * TAU * 6) + (Math.abs(y) < 8 ? 2.4 : 0), y]); }
      p.line(put([...turned.map(([w, y]): Pt => [x + w, y]), ...turned.map(([w, y]): Pt => [x - w, y]).reverse()]), { solid: true, closed: true, w: 1.3 });
    }
  },
};
