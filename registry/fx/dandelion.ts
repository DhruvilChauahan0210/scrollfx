import { clamp, curve, ease, lerp, random, TAU, type Effect, type Pen, type Pt } from '@/lib/pen';

const seeds = (() => {
  const r = random(5);
  return Array.from({ length: 74 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 74, a = i * 2.39996, q = Math.sqrt(1 - y * y); return { x: Math.cos(a) * q, y, z: Math.sin(a) * q, drift: r(), rise: r() }; }).sort((a, b) => a.z - b.z);
})();
const [CX, CY] = [128, 112];

/** One seed: a stalk with a tuft at the end. */
function seed(p: Pen, x: number, y: number, a: number, len: number, pen: 0 | 1, open = 1) {
  const c = Math.cos(a), s = Math.sin(a), tip: Pt = [x + c * len, y + s * len];
  p.lines([[[x, y], tip], ...[-1.15, -0.75, -0.36, 0, 0.36, 0.75, 1.15].map((v): Pt[] => [tip, [tip[0] + Math.cos(a + v * open) * 13 * open, tip[1] + Math.sin(a + v * open) * 13 * open]])], { w: 0.75, pen });
  p.line([[x, y], [x + c * len * 0.17, y + s * len * 0.17]], { w: 2, pen });
}

export const dandelion: Effect = {
  id: 'dandelion', title: 'Dandelion', family: 'Nature', note: 'One gust, and it is all over the garden.',
  seconds: 11, size: [400, 300], still: 0.42,
  draw(p, t) {
    const gust = ease(t, 0.12, 0.3) - ease(t, 0.62, 0.85), grown = t < 0.5 ? 1 : ease(t, 0.86, 1);
    const lean = gust * 9 + Math.sin(t * TAU * 6) * gust * 1.6, hx = CX + lean, hy = CY + gust * 1.5;
    for (const [x, h, k] of [[60, 46, 0.3], [84, 34, -0.4], [168, 40, 0.5], [186, 26, 0.2], [230, 30, 0.6], [300, 24, 0.5], [340, 36, 0.4], [40, 28, -0.5], [270, 18, 0.1]] as const) p.line(curve([[x, 288], [x + (k * 8 + gust * 5), 288 - h * 0.5], [x + (k * 22 + gust * 16), 288 - h]]), { w: 1 });
    p.line([[14, 288], [386, 288]], { w: 1.4 });
    p.line(curve([[CX + 8, 288], [CX + 2, 230], [CX + lean * 0.4, 170], [hx, hy]]), { w: 3 });
    for (const [s, l] of [[-1, 62], [1, 56]] as const) {
      const leaf = curve([[CX + 8, 287], [CX + 8 + s * l * 0.35, 262], [CX + 8 + s * l * 0.5, 270], [CX + 8 + s * l * 0.72, 254], [CX + 8 + s * l * 0.82, 264], [CX + 8 + s * l * 1.15, 252], [CX + 8 + s * l * 0.8, 280]], true);
      p.line(leaf, { solid: true, closed: true, w: 1.3 }); p.line([[CX + 8, 287], [CX + 8 + s * l, 257]], { w: 0.8 });
    }
    seeds.forEach((d, i) => {
      // The far side lets go last.
      const go = 0.16 + (0.5 - d.x * 0.5) * 0.26 + d.drift * 0.08, k = clamp((t - go) / 0.36);
      const a = Math.atan2(d.y, d.x), r = Math.hypot(d.x, d.y), pen = i % 9 === 4 ? 1 : 0;
      if (k <= 0) seed(p, hx + d.x * 4, hy + d.y * 4, a + gust * 0.12 * Math.sin(t * TAU * 24 + i), 48 * r, pen);
      else if (k < 1) {
        const x = lerp(hx + d.x * 14, 470, k ** 1.25), y = hy + d.y * 40 - k * 60 * d.rise + Math.sin(k * 7 + d.drift * 9) * 17 * k + k * 46;
        seed(p, x, y, lerp(a, -Math.PI / 2 + 0.5 + Math.sin(k * 9 + i) * 0.35, clamp(k * 5)), lerp(48 * r, 25, clamp(k * 5)), pen);
      } else if (grown > 0) seed(p, hx + d.x * 4, hy + d.y * 4, a, 48 * r * grown, pen, grown);
    });
    p.line(curve([[hx - 6, hy + 1], [hx, hy - 6], [hx + 6, hy + 1], [hx, hy + 7]], true), { solid: true, closed: true, w: 1.5 });
    for (let i = 0; i < 9; i++) p.dot(hx + Math.cos(i * 2.4) * Math.sqrt(i) * 1.6, hy + Math.sin(i * 2.4) * Math.sqrt(i) * 1.6, 0.7);
  },
};
