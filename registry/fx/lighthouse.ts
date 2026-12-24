import { along, curve, lerp, oval, random, TAU, type Effect, type Pt } from '@/lib/pen';

const stars = (() => { const r = random(12); return Array.from({ length: 34 }, () => [r() * 400, r() * 150, r()] as const); })();

export const lighthouse: Effect = {
  id: 'lighthouse', title: 'Lighthouse', family: 'Places', note: 'The beam goes round behind the tower and out again.',
  seconds: 8, size: [400, 300], still: 0.04,
  draw(p, t) {
    const [X, LY] = [214, 78], a = t * TAU;
    for (const [x, y, v] of stars) { const s = 1 + Math.sin(t * TAU * 3 + v * 20) * 0.5; if (v > 0.8) { p.line([[x - 3 * s, y], [x + 3 * s, y]], { w: 0.8 }); p.line([[x, y - 3 * s], [x, y + 3 * s]], { w: 0.8 }); } else p.dot(x, y, 0.8 + v * 0.4); }
    const beam = (b: number) => {
      const reach = Math.cos(b), near = Math.sin(b), wide = 1 - Math.abs(reach), len = Math.sign(reach) * (240 + 200 * Math.abs(reach)), spread = 26 + wide ** 2 * 150, w = Math.min(1, Math.abs(reach) * 3.2);
      if (w < 0.06) return;
      const cone: Pt[] = [[X, LY - 6], [X + len, LY - 6 - spread + near * 26], [X + len, LY + 6 + spread + near * 26], [X, LY + 6]];
      p.erase(cone);
      for (let i = 0; i <= 12; i++) { const v = (i / 12) * 2 - 1; p.line([[X, LY + v * 6], [X + len, LY + v * (6 + spread) + near * 26]], { pen: 1, w: (i % 12 ? 0.8 : 1.3) * w }); }
    };
    const both = [a, a + Math.PI];
    both.filter((b) => Math.sin(b) <= 0).forEach(beam);
    // Sea, and the rock it breaks on.
    p.line([[-4, 214], [404, 214], [404, 304], [-4, 304]], { solid: true, w: 0.01 });
    for (let r = 0; r < 11; r++) p.line(along(90, (k): Pt => [k * 400, 214 + r * r * 0.55 + r * 2.4 + Math.sin(k * (46 - r * 2.6) + r * 2 + t * TAU * (r % 2 ? 2 : -2)) * (0.5 + r * 0.32)]), { w: 0.7 + r * 0.06 });
    const rock = curve([[96, 262], [118, 238], [150, 232], [166, 214], [196, 206], [240, 206], [262, 216], [276, 234], [312, 242], [334, 264], [280, 276], [214, 279], [140, 274]], true);
    p.line(rock, { solid: true, closed: true, w: 1.7 });
    p.inside(rock, () => { p.hatch([[236, 200], [340, 236], [340, 280], [220, 280]], { gap: 3.4, angle: 58, w: 0.8 }); for (const s of [[[150, 233], [160, 246], [152, 262]], [[190, 210], [196, 232], [186, 250], [192, 274]], [[118, 240], [128, 252], [122, 270]], [[262, 217], [254, 234], [262, 252]]] as Pt[][]) p.line(s, { w: 1.2 }); });
    for (let i = 0; i < 7; i++) { const x = 92 + i * 40, s = Math.sin(t * TAU * 2 + i * 1.4); p.line(curve([[x - 16, 274 + s * 2], [x - 6, 268 - s * 3], [x + 4, 272], [x + 14, 267 + s * 3], [x + 24, 273]]), { w: 1.2 }); }
    // The tower.
    const half = (y: number) => lerp(15, 26, (y - 100) / 108) - Math.sin(((y - 100) / 108) * Math.PI) * 2, ring = (y: number, v = 1): Pt[] => oval(X, y, half(y) * v, 5 * v, 0, Math.PI);
    const tower: Pt[] = [...along(20, (k): Pt => [X - half(100 + k * 108), 100 + k * 108]), ...ring(208).reverse(), ...along(20, (k): Pt => [X + half(208 - k * 108), 208 - k * 108])];
    p.line(tower, { solid: true, closed: true, w: 1.7 });
    for (let i = 0; i < 2; i++) { const [y0, y1] = [118 + i * 44, 140 + i * 44], band: Pt[] = [...ring(y0), ...ring(y1).reverse()]; p.line(band, { closed: true, pen: 1, w: 1.4 }); p.hatch(band, { pen: 1, gap: 2.7, angle: 90, w: 1.1 }); }
    p.inside(tower, () => p.hatch([[X + 9, 96], [X + 30, 96], [X + 30, 216], [X + 12, 216]], { gap: 3, angle: 88, w: 0.8 }));
    p.line([[X - 5, 208], [X - 5, 196], ...oval(X, 196, 5, 6, Math.PI, TAU), [X + 5, 208]], { solid: true, w: 1.3 });
    p.line([[X - 21, 95], [X + 21, 95], [X + 17, 101], [X - 17, 101]], { solid: true, closed: true, w: 1.5 }); p.line([[X - 21, 86], [X + 21, 86]], { w: 1 }); for (let i = 0; i <= 8; i++) p.line([[X - 21 + i * 5.25, 86], [X - 21 + i * 5.25, 95]], { w: 0.8 });
    p.line([[X - 11, 95], [X - 11, 66], [X + 11, 66], [X + 11, 95]], { solid: true, w: 1.5 });
    both.filter((b) => Math.sin(b) > 0).forEach(beam);
    const flash = Math.max(Math.sin(a), Math.sin(a + Math.PI)) ** 24;
    p.line(oval(X, LY, 5 + flash * 4), { solid: true, closed: true, pen: 1, w: 1.6 }); for (let i = 0; i < 16; i++) { const b = (i / 16) * TAU; p.line([[X + Math.cos(b) * 11, LY + Math.sin(b) * 11], [X + Math.cos(b) * (11 + flash * 24), LY + Math.sin(b) * (11 + flash * 24)]], { pen: 1, w: 1.3 * flash }); }
    for (const x of [-11, 0, 11]) p.line([[X + x, 66], [X + x, 95]], { w: 1.1 });
    const roof = curve([[X - 15, 66], [X - 10, 56], [X, 49], [X + 10, 56], [X + 15, 66]]); p.line(roof, { solid: true, closed: true, w: 1.6 }); p.hatch(roof, { gap: 3, angle: 90, w: 0.8 }); p.line([[X, 49], [X, 38]], { w: 1.4 }); p.dot(X, 37, 2.2);
  },
};
