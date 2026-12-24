import { along, clamp, curve, lerp, move, oval, random, TAU, type Effect, type Pt } from '@/lib/pen';

/** Rain that goes round an umbrella, and somebody dry underneath. */
const drops = (() => {
  const r = random(11);
  return Array.from({ length: 116 }, () => ({ x: 24 + r() * 352, land: 238 + r() * 50, at: r(), n: 3 + Math.floor(r() * 2), len: 10 + r() * 14 }));
})();
const [UX, UY, UW, UH] = [206, 142, 104, 74];
const roof = (x: number) => UY - UH * Math.sqrt(Math.max(0, 1 - ((x - UX) / UW) ** 2));

export const rain: Effect = {
  id: 'rain', title: 'Rain', family: 'Sky', note: 'Drops land on the umbrella and in the puddles, never on the cat.',
  seconds: 5, size: [400, 300], still: 0.3,
  draw(p, t) {
    for (const d of drops) {
      const k = (t * d.n + d.at) % 1;
      const over = Math.abs(d.x - UX) < UW - 1;
      const end = over ? roof(d.x) : d.land;
      const fall = clamp(k / 0.5);
      const y = lerp(-30, end, fall);
      if (fall < 1) p.line([[d.x + (end - y) * 0.09, y], [d.x + (end - y + d.len) * 0.09, y - d.len]], { w: 1 });
      else {
        const s = (k - 0.5) / 0.5;
        if (over) {
          const lean = (d.x - UX) / UW;
          for (const v of [-1, 1]) if (s < 0.4) p.line([[d.x + v * 3 + lean * s * 14, end - 3 - s * 12], [d.x + v * 6 + lean * s * 22, end - 5 - s * 10]], { w: 1 });
        } else if (Math.abs(d.x - UX) > UW + 4) {
          p.line(oval(d.x, end, 4 + s * 17, 1.3 + s * 4.6), { w: 1.1 * (1 - s) });
          if (s < 0.3) for (const v of [-1, 1]) p.line([[d.x + v * 2, end - 2 - s * 10], [d.x + v * (4 + s * 10), end - 6 - s * 14]], { w: 1 });
        }
      }
    }
    const sway = Math.sin(t * TAU) * 0.012;
    const turn = (pts: Pt[]) => move(pts.map(([x, y]): Pt => [x - UX, y - 262]), UX, 262, sway);
    // The canopy: five panels, every other one in the accent pen.
    const rim = along(5, (k): Pt => [UX - UW + k * UW * 2, UY + Math.sin(k * Math.PI) * 9]);
    const scallop = (i: number): Pt[] => along(10, (k): Pt => [lerp(rim[i][0], rim[i + 1][0], k), lerp(rim[i][1], rim[i + 1][1], k) - Math.sin(k * Math.PI) * 8]);
    const rib = (i: number): Pt[] => {
      const x = (rim[i][0] - UX) / UW;
      return along(16, (k): Pt => [UX + UW * x * Math.sin((k * Math.PI) / 2), lerp(UY - UH, rim[i][1], 1 - Math.cos((k * Math.PI) / 2))]);
    };
    const canopy = turn([...rib(0), ...[0, 1, 2, 3, 4].flatMap(scallop), ...rib(5).reverse()]);
    p.line(turn(curve([[UX, UY - UH - 10], [UX, UY], [UX, 236], [UX + 1, 250], [UX + 9, 256], [UX + 17, 250], [UX + 17, 243]])), { w: 2 });
    p.line(canopy, { solid: true, closed: true });
    p.line(turn([[UX, UY - UH - 11], [UX, UY - UH]]), { w: 2 });
    for (let i = 0; i < 5; i++) {
      const panel = turn([...rib(i), ...scallop(i), ...rib(i + 1).reverse()]);
      if (i % 2 === 0) p.hatch(panel, { pen: 1, gap: 4, angle: 62 + i * 14 });
      p.line(turn(rib(i + 1)));
    }
    // The cat.
    const cx = UX - 58, by = 268, tail = Math.sin(t * TAU * 2) * 9;
    p.line(oval(cx + 6, by + 1, 46, 6), { w: 0.8 });
    p.line(curve([[cx + 16, by - 5], [cx + 31, by - 3], [cx + 41, by - 12], [cx + 39 + tail * 0.5, by - 24], [cx + 45 + tail, by - 31]]), { w: 3.4 });
    p.line(curve([[cx - 13, by], [cx - 12, by - 18], [cx - 7, by - 34], [cx + 5, by - 36], [cx + 15, by - 24], [cx + 20, by - 9], [cx + 16, by], [cx + 2, by + 1]], true), { solid: true, closed: true });
    p.line(curve([[cx - 5, by], [cx - 5, by - 11], [cx - 3, by - 18]]), { w: 1 });
    p.line(curve([[cx + 3, by], [cx + 5, by - 9], [cx + 12, by - 12]]), { w: 1 });
    const head: Pt[] = [[cx - 17, by - 42], [cx - 16, by - 58], [cx - 8, by - 51], [cx + 1, by - 51], [cx + 9, by - 58], [cx + 10, by - 42], [cx + 5, by - 33], [cx - 3, by - 30], [cx - 12, by - 33]];
    p.line(head, { solid: true, closed: true });
    const blink = t > 0.62 && t < 0.66;
    for (const v of [-1, 1]) blink ? p.line([[cx - 3.5 + v * 6 - 2, by - 42], [cx - 3.5 + v * 6 + 2, by - 42]], { w: 1 }) : p.dot(cx - 3.5 + v * 6, by - 42, 1.4);
    p.line([[cx - 5, by - 38], [cx - 3.5, by - 36.6], [cx - 2, by - 38]], { w: 1 });
    for (const v of [-1, 1]) for (const u of [0, 1]) p.line([[cx - 3.5 + v * 8, by - 38 + u * 2], [cx - 3.5 + v * 20, by - 40 + u * 5]], { w: 0.7 });
  },
};
