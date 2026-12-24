import { along, oval, TAU, type Effect, type Pt } from '@/lib/pen';

/** One slow pulse after another. */
export const jellyfish: Effect = {
  id: 'jellyfish', title: 'Jellyfish', family: 'Water', note: 'The bell squeezes, the arms follow late.',
  seconds: 8, size: [400, 300], still: 0.2,
  draw(p, t) {
    const beat = (lag: number) => { const k = (t * 3 - lag + 9) % 1; return k < 0.32 ? Math.sin((k / 0.32) * (Math.PI / 2)) : Math.cos(((k - 0.32) / 0.68) * (Math.PI / 2)) ** 1.4; };
    const s = beat(0), cx = 200 + Math.sin(t * TAU) * 10, cy = 104 - Math.sin(t * TAU * 3 - 1.2) * 7;
    const W = 74 - s * 17, H = 62 + s * 9;
    const rimAt = (a: number): Pt => [cx + Math.cos(a) * W, cy + Math.sin(a) * (11 + s * 3)];
    const strand = (x0: number, y0: number, len: number, amp: number, lag: number) => along(40, (k): Pt => [
      x0 + (x0 - cx) * k * (0.12 - beat(k * 0.5) * 0.3) + Math.sin(t * TAU * 3 - k * 6.5 + lag) * amp * k ** 0.8 + Math.sin(t * TAU + lag * 2) * 8 * k,
      y0 + k * len * (1 - beat(k * 0.45) * 0.09),
    ]);
    for (let i = 0; i < 9; i++) {
      const k = (t * (1 + (i % 2)) + i * 0.37) % 1, x = 40 + ((i * 97) % 320);
      p.line(oval(x + Math.sin(k * 9 + i) * 4, 312 - k * 330, 1.5 + (i % 3) * 1.3), { w: 0.9 });
    }
    // Far tentacles, the ruffled arms, then the near ones.
    for (let i = 0; i < 9; i++) { const [x, y] = rimAt(Math.PI + ((i + 0.5) / 9) * Math.PI); p.line(strand(x, y, 104 + ((i * 37) % 46), 7, i * 1.7), { w: 0.7 }); }
    for (let a = 0; a < 4; a++) {
      const mid = strand(cx + (a - 1.5) * 15, cy + 2, 112 + (a % 2) * 26, 11, a * 1.3);
      const frill = (v: number) => mid.map(([x, y], i): Pt => { const k = i / 40; return [x + v * (8 * (1 - k) ** 0.7 + 1) * (1 + 0.45 * Math.sin(k * 44 + v * a + t * TAU * 3)), y]; });
      p.line([...frill(-1), ...frill(1).reverse()], { solid: true, w: 0.01 });
      for (const v of [-1, -0.35, 0.35, 1]) p.line(frill(v), { pen: 1, w: Math.abs(v) === 1 ? 1.2 : 0.8 });
    }
    const dome = along(48, (k): Pt => { const a = Math.PI + k * Math.PI; return [cx + Math.cos(a) * W * (1 + 0.05 * Math.sin(k * Math.PI)), cy + Math.sin(a) * H]; });
    const lip = along(96, (k): Pt => { const a = k * Math.PI, [x, y] = rimAt(a); return [x, y + Math.abs(Math.sin(k * Math.PI * 9)) * 5]; });
    const bell = [...dome, ...lip];
    p.line(bell, { solid: true, closed: true, w: 1.6 });
    p.inside(bell, () => {
      for (let i = 1; i < 18; i++) {
        const u = Math.cos(Math.PI * (i / 18));
        p.line(along(24, (k): Pt => [cx + u * W * Math.sin((k * Math.PI) / 2), cy - H * Math.cos((k * Math.PI) / 2) + k * k * 11 * Math.sqrt(1 - u * u)]), { w: 0.75, from: i % 2 ? 0.3 : 0.08 });
      }
      for (const k of [-1, 1]) for (const v of [0, 1]) p.line(oval(cx + k * (13 + v * 20), cy - 27 + v * 5, 8 - v, 6.4 - v), { pen: 1, w: 1.2 });
    });
    p.line(along(60, (k) => rimAt(Math.PI + k * Math.PI)), { w: 0.8 });
    for (let i = 0; i < 8; i++) { const [x, y] = rimAt(((i + 0.5) / 8) * Math.PI); p.line(strand(x, y + 4, 128 + ((i * 53) % 54), 8, i * 2.1 + 1), { w: 0.9 }); }
  },
};
