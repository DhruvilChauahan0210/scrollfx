import { along, curve, ease, move, oval, TAU, type Effect, type Pt } from '@/lib/pen';

/** Fifteen teeth, and an anchor that spans three and a half of them. */
export const escapement: Effect = {
  id: 'escapement', title: 'Escapement', family: 'Machines', note: 'This is what the tick is, and the other one is the tock.',
  seconds: 6, size: [400, 300], still: 0.1,
  draw(p, t) {
    const [X, Y, R] = [200, 142, 58], HOLD = (42 * Math.PI) / 180, PY = Y - R / Math.cos(HOLD);
    // Three swings to a loop, two half-teeth to a swing: a fifth of a turn, and the wheel has five spokes.
    const swing = -0.15 * Math.cos(t * TAU * 3), steps = [0, 1, 2, 3, 4, 5].reduce((n, j) => n + ease(t * 6, j + 0.52, j + 0.66), 0), turn = steps * (TAU / 30) - Math.PI / 2 - HOLD;
    // Back plate, with its pillars.
    const plate = curve([[146, 34], [200, 20], [254, 34], [274, 100], [274, 166], [240, 212], [160, 212], [126, 166], [126, 100]], true);
    p.line(plate, { closed: true, w: 1.6 }); p.line(curve([[150, 40], [200, 27], [250, 40], [268, 101], [268, 164], [236, 206], [164, 206], [132, 164], [132, 101]], true), { closed: true, w: 0.7 });
    p.lines(along(30, (k): Pt[] => { const a = Math.PI * (0.29 + k * 0.42), d = Math.round(k * 30) % 5 ? 4 : 8; return [[X + Math.cos(a) * 220, PY + Math.sin(a) * 220], [X + Math.cos(a) * (220 + d), PY + Math.sin(a) * (220 + d)]]; }), { w: 0.8 });
    // Pendulum: hung from the same arbor as the anchor.
    const hang = (pts: Pt[]) => move(pts, X, PY, swing);
    p.line(hang([[-2, 0], [2, 0], [2, 190], [-2, 190]]), { solid: true, closed: true, w: 1.2 });
    const bob = hang(oval(0, 190, 23)); p.line(bob, { solid: true, closed: true, pen: 1, w: 1.8 });
    p.inside(bob, () => p.lines(along(5, (_, i) => hang(oval(-7, 182, 9 + i * 4, 9 + i * 4, -0.3, 1.85))), { pen: 1, w: 0.9 }));
    p.line(hang([[-3, 214], [3, 214], [0, 219]]), { solid: true, closed: true, w: 1.2 });
    // The escape wheel, teeth leaning into the turn.
    const wheel = (r: number, a: number): Pt => [X + Math.cos(turn + a) * r, Y + Math.sin(turn + a) * r], pitch = TAU / 15;
    const teeth = along(14, (_, i): Pt[] => [wheel(R, i * pitch), wheel(R - 1.5, i * pitch - 0.035), wheel(R - 13, i * pitch - 0.13), wheel(R - 15, i * pitch - 0.26), wheel(R - 13, i * pitch - 0.35)]).reverse().flat();
    p.line(teeth, { solid: true, closed: true, w: 1.6 });
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU, gap = [...along(12, (k) => wheel(37, a + 0.13 + k * (TAU / 5 - 0.26))), ...along(6, (k) => wheel(14, a + TAU / 5 - 0.32 - k * (TAU / 5 - 0.64)))]; p.line(gap, { closed: true, w: 1.3 }); p.hatch(gap, { gap: 4, angle: 45, w: 0.7 }); }
    p.line(oval(X, Y, 10), { solid: true, closed: true, w: 1.4 }); p.line(oval(X, Y, 4), { w: 1.2 });
    // The anchor: one claw lets a tooth go as the other catches the next.
    const [px, py] = [Math.sin(HOLD) * R, R / Math.cos(HOLD) - Math.cos(HOLD) * R];
    const anchor = hang([[-px + 1, py + 7], [-px - 9, py + 1], ...curve([[-px - 12, py - 9], [-px + 2, 10], [-18, -8], [0, -13], [18, -8], [px - 2, 10], [px + 12, py - 9]]), [px + 9, py + 1], [px - 1, py + 7], ...curve([[px - 1, py - 3], [px - 10, 17], [14, 8], [0, 6], [-14, 8], [-px + 10, 17], [-px + 1, py - 3]])]);
    p.line(anchor, { solid: true, closed: true, w: 1.8 }); p.hatch(anchor, { gap: 3, angle: 60 + (swing * 180) / Math.PI, w: 0.8 });
    p.line(oval(X, PY, 7), { solid: true, closed: true, w: 1.5 }); p.dot(X, PY, 2.2);
    for (const [x, y] of [[149, 52], [251, 52], [156, 194], [244, 194]] as const) { p.line(oval(x, y, 5), { solid: true, closed: true, w: 1.2 }); p.line([[x - 3, y - 3], [x + 3, y + 3]], { w: 1.4 }); }
  },
};
