import { along, move, oval, random, TAU, type Effect, type Pt } from '@/lib/pen';

const stars = (() => { const r = random(5); return Array.from({ length: 34 }, () => ({ x: r() * 400, y: r() * 300, s: r(), big: r() > 0.72 })); })();
export const saturn: Effect = {
  id: 'saturn', title: 'Saturn', family: 'Sky', note: 'The moon goes behind, and comes back in front.',
  seconds: 10, size: [400, 300], still: 0.08,
  draw(p, t) {
    const R = 66, tilt = -0.32, flat = 0.27, cx = 200, cy = 150;
    for (const s of stars) {
      const v = 1.2 + Math.sin((t * 2 + s.s) * TAU) * 1;
      if (s.big) { p.line([[s.x - v * 2.2, s.y], [s.x + v * 2.2, s.y]], { w: 0.8 }); p.line([[s.x, s.y - v * 2.2], [s.x, s.y + v * 2.2]], { w: 0.8 }); }
      else p.dot(s.x, s.y, 0.8);
    }
    const ring = (r: number, a: number, b: number) => oval(cx, cy, r, r * flat, a, b, tilt);
    const rings = [88, 92, 95, 98, 101, 104, 107, 116, 119.5, 123, 126.5, 130, 133.5, 137];
    const half = (a: number, b: number) => {
      p.erase([...ring(86, a, b), ...ring(139, a, b).reverse()]);
      rings.forEach((r, i) => p.line(ring(r, a, b), { w: i === 0 || i === 6 || i === 7 || i === 13 ? 1.5 : 0.8 }));
    };
    const m = t * TAU + 0.6, orbit = 172, mx = cx + Math.cos(m) * orbit, my = cy + Math.sin(m) * orbit * 0.3, back = Math.sin(m) < 0;
    const moon = () => {
      const o = move(oval(0, 0, 12 + Math.sin(m) * 2.4), cx + (mx - cx) * Math.cos(tilt * 0.6) - (my - cy) * Math.sin(tilt * 0.6), cy + (mx - cx) * Math.sin(tilt * 0.6) + (my - cy) * Math.cos(tilt * 0.6));
      p.line(o, { solid: true, closed: true, pen: 1, w: 1.6 });
      p.hatch(o, { pen: 1, gap: 2.8, angle: 58 });
    };
    if (back) moon();
    half(Math.PI, TAU);
    const ball = oval(cx, cy, R);
    p.line(ball, { solid: true, closed: true, w: 1.6 });
    p.inside(ball, () => {
      // Bands of cloud, and storms that ride on them.
      for (let i = -14; i <= 14; i++) {
        const v = i / 14.6, r = Math.sqrt(1 - v * v) * R, y = v * R * 0.96;
        const band = along(50, (k): Pt => { const a = k * Math.PI; return [-Math.cos(a) * r, y + Math.sin(a) * r * 0.2 + Math.sin(a * 5 - t * TAU * (1 + (Math.abs(i) % 2)) + i * 1.4) * (i % 4 === 0 ? 1.4 : 0.5)]; });
        p.line(move(band, cx, cy, tilt), { w: i % 4 === 0 ? 1.3 : 0.7 });
      }
      const shade = [...oval(cx, cy, R + 2, R + 2, -0.75, 1.75), ...oval(cx - 17, cy - 15, R + 2, R + 2, -0.55, 1.6).reverse()];
      p.hatch(shade, { gap: 3, angle: -48, w: 0.8 });
    });
    half(0, Math.PI);
    if (!back) moon();
  },
};
