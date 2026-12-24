import { along, curve, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const octopus: Effect = {
  id: 'octopus', title: 'Octopus', family: 'Water', note: 'Eight arms, and no two of them agree.',
  seconds: 9, size: [400, 300], still: 0.3,
  draw(p, t) {
    const bob = Math.sin(t * TAU) * 5, breath = Math.sin(t * TAU * 3) * 2.4, [X, Y] = [200 + Math.sin(t * TAU + 1) * 5, 128 + bob];
    for (let i = 0; i < 8; i++) { const k = (t * (1 + (i % 2)) + i * 0.37) % 1, x = 34 + ((i * 113) % 332); p.line(oval(x + Math.sin(k * 9 + i) * 4, 312 - k * 330, 1.6 + (i % 3) * 1.3), { w: 0.9 }); }
    // An arm is a direction that keeps changing: a wave runs down it, and the end curls.
    const arm = (i: number, x: number, a0: number, curl: number, len: number, thick: number, far = false) => {
      const n = 44, mid: { x: number; y: number; a: number; r: number }[] = [];
      let [px, py] = [X + x, Y + 14];
      for (let j = 0; j <= n; j++) {
        const k = j / n, a = a0 + Math.sin(t * TAU * 2 - k * 5 + i * 1.9) * 0.5 * k ** 0.6 + curl * k ** 2.4 * (1 + 0.22 * Math.sin(t * TAU + i * 2.3));
        mid.push({ x: px, y: py, a, r: thick * (1 - k) ** 0.8 + 1.1 }); px += Math.cos(a) * (len / n); py += Math.sin(a) * (len / n);
      }
      const side = (s: number) => mid.map(({ x, y, a, r }): Pt => [x - Math.sin(a) * r * s, y + Math.cos(a) * r * s]), shape = [...side(1), ...side(-1).reverse()];
      p.line(shape, { solid: true, w: 1.5 });
      if (far) { p.inside(shape, () => p.lines(mid.filter((_, j) => j % 2 === 0).map(({ x, y, a, r }): Pt[] => [[x - Math.sin(a) * r, y + Math.cos(a) * r], [x + Math.sin(a) * r, y - Math.cos(a) * r]]), { w: 0.7 })); return; }
      // Suckers, on the side it curls towards.
      const s = Math.sign(curl); p.inside(shape, () => p.lines(along(15, (k) => { const m = mid[Math.round(4 + k ** 0.85 * 36)], q = m.r * 0.52; return oval(m.x - Math.sin(m.a) * q * s, m.y + Math.cos(m.a) * q * s, m.r * 0.42, m.r * 0.42, 0, TAU); }), { pen: 1, w: 1.1 }));
      p.line(mid.map(({ x, y, a, r }): Pt => [x + Math.sin(a) * r * 0.45 * s, y - Math.cos(a) * r * 0.45 * s]), { w: 0.7, from: 0.05, to: 0.7 });
    };
    arm(0, -14, 2.7, 3.4, 150, 8, true); arm(1, 14, 0.44, -3.4, 150, 8, true); arm(2, -8, 2.0, 2.6, 160, 8.5, true); arm(3, 8, 1.14, -2.6, 160, 8.5, true);
    // The mantle leans back and fills with water.
    const b = breath, head = curve([[X - 30, Y + 20], [X - 31, Y - 4], [X - 48 - b, Y - 42], [X - 38 - b, Y - 84], [X - 2, Y - 104 - b], [X + 37 + b, Y - 86], [X + 49 + b, Y - 44], [X + 31, Y - 4], [X + 30, Y + 20], [X, Y + 34]], true);
    p.line(head, { solid: true, closed: true, w: 1.7 });
    p.inside(head, () => {
      for (let i = 0; i < 9; i++) p.line(curve([[X + 49 + b - i * 4, Y - 96], [X + 53 + b - i * 5, Y - 48], [X + 33 - i * 3, Y - 6], [X + 32 - i * 3, Y + 22]]), { w: 0.75, from: 0.06 + i * 0.03, to: 0.94 - i * 0.06 });
      p.lines(along(13, (_, i) => { const a = i * 2.4 + 0.6, r = 9.6 * Math.sqrt(i + 0.4); return oval(X - 10 + Math.cos(a) * r, Y - 58 + Math.sin(a) * r, 2 + (i % 3) * 1.2, 1.7 + (i % 3)); }), { pen: 1, w: 1 });
    });
    for (const s of [-1, 1]) {
      const [x, y] = [X + s * 23, Y - 8], shut = Math.max(0, 1 - Math.abs(t - 0.62) / 0.018), look = Math.sin(t * TAU + 0.6) * 3;
      p.line(curve([[x - 14, y + 7], [x - 11, y - 9], [x, y - 14], [x + 11, y - 9], [x + 14, y + 7], [x, y + 12]], true), { solid: true, closed: true, w: 1.5 });
      const eye = oval(x, y, 9, 7.5 * (1 - shut) + 0.4); p.line(eye, { closed: true, w: 1.2 });
      if (shut < 0.6) p.inside(eye, () => p.tone([[x - 6 + look, y - 2.4], [x + 6 + look, y - 2.4], [x + 6 + look, y + 2.4], [x - 6 + look, y + 2.4]], 'dark'));
    }
    arm(4, -20, 2.36, -3.6, 168, 11); arm(5, 20, 0.78, 3.6, 168, 11); arm(6, -8, 1.86, 3.1, 152, 11.5); arm(7, 9, 1.3, -3.2, 158, 11.5);
    p.line(curve([[X - 27, Y + 10], [X - 12, Y + 19], [X, Y + 17], [X + 12, Y + 19], [X + 27, Y + 10]]), { w: 1.1 });
  },
};
