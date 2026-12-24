import { along, ease, lerp, oval, type Effect, type Pt } from '@/lib/pen';

const [N, DX, DY] = [34, 104, 52];

export const slinky: Effect = {
  id: 'slinky', title: 'Slinky', family: 'Things', note: 'Still going down. There is no bottom.',
  seconds: 2.6, size: [400, 300], still: 0.4,
  draw(p, t) {
    // The picture follows it down: one step to a loop.
    const at = t - Math.sin(t * Math.PI * 2) * 0.05;
    p.at(146 - at * DX, 176 - at * DY, () => {
      const steps = along(8, (_, i) => i - 3), far = ([x, y]: Pt): Pt => [x + 46, y - 26];
      const edge = steps.flatMap((k): Pt[] => [[k * DX - 52, k * DY], [k * DX + 52, k * DY]]), last = edge[edge.length - 1];
      const side: Pt[] = [...edge, [last[0], 700], [edge[0][0], 700]];
      p.line([...edge.map(far), [last[0] + 46, 700], [edge[0][0], 700]], { solid: true, w: 0.01 });
      p.line(edge.map(far), { w: 1 });
      // Risers, and the grain of the treads.
      for (const k of steps) { const a: Pt = [k * DX + 52, k * DY], b: Pt = [a[0], a[1] + DY]; p.line([a, far(a), far(b), b], { solid: true, closed: true, w: 1.2 }); p.hatch([a, far(a), far(b), b], { gap: 4, angle: 90, w: 0.7 }); }
      p.lines(steps.flatMap((k) => [0.3, 0.55, 0.8].map((v, i): Pt[] => [[k * DX - 52 + 46 * v + 6 + i * 9, k * DY - 26 * v], [k * DX + 40 + 46 * v - i * 13, k * DY - 26 * v]])), { w: 0.6 });
      p.line(side, { solid: true, w: 1.8 }); p.hatch(side, { gap: (DX * Math.sin(1.1) - DY * Math.cos(1.1)) / 12, angle: (1.1 * 180) / Math.PI, w: 0.6 });
      // The coil. Each ring waits its turn, goes over, and lands on the ones before it, so the pile ends upside down: ready to go again.
      const ring = (i: number) => {
        const q = ease(t, (i / N) * 0.54, (i / N) * 0.54 + 0.46), turn = q * Math.PI, k = (1 - Math.cos(turn)) / 2;
        return { x: 22 + k * DX, y: -14 - lerp((N - i) * 1.5, i * 1.5 - DY, q) - Math.sin(turn) * 62, turn };
      };
      const rings = along(N, (_, i) => ring(i));
      // A ring that has gone over shows its other half in front.
      for (const { x, y, turn } of rings) for (const s of [0, 1]) p.line(oval(x, y, 29, 8.4, s * Math.PI, (s + 1) * Math.PI, turn), { pen: 1, w: 0.78 + (s ? -0.24 : 0.24) * Math.cos(turn) });
      for (const { x, y, turn } of [rings[0], rings[N]]) p.line(oval(x, y, 29, 8.4, 0, 2 * Math.PI, turn), { pen: 1, w: 2 });
    });
  },
};
