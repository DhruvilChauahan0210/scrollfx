import { along, curve, lerp, move, TAU, type Effect, type Pt } from '@/lib/pen';

/** A sea of single lines, each hiding the one behind it. */
const swell = (x: number, d: number, t: number): Pt => {
  // d: 0 at the horizon, 1 at your feet. Waves come from the right, whole turns per loop.
  const size = 1.4 + d * d * 17, len = lerp(34, 150, d);
  const a = (x / len) * TAU + t * TAU * 3 + d * 9, b = (x / (len * 0.61)) * TAU + t * TAU * 5 - d * 23, c = (x / (len * 2.3)) * TAU + t * TAU + d * 5;
  const lift = Math.sin(a) * 0.55 + Math.sin(b) * 0.22 + Math.sin(c) * 0.5;
  return [x - Math.cos(a) * size * 0.75, 104 + d ** 1.45 * 196 - lift * size];
};

export const waves: Effect = {
  id: 'waves', title: 'Open sea', family: 'Water', note: 'A small boat rides the third swell.',
  seconds: 12, size: [640, 300], still: 0.1,
  draw(p, t) {
    for (let y = 48; y < 140; y += 4.2) {
      const half = Math.sqrt(Math.max(0, 46 ** 2 - (y - 92) ** 2));
      if (half > 3) p.line([[470 - half, y], [470 + half, y]], { pen: 1, w: 1.3 });
    }
    const rows = 34, boat = 15;
    for (let i = 0; i <= rows; i++) {
      const d = i / rows;
      const line = along(170, (k) => swell(-40 + k * 720, d, t));
      if (i === boat) {
        const [x, y] = swell(226, d, t), [x2, y2] = swell(252, d, t), [x1, y1] = swell(200, d, t);
        const tilt = Math.atan2(y2 - y1, x2 - x1) * 0.9;
        const at = (pts: Pt[]) => move(pts, x, y + 2, tilt, 1.18);
        const main = curve([[2, -78], [16, -52], [30, -18]]), jib = curve([[-3, -70], [-17, -42], [-30, -15]]);
        p.line(at([[0, 0], [0, -84]]), { w: 1.8 });
        const sail = at([...main, [2, -16]]), front = at([...jib, [-3, -14]]);
        p.line(sail, { solid: true, closed: true });
        p.hatch(sail, { pen: 1, gap: 4.4, angle: 74 });
        p.line(front, { solid: true, closed: true });
        p.line(at([[-9, -28], [-3, -29]]), { w: 0.8 });
        p.line(at([[0, -84], [-9, -81 + Math.sin(t * TAU * 12) * 1.6], [-15, -83 - Math.sin(t * TAU * 12) * 1.6]]), { pen: 1, w: 1.6 });
        const hull = at(curve([[-40, -10], [-30, 3], [-10, 9], [16, 9], [31, 2], [38, -9]]));
        p.line(hull, { solid: true, closed: true });
        p.line(at([[-35, -5], [34, -4]]), { w: 0.9 });
        p.hatch(hull, { gap: 3.4, angle: 8, w: 0.8, shift: 1 });
      }
      p.erase([...line, [700, 320], [-60, 320]]);
      p.line(line, { w: lerp(0.8, 1.5, d) });
    }
  },
};
