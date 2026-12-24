import { along, curve, noise2, random, TAU, type Effect, type Pt } from '@/lib/pen';

/** Every bird has a place in a ball; the ball is what gets pulled about. */
const flock = (() => {
  const r = random(23);
  return Array.from({ length: 620 }, () => { const a = r() * TAU, u = r() * 2 - 1, d = r() ** 0.45, q = Math.sqrt(1 - u * u); return { x: Math.cos(a) * q * d, y: u * d, z: Math.sin(a) * q * d, beat: r() }; });
})();
const place = (b: (typeof flock)[number], t: number): [number, number, number] => {
  const a = t * TAU, s = b.x;
  const twist = Math.sin(a + s * 2.4) * 1.5, y = b.y * Math.cos(twist) - b.z * Math.sin(twist), z = b.y * Math.sin(twist) + b.z * Math.cos(twist);
  const neck = 0.42 + 0.58 * Math.sin(s * 2.1 + a) ** 2;
  return [320 + Math.sin(a) * 34 + (s + 0.22 * Math.sin(y * 3 + a * 2)) * 232, 122 + Math.sin(s * 2.7 - a) * 46 + Math.cos(a) * 12 + y * 62 * neck, z * neck];
};

export const murmuration: Effect = {
  id: 'murmuration', title: 'Starlings', family: 'Nature', note: 'Six hundred birds and no leader.',
  seconds: 14, size: [640, 300], still: 0.3,
  draw(p, t) {
    const near: Pt[][][] = [[], [], [], [], []];
    for (const b of flock) {
      const [x, y, z] = place(b, t), [x2, y2] = place(b, t + 0.004);
      const a = Math.atan2(y2 - y, x2 - x), s = 4.1 + z * 1.7, lift = 0.75 + Math.sin((t * 40 + b.beat) * TAU) * 0.5;
      const wing = (v: number): Pt => [x + Math.cos(a + v * (Math.PI - lift)) * s, y + Math.sin(a + v * (Math.PI - lift)) * s];
      near[Math.max(0, Math.min(4, Math.round((z + 1) * 2)))].push([wing(1), [x, y], wing(-1)]);
    }
    near.forEach((birds, i) => p.lines(birds, { w: 0.6 + i * 0.175 }));
    // Reeds, a bank, and a low sun.
    for (let i = 0; i < 9; i++) p.line([[498 - Math.sqrt(26 ** 2 - (i * 2.9) ** 2), 262 - i * 2.9], [498 + Math.sqrt(26 ** 2 - (i * 2.9) ** 2), 262 - i * 2.9]], { pen: 1, w: 1.2 });
    const n = noise2(4), bank = (x: number) => 266 + n(x * 0.012, 2) * 8;
    p.line([...along(120, (k): Pt => [k * 640, bank(k * 640)]), [640, 300], [0, 300]], { solid: true, w: 0.01 });
    p.line(along(120, (k): Pt => [k * 640, bank(k * 640)]), { w: 1.5 });
    for (let i = 0; i < 5; i++) p.line(along(60, (k): Pt => [k * 640, bank(k * 640) + 6 + i * 6]), { w: 0.6, from: (i * 0.13) % 0.3, to: 1 - ((i * 0.17) % 0.3) });
    const reeds: Pt[][] = [], heads: Pt[][] = [];
    for (let i = 0; i < 92; i++) {
      const x = 6 + ((i * i * 7.31 + i * 23) % 628), h = 14 + ((i * 41) % 30) * (x < 190 || x > 540 ? 1.2 : 0.42), sway = Math.sin(t * TAU * 3 + x * 0.02) * h * 0.1 + h * 0.08, y = bank(x) + 3;
      reeds.push(curve([[x, y], [x + sway * 0.3, y - h * 0.5], [x + sway, y - h]], false, 5));
      if (i % 3 === 0) heads.push([[x + sway * 0.8, y - h * 0.86], [x + sway * 1.05, y - h * 1.04]]);
    }
    p.lines(reeds, { w: 0.85 });
    p.lines(heads, { w: 2.6 });
  },
};
