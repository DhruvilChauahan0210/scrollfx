import { along, clamp, curve, oval, random, TAU, type Effect, type Pt } from '@/lib/pen';

const drops = (() => { const r = random(77); return Array.from({ length: 88 }, () => [r(), r(), 2 + Math.floor(r() * 2), r()] as const); })();
/** A bolt and its branches, broken at random but the same every time. */
const bolts = [[0.12, 176, 5], [0.17, 176, 5], [0.62, 252, 9]].map(([at, x, seed]) => {
  const r = random(seed), main: Pt[] = [[x, 150]];
  while (main[main.length - 1][1] < 272) { const [a, b] = main[main.length - 1]; main.push([a + (r() - 0.52) * 34, b + 9 + r() * 15]); }
  const arms = [2, 4, 5].map((i) => { const out: Pt[] = [main[i]], s = r() < 0.5 ? -1 : 1; for (let j = 0; j < 4; j++) { const [a, b] = out[j]; out.push([a + s * (5 + r() * 15), b + 4 + r() * 11]); } return out; });
  return { at, main, arms };
});

export const storm: Effect = {
  id: 'storm', title: 'Thunderstorm', family: 'Sky', note: 'Count the seconds until the next one.',
  seconds: 7, size: [400, 300], still: 0.135,
  draw(p, t) {
    for (const [u, v, n, w] of drops) { const k = (v + t * n * 3) % 1, x = 78 + u * 262 - k * 30, y = 150 + k * 130, l = 9 + w * 12; p.line([[x, y], [x - l * 0.23, y + l]], { w: 0.95 }); }
    for (let i = 0; i < 13; i++) { const k = (t * 5 + i * 0.618) % 1, x = 66 + ((i * 83) % 270); p.line(oval(x, 284, 3 + k * 14, 1 + k * 3), { w: 1.1 * (1 - k) }); }
    let flash = 0;
    for (const { at, main, arms } of bolts) {
      const k = (t - at) / 0.045; if (k < 0 || k > 1) continue;
      const to = clamp(k * 4), w = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4; flash = Math.max(flash, w);
      const thick = (pts: Pt[], s: number): Pt[] => [...pts.map(([x, y], i): Pt => [x - s * (1 - i / pts.length), y]), ...pts.map(([x, y], i): Pt => [x + s * (1 - i / pts.length), y]).reverse()];
      if (to >= 1) { const b = thick(main, 4.6); p.line(b, { solid: true, closed: true, pen: 1, w: 1.5 * w }); p.hatch(b, { pen: 1, gap: 1.8, angle: 0, w: 1.2 * w }); } else p.line(main, { pen: 1, w: 2.4, to });
      if (to > 0.6) for (const a of arms) p.line(a, { pen: 1, w: 1.5 * w, to: clamp((to - 0.6) * 2.5) });
      for (let i = 0; i < 9; i++) { const [x, y] = main[main.length - 1], a = Math.PI + (i / 8) * Math.PI; p.line([[x + Math.cos(a) * 6, y + Math.sin(a) * 4], [x + Math.cos(a) * 20 * w, y + Math.sin(a) * 13 * w]], { pen: 1, w: 1.2 * w }); }
    }
    // The cloud: lumps in front of lumps, with a dark belly.
    const lump = (x: number, y: number, r: number, i: number) => {
      const swell = 1 + Math.sin(t * TAU * 2 + i * 1.9) * 0.025, X = x + Math.sin(t * TAU + i) * 3, R = r * swell;
      const e = curve(along(11, (k, j): Pt => { const a = k * TAU, q = R * (1 + ((j * 7 + i * 5) % 4) * 0.018); return [X + Math.cos(a) * q, y + Math.sin(a) * q * 0.86]; }).slice(0, 11), true);
      p.line(e, { solid: true, closed: true, w: 1.7 });
      p.inside(e, () => { for (let j = 0; j < 9; j++) p.line(oval(X - R * 0.24, y - R * 0.34, R * (0.62 + j * 0.095), R * (0.56 + j * 0.092), 0.1 - j * 0.05, 1.9 + j * 0.06), { w: 0.75 + j * 0.05 }); p.line(oval(X, y, R * 0.8, R * 0.7, 3.5, 4.5), { w: 0.9 }); });
    };
    ([[110, 96, 34], [292, 92, 36], [152, 68, 42], [246, 62, 46], [200, 54, 42], [88, 122, 28], [322, 118, 30], [134, 118, 37], [268, 116, 40], [202, 112, 46], [170, 138, 25], [236, 138, 26]] as const).forEach(([x, y, r], i) => lump(x, y, r, i));
    if (flash > 0) for (let i = 0; i < 20; i++) { const a = Math.PI + (i / 19) * Math.PI; p.line([[204 + Math.cos(a) * 160, 104 + Math.sin(a) * 100], [204 + Math.cos(a) * 178, 104 + Math.sin(a) * 114]], { pen: 1, w: 1.4 * flash }); }
    p.line([[34, 285], [366, 285]], { w: 1.2 });
  },
};
