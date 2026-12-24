// Runs in the page. Draws a whole loop and says how it moves, whether it joins, what it costs and where it touches the edge.
export function measure(drawAt, e) {
  const make = (width, options) => {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = `position:absolute;left:0;top:0;width:${width}px;height:${(width * e.size[1]) / e.size[0]}px;color:#000`;
    document.body.append(canvas);
    return [canvas, canvas.getContext('2d', options)];
  };
  const [canvas, x] = make(e.size[0], { willReadFrequently: true });
  const at = (t) => (drawAt(canvas, e, t), x.getImageData(0, 0, canvas.width, canvas.height).data);
  const diff = (a, b) => { let n = 0; for (let i = 3; i < a.length; i += 4) n += Math.abs(a[i] - b[i]); return n / 255; };

  // Points that are not numbers draw nothing, silently; and every stroke or fill costs.
  const P = CanvasRenderingContext2D.prototype, own = {};
  let calls = 0, lost = null, now = 0;
  for (const k of ['stroke', 'fill', 'moveTo', 'lineTo']) {
    own[k] = P[k];
    P[k] = function (...a) {
      if (k === 'stroke' || k === 'fill') calls++;
      else if (lost === null && !(isFinite(a[0]) && isFinite(a[1]))) lost = now;
      return own[k].apply(this, a);
    };
  }

  const frames = Math.round(e.seconds * 60), step = Math.max(1, Math.floor(frames / 90)), moves = [], edge = {};
  let most = 0, when = 0, least = Infinity, empty = 0, strokes = 0;
  for (let i = 0; i < frames - 1; i += step) {
    now = i / frames;
    calls = 0;
    const a = at(now), [w, h] = [canvas.width, canvas.height];
    strokes = Math.max(strokes, calls);
    const d = diff(a, at((i + 1) / frames));
    moves.push(d);
    if (d > most) [most, when] = [d, now];
    let ink = 0;
    for (let k = 3; k < a.length; k += 4) ink += a[k];
    if (ink < least) [least, empty] = [ink, now];
    const on = (px, py) => a[(py * w + px) * 4 + 3] > 40;
    for (let k = 0; k < w; k++) { if (on(k, 0)) edge.top ??= now; if (on(k, h - 1)) edge.bottom ??= now; }
    for (let k = 0; k < h; k++) { if (on(0, k)) edge.left ??= now; if (on(w - 1, k)) edge.right ??= now; }
  }
  Object.assign(P, own);
  // The very end against the very start: the same picture, whatever else is moving.
  const jump = diff(at(1 - 1e-7), at(0));
  canvas.remove();

  // The time it takes at the size of a hero, on the kind of canvas the player uses.
  const [big, y] = make(1200);
  drawAt(big, e, 0);
  y.getImageData(0, 0, 1, 1);
  const start = performance.now();
  for (let i = 0; i < 30; i++) drawAt(big, e, i / 30);
  y.getImageData(0, 0, 1, 1);
  const ms = (performance.now() - start) / 30;
  big.remove();
  return { id: e.id, usual: Math.round(moves.sort((a, b) => a - b)[moves.length >> 1]), most: Math.round(most), when, jump: Math.round(jump), least: Math.round(least / 255), empty, edge, strokes, lost, ms };
}

/** What is wrong with it, in words. */
export function faults(m) {
  const out = [];
  if (m.jump > 25) out.push(`the loop does not join: ${m.jump} pixels jump between the end and the start. Look at --at 0.999,0`);
  if (m.usual < 1 && m.most < 1) out.push('nothing moves');
  if (m.least < 60) out.push(`almost nothing is drawn at t = ${m.empty.toFixed(2)}`);
  if (m.lost !== null) out.push(`a point is not a number at t = ${m.lost.toFixed(2)}, so part of the drawing is missing`);
  if (m.strokes > 450) out.push(`heavy: ${m.strokes} strokes a frame, keep it under 450. p.lines() and p.hatch() draw many lines as one stroke`);
  return out;
}
