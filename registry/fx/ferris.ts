import { along, curve, move, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const ferris: Effect = {
  id: 'ferris', title: 'Ferris wheel', family: 'Places', note: 'The best view is always one cabin further up.',
  seconds: 12, size: [400, 300], still: 0.04,
  draw(p, t) {
    // A third of a turn: red cabins land on red cabins.
    const [X, Y, R, N] = [200, 134, 106, 12], turn = (t * TAU) / 3, at = (a: number, r: number, dx = 0): Pt => [X + dx + Math.cos(a) * r, Y + Math.sin(a) * r], GROUND = 280;
    // Behind: a tent, a big top, bunting.
    const tent = (x: number, w: number, h: number, pen: 0 | 1) => { const top: Pt = [x, GROUND - h], wall = GROUND - h * 0.5, roof: Pt[] = [top, [x + w, wall], [x - w, wall]]; p.line([[x - w * 0.9, wall], [x - w * 0.9, GROUND], [x + w * 0.9, GROUND], [x + w * 0.9, wall]], { solid: true, w: 1.3 }); p.line(roof, { solid: true, closed: true, pen, w: 1.4 }); for (let i = -3; i < 3; i += 2) { const s: Pt[] = [top, [x + (i / 3) * w, wall], [x + ((i + 1) / 3) * w, wall]]; p.line(s, { pen, closed: true, w: 0.9 }); p.hatch(s, { pen, gap: 2.8, angle: 0, w: 0.8 }); } p.line(along(24, (k): Pt => [x - w + k * w * 2, wall + Math.abs(Math.sin(k * Math.PI * 6)) * 5]), { w: 1.1 }); p.lines([-0.6, -0.3, 0.3, 0.6].map((v): Pt[] => [[x + v * w, wall + 5], [x + v * w, GROUND]]), { w: 0.7 }); const f = Math.sin(t * TAU * 6 + x) * 2; p.line([top, [x, top[1] - 13]], { w: 1.1 }); p.line(curve([[x, top[1] - 13], [x + 6, top[1] - 12 + f], [x + 12, top[1] - 9 - f], [x, top[1] - 6]], false, 4), { solid: true, pen, w: 1.1 }); };
    tent(52, 38, 76, 1); tent(350, 33, 64, 0);
    // The back legs and rim, then the wheel, then the front legs.
    const legs = (dx: number, w: number) => { for (const s of [-1, 1]) p.line([[X + dx + s * 2, Y], [X + dx + s * 62, GROUND], [X + dx + s * 70, GROUND], [X + dx + s * 6, Y - 2]], { solid: true, closed: true, w }); p.line([[X + dx - 38, Y + 86], [X + dx + 38, Y + 86]], { w }); };
    legs(9, 0.9); p.line(oval(X + 9, Y, R), { w: 0.8 });
    p.lines(along(N - 1, (_, i) => [at(turn + (i / N) * TAU, R, 9), at(turn + (i / N) * TAU, R)]), { w: 1 });
    p.lines(along(N * 2 - 1, (_, i) => [at(turn + (i / N / 2) * TAU, 10), at(turn + (i / N / 2) * TAU, R - 9)]), { w: 0.7 });
    p.lines(along(N - 1, (_, i) => { const a = turn + (i / N) * TAU; return [at(a, R - 9), at(a + TAU / N / 2, R), at(a + TAU / N, R - 9)]; }), { w: 0.7 });
    for (const [r, w] of [[R, 1.7], [R - 9, 1.1], [58, 0.8], [55, 0.8]]) p.line(oval(X, Y, r), { w });
    // Bulbs, lit in a chase.
    for (let i = 0; i < 24; i++) { const [x, y] = at(turn + ((i + 0.5) / 24) * TAU, R - 4.5), on = Math.max(0, Math.cos(((i + t * 71) / 3) * TAU)); p.dot(x, y, 1 + on * 1.2, on > 0.4 ? 1 : 0); }
    const star = along(9, (_, i) => at(turn + (i / 10) * TAU * 1 - Math.PI / 2 + t * TAU * (1 / 5 - 1 / 3 + 1 / 5), i % 2 ? 9 : 22)); p.line(star, { solid: true, closed: true, pen: 1, w: 1.4 }); p.hatch(star, { pen: 1, gap: 2.6, angle: 45, w: 0.9 });
    legs(-3, 1.6); p.line(oval(X, Y, 7), { solid: true, closed: true, w: 1.6 }); p.dot(X, Y, 2);
    // Cabins hang straight, give or take the wind.
    for (let i = 0; i < N; i++) {
      const [x, y] = at(turn + (i / N) * TAU, R), sway = Math.sin(t * TAU * 3 + (i % 4) * 1.57) * 0.09, pen = (i % 2) as 0 | 1, put = (pts: Pt[]) => move(pts, x, y, sway);
      p.lines([put([[0, 0], [-8, 9]]), put([[0, 0], [8, 9]])], { w: 1 });
      const tub = put(curve([[-12, 17], [-11, 25], [-6, 29], [6, 29], [11, 25], [12, 17]], false, 5)), roof = put(curve([[-13, 10], [-9, 4], [0, 2], [9, 4], [13, 10]], false, 5));
      p.erase(put([[-11, 9], [11, 9], [11, 18], [-11, 18]])); p.lines([put([[-10, 10], [-10, 17]]), put([[10, 10], [10, 17]])], { w: 0.9 });
      for (const s of i % 4 ? [-4, 4] : [0]) { p.line(put(oval(s, 13.6, 2.4)), { w: 1 }); }
      p.line(tub, { solid: true, closed: true, pen, w: 1.4 }); p.hatch(tub, { pen, gap: 2.8, angle: 90, w: 0.8 }); p.line(roof, { solid: true, closed: true, pen, w: 1.4 }); p.dot(x, y, 1.8);
    }
    // The queue.
    p.line([[8, GROUND], [392, GROUND]], { w: 1.6 });
    p.line([[X - 30, GROUND - 9], [X + 30, GROUND - 9], [X + 38, GROUND], [X - 38, GROUND]], { solid: true, closed: true, w: 1.3 }); p.hatch([[X - 30, GROUND - 9], [X + 30, GROUND - 9], [X + 38, GROUND], [X - 38, GROUND]], { gap: 3.4, angle: 90, w: 0.7 });
    for (let i = 0; i < 9; i++) { const x = 100 + i * 7.4 + (i % 3) * 2 + (i > 6 ? 126 : 0), h = 13 + ((i * 5) % 4), hop = i === 2 ? Math.abs(Math.sin(t * TAU * 6)) * 4 : 0; p.line([[x - 2.6, GROUND - hop], [x - 2, GROUND - h * 0.62 - hop], [x + 2, GROUND - h * 0.62 - hop], [x + 2.6, GROUND - hop]], { solid: true, w: 1.2 }); p.line(oval(x, GROUND - h * 0.62 - 3 - hop, 2.4), { solid: true, closed: true, w: 1.1 }); }
  },
};
