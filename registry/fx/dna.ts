import { along, lerp, move, TAU, type Effect, type Pt } from '@/lib/pen';

export const dna: Effect = {
  id: 'dna', title: 'Double helix', family: 'Shapes', note: 'Two strands and the rungs between them.',
  seconds: 7, size: [640, 300], still: 0.1,
  draw(p, t) {
    const [H, TURN] = [80, 250], put = (pts: Pt[]) => move(pts, 320, 150, -0.1);
    const at = (x: number, side: 0 | 1) => { const a = (x / TURN) * TAU - t * TAU + side * 2.5; return [Math.sin(a) * H, Math.cos(a)] as const; };
    // From back to front in 44 layers: in each the rungs, then the strands over them.
    const layers = Array.from({ length: 44 }, () => ({ rungs: [[], []] as [Pt[][], Pt[][]], marks: [] as Pt[][], faces: [] as Pt[][], edges: [] as Pt[][], grain: [] as Pt[][] }));
    const layer = (z: number) => layers[Math.max(0, Math.min(43, Math.floor(((z + 1.15) / 2.2) * 44)))];
    const step = 5;
    for (const side of [0, 1] as const) for (let x = -352; x < 352; x += step) {
      const [y0, z0] = at(x, side), [y1, z1] = at(x + step + 0.4, side), z = (z0 + z1) / 2;
      // A flat ribbon: it narrows as it turns edge on.
      const half = (z: number) => (11 + z * 5) * (0.35 + 0.65 * Math.abs(z)) + 2, [h, h2] = [half(z0), half(z1)], to = layer(z);
      to.faces.push(put([[x, y0 - h], [x + step + 0.4, y1 - h2], [x + step + 0.4, y1 + h2], [x, y0 + h]]));
      to.edges.push(put([[x, y0 - h], [x + step + 0.4, y1 - h2]]), put([[x, y0 + h], [x + step + 0.4, y1 + h2]]));
      if (z < 0.1) to.grain.push(put([[x + 1, y0 - h], [x + 2, y0 + h]]));
      else for (const v of [-0.45, 0.45]) to.grain.push(put([[x, y0 + h * v], [x + step, y1 + h2 * v]]));
    }
    for (let x = -340; x < 340; x += TURN / 11) {
      const slot = Math.round((x + 340) / (TURN / 11)), [ya, za] = at(x, 0), [yb, zb] = at(x, 1), mid = (ya + yb) / 2, zm = (za + zb) / 2;
      for (const [y, z, pen] of [[ya, za, slot % 2], [yb, zb, 1 - (slot % 2)]] as const) {
        const s = Math.sign(mid - y) || 1, to = layer((z + zm) / 2 - 0.12);
        to.rungs[pen as 0 | 1].push(put([[x - 3.4, y], [x + 3.4, y], [x + 3.4, mid - s * 1.6], [x - 3.4, mid - s * 1.6]]));
        if (!pen) to.marks.push(put([[x, y], [x, mid]]));
      }
    }
    layers.forEach(({ rungs, marks, faces, edges, grain }, i) => {
      const near = i / 43, w = lerp(0.8, 1.5, near);
      p.lines(rungs[1], { solid: true, closed: true, pen: 1, w });
      for (const r of rungs[1]) p.hatch(r, { pen: 1, gap: 2.6, angle: 40, w: 1 });
      p.lines(rungs[0], { solid: true, closed: true, w });
      p.lines(marks, { w: 0.7 });
      p.erase(...faces);
      p.lines(edges, { w: lerp(0.8, 1.9, near) });
      p.lines(grain, { w: 0.6 });
    });
    for (const y of [-128, 128]) p.lines(along(64, (v, i) => put([[-310 + v * 620, y], [-310 + v * 620, y + (i % 8 ? 4 : 9) * -Math.sign(y)]])), { w: 0.7 });
  },
};
