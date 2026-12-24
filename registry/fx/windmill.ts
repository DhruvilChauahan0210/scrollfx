import { along, curve, lerp, move, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const windmill: Effect = {
  id: 'windmill', title: 'Windmill', family: 'Places', note: 'The barley leans the way the wind goes.',
  seconds: 9, size: [400, 300], still: 0.06,
  draw(p, t) {
    const cloud = (x: number, y: number, s: number) => p.line(curve(([[-34, 0], [-30, -9], [-16, -11], [-8, -21], [8, -20], [14, -11], [28, -10], [35, 0]] as Pt[]).map(([a, b]): Pt => [x + a * s, y + b * s])), { closed: true, w: 1.1 });
    for (const [x, y, s] of [[60, 74, 1], [300, 52, 1.2], [440, 104, 0.7]] as const) cloud(((x + t * 500) % 500) - 50, y, s);
    p.line(curve([[-10, 232], [70, 216], [170, 226], [290, 210], [410, 224]]), { w: 1.2 });
    // Tower: brick rows that follow its curve.
    const [X, TOP, BASE] = [186, 122, 252], half = (y: number) => lerp(24, 42, ((y - TOP) / (BASE - TOP)) ** 1.25);
    const ys = along(24, (k) => lerp(TOP, BASE, k)), tower: Pt[] = [...ys.map((y): Pt => [X - half(y), y]), ...ys.map((y): Pt => [X + half(y), y]).reverse()];
    p.line(tower, { solid: true, closed: true, w: 1.7 });
    p.inside(tower, () => {
      for (let i = 0; i < 17; i++) { const y = TOP + 5 + i * 8, h = half(y); p.line(curve([[X - h, y], [X, y + 3], [X + h, y]]), { w: 0.6 }); for (let j = 0; j < 9; j++) { const u = -0.95 + ((j + (i % 2) / 2) / 8) * 1.9, d = (v: number): Pt => [X + v * h, y + 3 * (1 - v * v)]; if (u > 0.15 || (j * 5 + i * 3) % 7 < 2) p.line([d(u), [d(u)[0], d(u)[1] + 8]], { w: 0.8 }); } }
      p.hatch([[X + 18, TOP], [X + 50, TOP], [X + 50, BASE], [X + 26, BASE]], { gap: 3, angle: 88, w: 0.8 });
    });
    const door: Pt[] = [[X - 10, BASE], [X - 10, BASE - 20], ...oval(X, BASE - 20, 10, 11, Math.PI, TAU), [X + 10, BASE]]; p.line(door, { solid: true, closed: true, w: 1.4 }); p.hatch(door, { gap: 3.6, angle: 90, w: 0.8 });
    for (const y of [168, 200]) { const w: Pt[] = [[X - 6, y + 8], [X - 6, y - 3], ...oval(X, y - 3, 6, 6, Math.PI, TAU), [X + 6, y + 8]]; p.line(w, { solid: true, closed: true, w: 1.2 }); p.line([[X, y - 9], [X, y + 8]], { w: 0.8 }); }
    const deck: Pt[] = [[X - 46, 214], [X + 46, 214], [X + 46, 219], [X - 46, 219]]; p.line(deck, { solid: true, closed: true, w: 1.4 }); p.line([[X - 46, 203], [X + 46, 203]], { w: 1.1 }); for (let i = 0; i <= 8; i++) p.line([[X - 46 + i * 11.5, 203], [X - 46 + i * 11.5, 214]], { w: 0.9 });
    const cap = curve([[X - 28, TOP + 1], [X - 25, TOP - 18], [X, TOP - 32], [X + 25, TOP - 18], [X + 28, TOP + 1]]); p.line(cap, { solid: true, closed: true, w: 1.7 }); p.inside(cap, () => { for (let i = -4; i <= 4; i++) p.line(curve([[X, TOP - 34], [X + i * 5, TOP - 18], [X + i * 7, TOP + 2]]), { w: 0.9 }); });
    // The sails: a quarter turn brings back the same picture.
    const [hx, hy] = [X, TOP - 11];
    for (let i = 0; i < 4; i++) {
      const a = t * TAU + (i / 4) * TAU, put = (pts: Pt[]) => move(pts, hx, hy, a), sail: Pt[] = [[20, 2], [104, 2], [104, 23], [20, 19]];
      p.line(put(sail), { solid: true, closed: true, pen: 1, w: 1.5 });
      p.inside(put(sail), () => { for (let j = 1; j < 10; j++) p.line(put([[20 + j * 8.4, 0], [20 + j * 8.4, 24]]), { pen: 1, w: 1 }); for (const k of [8.5, 15]) p.line(put([[20, k], [104, k + 1]]), { pen: 1, w: 1 }); });
      p.line(put([[0, -1.8], [110, -1], [110, 1.6], [0, 1.8]]), { solid: true, closed: true, w: 1.4 });
    }
    p.line(oval(hx, hy, 6.5), { solid: true, closed: true, w: 1.6 }); p.dot(hx, hy, 2);
    // Barley.
    const ground = (x: number) => 258 - Math.sin(x * 0.012) * 5;
    p.line([...along(40, (k): Pt => [k * 400, ground(k * 400)]), [400, 304], [0, 304]], { solid: true, w: 0.01 });
    const stalks: Pt[][] = [], ears: Pt[][] = [];
    for (let i = 0; i < 190; i++) {
      const x = (i * 61.8) % 404, row = i / 190, y = ground(x) + 6 + row * 38, h = 13 + row * 14, bend = 3 + (Math.sin(x * 0.035 - t * TAU * 3 + row) * 0.5 + 0.5) * h * 0.55;
      stalks.push(curve([[x, y], [x + bend * 0.25, y - h * 0.6], [x + bend, y - h]], false, 5)); ears.push([[x + bend * 0.8, y - h * 0.86], [x + bend * 1.25, y - h * 1.1]]);
    }
    p.lines(stalks, { w: 0.75 });
    p.lines(ears, { w: 1.6 });
  },
};
