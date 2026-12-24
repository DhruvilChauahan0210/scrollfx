import { along, clamp, curve, ease, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const owl: Effect = {
  id: 'owl', title: 'Owl', family: 'Nature', note: 'Looks left, looks right, was not asleep.',
  seconds: 9, size: [400, 300], still: 0.5,
  draw(p, t) {
    const turn = ease(t, 0.1, 0.17) - ease(t, 0.34, 0.41) - ease(t, 0.52, 0.59) + ease(t, 0.8, 0.87);
    const shut = [0.05, 0.255, 0.45, 0.48, 0.69, 0.95].reduce((v, at) => Math.max(v, 1 - Math.abs(t - at) / 0.012), 0);
    const breath = Math.sin(t * TAU * 3) * 1.6;
    // The branch, and a few leaves.
    p.line(curve([[20, 262], [110, 250], [210, 254], [300, 246], [382, 226]]), { w: 1.6 });
    p.line(curve([[20, 280], [110, 268], [210, 271], [300, 262], [382, 228]]), { w: 1.6 });
    for (let i = 0; i < 16; i++) { const x = 34 + i * 21; p.line(curve([[x, 268 - i * 0.7 - (i > 11 ? (i - 11) * 5 : 0)], [x + 7, 266 - i * 0.7 - (i > 11 ? (i - 11) * 5 : 0)], [x + 15, 267 - i * 0.8 - (i > 11 ? (i - 11) * 5 : 0)]]), { w: 0.7 }); }
    for (const [x, y, a] of [[318, 243, -1.1], [350, 236, 0.9], [66, 256, -2]] as const) {
      const f = (k: number, w: number): Pt => { const s = a + Math.sin(t * TAU * 2 + x) * 0.05; return [x + Math.cos(s) * 34 * k - Math.sin(s) * w, y + Math.sin(s) * 34 * k + Math.cos(s) * w]; };
      p.line(curve([f(0, 0), f(0.35, 8), f(1, 0), f(0.35, -8)], true), { solid: true, closed: true, w: 1.2 });
      p.line([f(0, 0), f(0.9, 0)], { w: 0.7 });
    }
    // Tail, body, feathers.
    p.line(curve([[178, 236], [180, 284], [200, 292], [220, 284], [222, 236]]), { solid: true, w: 1.3 });
    for (const x of [190, 200, 210]) p.line([[x, 258], [x, 286]], { w: 0.8 });
    const b = breath;
    const body = curve([[200, 88], [246 + b, 118], [262 + b, 172], [250 + b, 226], [222, 254], [200, 258], [178, 254], [150 - b, 226], [138 - b, 172], [154 - b, 118]], true);
    p.line(body, { solid: true, closed: true, w: 1.7 });
    p.inside(body, () => {
      for (let r = 0; r < 9; r++) for (let i = -4; i <= 4; i++) {
        const x = 200 + (i + (r % 2) / 2) * 15 * (1 + b / 90), y = 138 + r * 13;
        p.line(curve([[x - 7, y], [x, y + 9], [x + 7, y]]), { w: 0.9 });
        p.line([[x, y + 1], [x, y + 6]], { w: 0.6 });
      }
    });
    for (const s of [-1, 1]) {
      const q = (x: number, y: number): Pt => [200 + s * (x + b), y];
      const wing = curve([q(48, 122), q(66, 160), q(64, 206), q(42, 244), q(34, 206), q(36, 160)], true);
      p.line(wing, { solid: true, closed: true, w: 1.5 });
      p.inside(wing, () => { for (let i = 0; i < 9; i++) p.line(curve([q(30, 140 + i * 12), q(50, 156 + i * 12), q(70, 138 + i * 12)]), { w: 0.9 }); });
      for (const d of [-7, 0, 7]) p.line(curve([[200 + s * 20 + d, 250], [200 + s * 20 + d * 1.2, 258], [200 + s * 20 + d * 1.25, 266]]), { w: 3.2 });
    }
    // The head turns by moving the face across it.
    const hx = turn * 22, dip = Math.abs(turn) * 3;
    const head = curve([[142, 112], [143, 84], [134 + turn * 5, 46], [168, 62], [200, 58], [232, 62], [266 + turn * 5, 46], [257, 84], [258, 112], [238, 142], [200, 152], [162, 142]], true);
    p.line(head, { solid: true, closed: true, w: 1.7 });
    p.inside(head, () => {
      for (let i = 0; i < 13; i++) { const x = 146 + i * 9; p.line([[x, 64 + (i % 2) * 5], [x + turn, 71 + (i % 2) * 5]], { w: 0.8 }); }
      for (const s of [-1, 1]) {
        const squash = 1 - 0.34 * clamp(turn * s), x = 200 + s * 27 * squash + hx, y = 100 + dip;
        const r = 27;
        for (const a of along(40, (k) => k * TAU)) p.line([[x + Math.cos(a) * 18 * squash, y + Math.sin(a) * 18], [x + Math.cos(a) * r * squash, y + Math.sin(a) * r]], { w: 0.75 });
        p.line(oval(x, y, 17 * squash, 17), { solid: true, closed: true, w: 1.6 });
        for (const k of [14.5, 12.4, 10.3]) p.line(oval(x + turn * 1.5, y, k * squash, k), { pen: 1, w: 1.3 });
        p.tone(oval(x + turn * 3, y, 7.6 * squash, 7.6), 'dark'); p.line(oval(x + turn * 3, y, 7.6 * squash, 7.6), { w: 1 });
        const lid = oval(x, y, 17 * squash, 17);
        if (shut > 0) p.inside(lid, () => {
          const low = y - 18 + shut * 28;
          p.line([[x - 20, y - 20], [x + 20, y - 20], ...curve([[x + 20, low - 4], [x, low], [x - 20, low - 4]])], { solid: true, closed: true, w: 1.1 });
        });
        p.line(curve([[x - s * 19 * squash, y - 16], [x + s * 2, y - 26], [x + s * 28 * squash, y - 33]]), { w: 2.6 });
      }
      const beak: Pt[] = curve([[200 + hx * 1.25 - 7, 107 + dip], [200 + hx * 1.25, 103 + dip], [200 + hx * 1.25 + 7, 107 + dip], [200 + hx * 1.35, 128 + dip]], true);
      p.line(beak, { solid: true, closed: true, w: 1.4 });
      p.hatch(beak, { gap: 2.6, angle: 80 });
    });
  },
};
