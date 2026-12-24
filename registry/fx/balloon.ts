import { along, curve, lerp, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const balloon: Effect = {
  id: 'balloon', title: 'Hot-air balloon', family: 'Sky', note: 'Turns slowly, and coughs now and then.',
  seconds: 9, size: [400, 300], still: 0.12,
  draw(p, t) {
    const cloud = (x: number, y: number, s: number, solid = false) => { const c = curve(([[-44, 0], [-41, -10], [-26, -13], [-15, -26], [5, -28], [16, -16], [31, -15], [43, -6], [44, 0]] as Pt[]).map(([a, b]): Pt => [x + a * s, y + b * s])); p.line(c, { closed: true, solid, w: 1.3 }); p.line(oval(x - 4 * s, y - 9 * s, 14 * s, 9 * s, 3.5, 5), { w: 0.8 }); };
    const drift = (x: number, n: number) => ((x - t * 520 * n + 1040) % 520) - 60;
    cloud(drift(110, 1), 84, 0.7); cloud(drift(380, 1), 52, 0.95); cloud(drift(250, 1), 182, 0.6);
    for (const [x, y] of [[60, 40], [330, 120], [350, 128], [343, 113]] as const) { const f = Math.sin(t * TAU * 12 + x) * 2.4; p.line(curve([[x - 8, y - f], [x - 3, y - 4], [x, y], [x + 3, y - 4], [x + 8, y - f]], false, 4), { w: 1.2 }); }
    const X = 200 + Math.sin(t * TAU) * 7, Y = Math.sin(t * TAU * 2) * 4, spin = t * (TAU / 6) * 2;
    const r = (u: number) => (u < 0.46 ? 88 * Math.sqrt(1 - (1 - u / 0.46) ** 2) : 14 + 74 * Math.cos(((u - 0.46) / 0.54) * (Math.PI / 2)) ** 0.86), yy = (u: number) => 18 + Y + u * 178;
    const at = (u: number, f: number): Pt => [X + r(u) * Math.sin(f), yy(u) + Math.cos(f) * r(u) * 0.1];
    const skin: Pt[] = [...along(50, (u) => at(u, -Math.PI / 2)), ...along(12, (k) => at(1, lerp(-Math.PI / 2, Math.PI / 2, k))), ...along(50, (u) => at(1 - u, Math.PI / 2))];
    p.line(skin, { solid: true, closed: true, w: 1.8 });
    for (let i = 0; i < 12; i++) {
      const f0 = ((i / 12) * TAU + spin) % TAU, f1 = f0 + TAU / 12, a = Math.max(-Math.PI / 2, f0 - Math.PI), b = Math.min(Math.PI / 2, f1 - Math.PI);
      if (a >= b) continue;
      const gore: Pt[] = [...along(40, (u) => at(u, a)), ...along(6, (k) => at(1, lerp(a, b, k))), ...along(40, (u) => at(1 - u, b))];
      if (i % 2) { p.hatch(gore, { pen: 1, gap: 3.2, angle: 12 + ((a + b) / 2) * 34, w: 1 }); p.line(gore, { closed: true, pen: 1, w: 1.2 }); }
      if (b < Math.PI / 2) p.line(along(40, (u) => at(u, b)), { w: 1.2 });
    }
    for (const u of [0.4, 0.52]) p.line(along(40, (k) => at(u, lerp(-Math.PI / 2, Math.PI / 2, k))), { w: 1.3 });
    p.line(skin, { closed: true, w: 1.8 });
    // Ropes, burner, basket.
    for (const s of [-1, -0.35, 0.35, 1]) p.line([[X + s * 14, yy(1) + 2], [X + s * 13, 226 + Y]], { w: 0.9 });
    const fire = Math.max(0, Math.sin(t * TAU * 3 - 0.4)) ** 6;
    if (fire > 0.02) for (const k of [1, 0.55]) p.line(curve([[X - 5 * k, 212 + Y], [X - 7 * k, 204 + Y - fire * 6 * k], [X + Math.sin(t * 160) * 1.5, 206 + Y - fire * 32 * k], [X + 7 * k, 204 + Y - fire * 6 * k], [X + 5 * k, 212 + Y]]), { pen: 1, w: 1.5 });
    p.line([[X - 6, 212 + Y], [X + 6, 212 + Y], [X + 4, 217 + Y], [X - 4, 217 + Y]], { solid: true, closed: true, w: 1.3 });
    for (const [x, hat] of [[-6, 0], [5, 1]] as const) { p.line(oval(X + x, 220 + Y, 3.6), { solid: true, closed: true, w: 1.3 }); p.line([[X + x - 5, 230 + Y], [X + x - 3, 224 + Y], [X + x + 3, 224 + Y], [X + x + 5, 230 + Y]], { w: 1.3 }); if (hat) p.line([[X + x - 6, 218 + Y], [X + x + 6, 218 + Y]], { w: 2 }); }
    const basket: Pt[] = [[X - 15, 227 + Y], [X + 15, 227 + Y], [X + 12, 250 + Y], [X - 12, 250 + Y]];
    p.line(basket, { solid: true, closed: true, w: 1.6 }); p.hatch(basket, { gap: 3, angle: 0, w: 0.8 }); p.hatch(basket, { gap: 4.4, angle: 90, w: 0.8 }); p.line([[X - 16, 227 + Y], [X + 16, 227 + Y]], { w: 2.6 });
    p.line(curve([[X + 12, 249 + Y], [X + 15 + Math.sin(t * TAU * 2) * 3, 262 + Y], [X + 13 + Math.sin(t * TAU * 2 - 1) * 5, 276 + Y]]), { w: 0.9 });
    cloud(drift(60, 1), 270, 1.15, true); cloud(drift(330, 1), 286, 1.3, true);
  },
};
