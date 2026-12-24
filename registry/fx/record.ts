import { curve, ease, lerp, move, noise2, oval, TAU, type Effect, type Pt } from '@/lib/pen';

const wear = noise2(3);
export const record: Effect = {
  id: 'record', title: 'Record player', family: 'Things', note: 'The light stays put while the grooves go round.',
  seconds: 6, size: [400, 300], still: 0.1,
  draw(p, t) {
    const [cx, cy, a] = [170, 150, t * TAU * 3];
    const box: Pt[] = [[44, 26], [356, 26], [356, 274], [44, 274]];
    p.line(box, { closed: true, w: 1.6 });
    p.line([[50, 32], [350, 32], [350, 268], [50, 268]], { closed: true, w: 0.7 });
    p.hatch([[356, 34], [364, 40], [364, 282], [56, 282], [48, 274], [356, 274]], { gap: 3, angle: 45, w: 0.8 });
    p.line(oval(cx, cy, 111), { solid: true, closed: true, w: 1 });
    p.line(oval(cx, cy, 106), { w: 1.7 });
    for (let r = 40; r < 104; r += 2.9) {
      // Grooves are open where the light falls, and the edge of the light shivers.
      const gap = Math.abs(r - 72) < 2 ? 0 : 0.2 + (r - 40) * 0.0016;
      for (const side of [-0.68, -0.68 + Math.PI]) {
        const j = wear(r * 0.7, 4 + Math.cos(a + side) * 0.9) * 0.24, j2 = wear(r * 0.7 + 50, 4 + Math.sin(a + side) * 0.9) * 0.24;
        p.line(oval(cx, cy, r, r, side + gap + j, side + Math.PI - gap + j2), { w: Math.abs(r - 72) < 2 ? 1.5 : 0.75 });
      }
    }
    const label = oval(cx, cy, 34);
    p.line(label, { solid: true, closed: true, pen: 1, w: 1.6 });
    const half = [...oval(cx, cy, 30, 30, a, a + Math.PI)];
    p.hatch(half, { pen: 1, gap: 2.7, angle: (a * 180) / Math.PI, w: 1.1 });
    p.line(half, { pen: 1, closed: true, w: 1 });
    for (const [r, l] of [[24, 1.7], [18, 1.2]] as const) p.line(oval(cx, cy, r, r, a + Math.PI + 0.7, a + Math.PI + 0.7 + l), { pen: 1, w: 1.4 });
    p.line(oval(cx, cy, 4), { solid: true, closed: true });
    // The arm: in towards the label over the loop, then back.
    const [px, py] = [320, 66];
    const sweep = lerp(0.06, 0.2, t < 0.9 ? t / 0.9 : 1 - ease(t, 0.9, 1)) + Math.sin(t * TAU * 6) * 0.004;
    const put = (pts: Pt[]) => move(pts, px, py, Math.PI / 2 + sweep);
    p.line(oval(px, py, 21), { solid: true, closed: true });
    p.line(oval(px, py, 16), { w: 0.8 });
    const rod = curve([[-34, 0], [0, 0], [70, 0], [112, 4], [138, 20]]);
    p.line(put([...rod.map(([x, y]): Pt => [x, y - 2.6]), ...rod.map(([x, y]): Pt => [x, y + 2.6]).reverse()]), { solid: true, closed: true, w: 1.3 });
    p.line(put([[-46, -8], [-26, -8], [-26, 8], [-46, 8]]), { solid: true, closed: true, w: 1.4 });
    p.hatch(put([[-46, -8], [-26, -8], [-26, 8], [-46, 8]]), { gap: 3, angle: 0, w: 0.8 });
    p.line(put(move([[-4, -6], [20, -6], [20, 6], [-4, 6]], 138, 20, 0.52)), { solid: true, closed: true, w: 1.4 });
    p.line(oval(px, py, 7), { solid: true, closed: true });
    for (const [i, y] of [232, 206].entries()) { p.line(oval(322, y, 10), { closed: true }); p.line([[322, y], [322 + Math.cos(-2 + i) * 9, y + Math.sin(-2 + i) * 9]], { w: 1.4 }); }
    p.dot(322, 252, 2.4, 1);
  },
};
