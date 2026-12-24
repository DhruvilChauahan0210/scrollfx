import { along, ease, lerp, move, oval, TAU, type Effect, type Pt } from '@/lib/pen';

/** Suck, squeeze, bang, blow: two turns of the crank to a loop. */
export const piston: Effect = {
  id: 'piston', title: 'Four-stroke', family: 'Machines', note: 'Suck, squeeze, bang, blow.',
  seconds: 5, size: [400, 300], still: 0.55,
  draw: (p, t) => p.at(26, 36, () => {
    const a = t * TAU * 2, [X, CY, r, L] = [200, 216, 30, 86];
    const pin: Pt = [X + Math.sin(a) * r, CY - Math.cos(a) * r], py = pin[1] - Math.sqrt(L * L - (Math.sin(a) * r) ** 2);
    const box = (x0: number, y0: number, x1: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const lift = (from: number) => Math.sin(Math.max(0, Math.min(1, (t - from) / 0.25)) * Math.PI) * 8;
    const [inlet, outlet] = [lift(0), lift(0.75)], burn = t > 0.5 ? 1 - ease(t, 0.5, 0.74) : 0;
    // Flywheel behind, crankcase around.
    p.line(oval(X, CY, 66), { w: 1.6 }); p.line(oval(X, CY, 59), { w: 0.8 });
    for (let i = 0; i < 44; i++) { const b = a + (i / 44) * TAU; p.line([[X + Math.cos(b) * 60, CY + Math.sin(b) * 60], [X + Math.cos(b) * 65, CY + Math.sin(b) * 65]], { w: 0.8 }); }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) p.line(box(X + s * 42, 74 + i * 9, X + s * (66 - Math.abs(i - 4) * 0.8), 78 + i * 9), { solid: true, closed: true, w: 1.1 });
      const wall = box(X + s * 36, 62, X + s * 44, 158); p.line(wall, { solid: true, closed: true, w: 1.5 }); p.hatch(wall, { gap: 3, angle: 45 * s, w: 0.8 });
      p.line([[X + s * 44, 158], [X + s * 74, 172], [X + s * 82, 216], [X + s * 74, 262], [X + s * 50, 286], [X, 286]], { w: 1.7 });
      p.line([[X + s * 40, 158], [X + s * 69, 175], [X + s * 77, 216], [X + s * 69, 259], [X + s * 47, 281], [X, 281]], { w: 0.8 });
    }
    // The chamber: mixture, then fire, then smoke.
    const room: Pt[] = [[X - 35, 60], [X - 18, 50], [X + 18, 50], [X + 35, 60], [X + 35, py - 20], [X - 35, py - 20]];
    if (burn > 0) { p.hatch(room, { pen: 1, gap: lerp(6, 2.6, burn), angle: 90 + Math.sin(t * 200) * 4, w: 1.3 }); for (let i = 0; i < 12; i++) { const b = 0.15 + (i / 11) * (Math.PI - 0.3), q = 13 + (1 - burn) * 60 + (i % 2) * 7; p.inside(room, () => p.line([[X + Math.cos(b) * 7, 50 + Math.sin(b) * 7], [X + Math.cos(b) * q, 50 + Math.sin(b) * q]], { pen: 1, w: 2 * burn + 0.4 })); } }
    else p.inside(room, () => { for (let i = 0; i < 46; i++) { const k = (i * 0.618) % 1, x = X - 33 + ((i * 37) % 66), y = 54 + k * (py - 76); p.dot(x + Math.sin(a + i) * 2, y, t > 0.74 ? 1.5 * (1 - ease(t, 0.86, 1)) : 0.95 * ease(t, 0, 0.1)); } });
    // Head, valves and springs.
    const head: Pt[] = [[X - 48, 62], [X - 48, 38], [X + 48, 38], [X + 48, 62], [X + 35, 62], [X + 18, 50], [X - 18, 50], [X - 35, 62]];
    p.line(head, { solid: true, closed: true, w: 1.6 }); p.hatch(head, { gap: 4, angle: 45, w: 0.8 });
    for (const [s, open, tilt] of [[-1, inlet, -0.32], [1, outlet, 0.32]] as const) {
      const put = (pts: Pt[]) => move(pts, X + s * 27, 56, tilt), port = move([[-6, 2], [-6, -22], [6, -22], [6, 2]], X + s * 27, 56, tilt);
      p.erase(port); p.line(put([[-6, 2], [-6, -20]]), { w: 1 }); p.line(put([[6, 2], [6, -20]]), { w: 1 });
      p.line(put([[-1.7, open - 46], [1.7, open - 46], [1.7, open - 5], [10, open + 1], [10, open + 3], [-10, open + 3], [-10, open + 1], [-1.7, open - 5]]), { solid: true, closed: true, w: 1.3 });
      p.line(put(along(50, (k): Pt => [Math.sin(k * TAU * 4.5) * 8, lerp(-22, open - 42, k)])), { w: 1.3 });
      p.line(put([[-10, open - 44], [10, open - 44]]), { w: 2.4 });
      const cam = (s < 0 ? t - 0.125 : t - 0.875) * TAU;
      p.line(put(along(40, (k): Pt => { const b = k * TAU, q = 7.5 + 7 * Math.max(0, Math.cos(b)) ** 5; return [Math.sin(b + cam) * q, -54.5 + Math.cos(b + cam) * q]; })), { solid: true, closed: true, w: 1.5 });
      p.line(put(oval(0, -54.5, 2.6)), { w: 1.2 });
    }
    p.line([[X - 5, 50], [X - 5, 30], [X - 3, 14], [X + 3, 14], [X + 5, 30], [X + 5, 50]], { solid: true, w: 1.4 });
    for (const y of [20, 24, 28]) p.line([[X - 5, y], [X + 5, y]], { w: 0.9 });
    p.line([[X, 50], [X, 55]], { w: 1.8 });
    // Crank, rod, piston.
    const web = move([...oval(0, 0, 13, 13, 0.4, Math.PI - 0.4), [-10, -r], ...oval(0, -r, 10, 10, Math.PI, TAU), [10, -r]], X, CY, a), weight = move([...oval(0, 0, 40, 40, 0.75, Math.PI - 0.75), [-9, 6], [9, 6]], X, CY, a);
    p.line(weight, { solid: true, closed: true, w: 1.6 }); p.hatch(weight, { gap: 3.6, angle: 45 + (a * 180) / Math.PI, w: 0.9 }); p.line(web, { solid: true, closed: true, w: 1.6 });
    p.line(oval(X, CY, 8), { solid: true, closed: true, w: 1.5 }); p.dot(X, CY, 2);
    const lean = Math.atan2(pin[0] - X, pin[1] - py);
    p.line(move([[-5, 8], [5, 8], [7.5, L - 9], [-7.5, L - 9]], X, py, -lean), { solid: true, closed: true, w: 1.5 }); p.line(move([[-2, 14], [2, 14], [3, L - 14], [-3, L - 14]], X, py, -lean), { closed: true, w: 0.8 });
    p.line(oval(...pin, 11), { solid: true, closed: true, w: 1.5 }); p.line(oval(...pin, 6), { w: 1.3 });
    const crown = box(X - 34.5, py - 20, X + 34.5, py + 14);
    p.line(crown, { solid: true, closed: true, w: 1.8 });
    for (const y of [-15, -10.5, -6]) p.line([[X - 34, py + y], [X + 34, py + y]], { w: 1.6 });
    p.hatch(box(X + 10, py - 3, X + 34, py + 14), { gap: 3, angle: 90, w: 0.7 });
    p.line(oval(X, py + 3, 6.5), { solid: true, closed: true, w: 1.5 }); p.line(oval(X, py + 3, 3), { w: 1 });
  }, 0.87),
};
