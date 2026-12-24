import { along, curve, ease, lerp, oval, random, TAU, type Effect, type Pt } from '@/lib/pen';

const threads = (() => { const r = random(8); return along(10, (k) => ({ a: k * (Math.PI / 2), len: 262 + r() * 90 })); })();

export const spider: Effect = {
  id: 'spider', title: 'Spider', family: 'Nature', note: 'Lets itself down, thinks again, climbs back.',
  seconds: 10, size: [400, 300], still: 0.4,
  draw(p, t) {
    const pull = Math.sin(t * TAU * 2) * 0.004;
    const at = (i: number, r: number): Pt => { const { a } = threads[i], b = a + pull * (r / 40) * Math.sin(a * 2); return [6 + Math.cos(b) * r, 6 + Math.sin(b) * r]; };
    // The web, hung in the corner.
    threads.forEach(({ len }, i) => p.line([at(i, 0), at(i, len)], { w: 0.9 }));
    for (let ring = 1; ring <= 13; ring++) for (let i = 0; i < 10; i++) {
      const r = 14 + ring * 15.5 + ((i * 7 + ring * 5) % 5) - 2, q = 14 + ring * 15.5 + (((i + 1) * 7 + ring * 5) % 5) - 2;
      const [a, b] = [at(i, r), at(i + 1, q)], sag = 1 - (0.3 * Math.hypot(a[0] - b[0], a[1] - b[1])) / r;
      const c: Pt = [((a[0] + b[0]) / 2 - 6) * sag + 6, ((a[1] + b[1]) / 2 - 6) * sag + 6];
      p.line(along(8, (k): Pt => [lerp(lerp(a[0], c[0], k), lerp(c[0], b[0], k), k), lerp(lerp(a[1], c[1], k), lerp(c[1], b[1], k), k)]), { w: 0.75 });
    }
    // Down fast, a pause, then up hand over hand.
    const down = ease(t, 0.04, 0.3) - ease(t, 0.52, 0.94), climb = t > 0.52 && t < 0.94 ? 1 : 0.18;
    const y = lerp(84, 196, down) + Math.sin(t * TAU * 5) * 1.6, x = 292 + Math.sin(t * TAU * 2) * lerp(1, 7, down);
    p.line(curve([[292, -4], [292 + (x - 292) * 0.4, y * 0.5], [x, y - 26]]), { w: 0.9 });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const step = Math.sin(t * TAU * 20 + i * 1.9 + (s > 0 ? Math.PI : 0)) * 5 * climb, up = i < 2 ? -1 : 1;
      const knee: Pt = [x + s * (30 + (i % 3) * 5), y - 12 + up * (i === 0 || i === 3 ? 26 : 9) - 6 + step];
      const foot: Pt = [x + s * (24 + (i === 1 || i === 2 ? 30 : 8)), y - 8 + up * (i === 0 || i === 3 ? 58 : 27) + step * 1.6];
      p.line(curve([[x + s * 5, y - 10 + i * 3], knee, foot]), { w: 1.8 });
    }
    const belly = curve([[x, y - 6], [x + 17, y + 6], [x + 19, y + 24], [x, y + 40], [x - 19, y + 24], [x - 17, y + 6]], true);
    p.line(belly, { solid: true, closed: true, w: 1.7 });
    p.hatch(belly, { gap: 3, angle: 90, w: 0.8 });
    const mark = curve([[x, y + 6], [x + 8, y + 13], [x + 2, y + 19], [x + 8, y + 27], [x, y + 32], [x - 8, y + 27], [x - 2, y + 19], [x - 8, y + 13]], true);
    p.line(mark, { solid: true, closed: true, pen: 1, w: 1.4 });
    p.hatch(mark, { pen: 1, gap: 2, angle: 0, w: 1.2 });
    p.line(oval(x, y - 13, 10, 11), { solid: true, closed: true, w: 1.7 });
    for (const s of [-1, 1]) { p.dot(x + s * 3.4, y - 18, 1.7); p.dot(x + s * 6.6, y - 15, 1.1); p.line(curve([[x + s * 3, y - 23], [x + s * 6, y - 29], [x + s * 2, y - 31]]), { w: 1.4 }); }
  },
};
