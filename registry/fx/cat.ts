import { along, curve, ease, lerp, move, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const cat: Effect = {
  id: 'cat', title: 'Cat', family: 'Nature', note: 'The front half is watching the moth. The tail is somewhere else.',
  seconds: 10, size: [400, 300], still: 0.22,
  draw(p, t) {
    const [X, SILL] = [176, 214];
    // The window, a moon, a street of roofs.
    const pane: Pt[] = [[84, 22], [330, 22], [330, SILL - 4], [84, SILL - 4]]; p.line(pane, { closed: true, w: 1.6 });
    p.line([[76, 14], [338, 14], [338, SILL - 4], [76, SILL - 4]], { closed: true, w: 1.1 });
    p.inside(pane, () => {
      const moon = oval(286, 62, 21); p.line(moon, { pen: 1, closed: true, w: 1.5 }); p.hatch(moon, { pen: 1, gap: 3.4, angle: 0, w: 1.1 });
      for (const [x, y, w, r] of [[92, 172, 44, 14], [240, 178, 38, 16], [286, 162, 40, 15]] as const) { p.line([[x, 214], [x, y], [x + w / 2, y - r], [x + w, y], [x + w, 214]], { solid: true, w: 1.1 }); p.hatch([[x, y], [x + w / 2, y - r], [x + w, y]], { gap: 3, angle: 0, w: 0.6 }); p.line([[x + w * 0.3, y + 10], [x + w * 0.3 + 7, y + 10], [x + w * 0.3 + 7, y + 19], [x + w * 0.3, y + 19]], { closed: true, w: 0.8 }); }
      p.lines([[[207, 22], [207, SILL]], [[212, 22], [212, SILL]], [[84, 104], [330, 104]], [[84, 109], [330, 109]]], { w: 1 }); p.erase([[208, 23], [211, 23], [211, SILL], [208, SILL]], [[85, 105], [329, 105], [329, 108], [85, 108]]);
    });
    // The moth goes round twice in its own way.
    const a = t * TAU, mx = 238 + Math.sin(a) * 50 + Math.sin(a * 3 + 1) * 15, my = 62 + Math.cos(a * 2) * 20 + Math.sin(a * 5) * 7, flap = 0.35 + 0.65 * Math.abs(Math.sin(t * TAU * 38)), lean = Math.sin(a * 3) * 0.4;
    for (const s of [-1, 1]) { const w = move(curve([[0, -1], [s * 11 * flap, -9], [s * 13 * flap, -2], [s * 7 * flap, 2], [s * 8 * flap, 8], [s * 2, 5]], true, 5), mx, my, lean, 1.25); p.line(w, { solid: true, closed: true, pen: 1, w: 1.3 }); }
    p.line(move([[0, -4], [0, 6]], mx, my, lean, 1.25), { pen: 1, w: 2.4 });
    // The sill.
    p.line([[52, SILL], [362, SILL], [362, SILL + 9], [52, SILL + 9]], { solid: true, closed: true, w: 1.6 }); p.line([[60, SILL + 9], [354, SILL + 9], [346, SILL + 17], [68, SILL + 17]], { solid: true, closed: true, w: 1.2 }); p.hatch([[60, SILL + 9], [354, SILL + 9], [346, SILL + 17], [68, SILL + 17]], { gap: 3.4, angle: 90, w: 0.7 });
    // Body, from behind.
    const breath = Math.sin(t * TAU * 3) * 0.9, body = curve([[X - 17, 118], [X - 33, 146], [X - 47 - breath, 184], [X - 45, 209], [X - 24, 215], [X + 24, 215], [X + 45, 209], [X + 47 + breath, 184], [X + 33, 146], [X + 17, 118]], true);
    p.line(body, { solid: true, closed: true, w: 1.8 });
    p.inside(body, () => {
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) p.line(curve([[X + s * 56, 146 + i * 12], [X + s * (34 - i * 0.6), 139 + i * 12.5], [X + s * (14 - (i % 2) * 4), 143 + i * 12.5]]), { w: 2.1 - i * 0.12 });
      p.line(curve([[X, 124], [X - 0.6, 160], [X, 200]]), { w: 2 });
      for (const s of [-1, 1]) p.line(curve([[X + s * 20, 216], [X + s * 22, 196], [X + s * 38, 182], [X + s * 50, 186]]), { w: 1 });
    });
    // The head follows the moth: it slides, tips and turns an ear.
    const look = (mx - 205) / 85, up = (62 - my) / 30, hx = X + look * 7, hy = 99 - up * 3, tip = look * 0.13, twitch = ease(t, 0.4, 0.41) - ease(t, 0.42, 0.435) + ease(t, 0.45, 0.46) - ease(t, 0.47, 0.49);
    const on = (pts: Pt[]) => move(pts, hx, hy, tip);
    const head = on(curve([[-28, 2], [-29, -10], [-31, -36], [-28, -39], [-12, -26], [0, -27], [12, -26], [28 + twitch * 5, -39 + twitch * 4], [31 + twitch * 5, -36 + twitch * 4], [29, -10], [28, 2], [19, 19], [0, 25], [-19, 19]], true));
    p.line(head, { solid: true, closed: true, w: 1.8 });
    p.inside(head, () => { for (const s of [-1, 0, 1]) p.line(on(curve([[s * 6, -28], [s * 7, -17], [s * 5, -8]])), { w: 2 }); for (const s of [-1, 1]) for (const i of [0, 1]) p.line(on(curve([[s * 32, -4 + i * 9], [s * 23, -3 + i * 8], [s * 16, 1 + i * 7]])), { w: 1.8 }); });
    for (const s of [-1, 1]) { const show = lerp(0.35, 1, (1 + s * look) / 2); for (const i of [-1, 0, 1]) p.line(on(curve([[s * 27, 4 + i * 2], [s * (27 + 11 * show), 3 + i * 4], [s * (27 + 21 * show), 5 + i * 7]])), { w: 0.7 }); }
    p.line(on(curve([[-16, 21], [0, 28], [16, 21]])), { pen: 1, w: 2.6 });
    // The tail hangs over the edge and thinks its own thoughts.
    const mid = along(40, (k): Pt => [X + 27 - Math.sin(k * 1.6) * 6 + Math.sin(t * TAU * 2 - k * 2.6) * 24 * k ** 1.5 + Math.sin(t * TAU * 4 - k * 4) * 6 * k ** 3, 206 + k * 76 - Math.max(0, k - 0.7) ** 2 * 60]);
    const side = (s: number) => mid.map(([x, y], i): Pt => { const [q, r] = [mid[Math.max(0, i - 1)], mid[Math.min(40, i + 1)]], l = Math.hypot(r[0] - q[0], r[1] - q[1]), w = (7.4 - (i / 40) * 1.6) * Math.min(1, Math.sqrt((40 - i) / 4)); return [x + (s * (r[1] - q[1]) * w) / l, y - (s * (r[0] - q[0]) * w) / l]; });
    const [L, M] = [side(1), side(-1)]; p.line([...L, ...M.reverse()], { solid: true, w: 1.7 }); M.reverse();
    for (let i = 8; i < 38; i += 6) p.line(curve([L[i], [mid[i][0], mid[i][1] + 2.4], M[i]], false, 5), { w: 2.2 });
  },
};
