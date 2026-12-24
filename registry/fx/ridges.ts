import { along, ease, lerp, noise2, type Effect, type Pt } from '@/lib/pen';

const land = noise2(29);
const DEEP = 72;
/** Height of the ground. Going forward DEEP rows brings back the first one. */
const height = (x: number, z: number) => {
  const at = (q: number) => land(x * 0.8 + 40, q * 0.13 + 7) + 0.42 * land(x * 2 + 11, q * 0.3 + 3) + 0.1 * land(x * 6, q * 0.9);
  const q = ((z % DEEP) + DEEP) % DEEP, k = ease(q, 0, DEEP);
  return Math.max(0, lerp(at(q), at(q - DEEP), k) + 0.3) * Math.min(1, 0.05 + (x * x) / 5);
};

export const ridges: Effect = {
  id: 'ridges', title: 'Night flight', family: 'Places', note: 'Up the valley for ever, one row of hills at a time.',
  seconds: 15, size: [640, 300], still: 0.2,
  draw(p, t) {
    for (let y = 26; y < 128; y += 4) {
      const half = Math.sqrt(Math.max(0, 50 ** 2 - (y - 78) ** 2));
      if (half > 3) p.line([[320 - half, y], [320 + half, y]], { pen: 1, w: 1.5 });
    }
    const go = t * DEEP, rows = 64;
    // A few rows more in front than can be seen, so that each one leaves by the bottom of the picture.
    for (let i = rows; i >= -5; i--) {
      const far = i + 1 - (go % 1), z = Math.floor(go) + i;
      const d = 0.9 + far * 0.115, floor = 112 + 205 / d;
      const line = along(150, (k): Pt => {
        const x = (k - 0.5) * 2 * 5.4;
        return [320 + (x * 150) / d * 1.25, floor - (height(x * 0.92, z) * 300) / d];
      }).filter(([x]) => x > -60 && x < 700);
      if (line.length < 2) continue;
      p.erase([...line, [line[line.length - 1][0], 330], [line[0][0], 330]]);
      p.line(line, { w: lerp(1.6, 0.7, Math.min(1, Math.max(0, (far - 1) / rows) * 2)) * Math.min(1, (rows + 1 - far) / 6) });
    }
  },
};
