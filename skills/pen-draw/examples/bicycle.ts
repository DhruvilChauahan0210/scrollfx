import { along, clamp, curve, ease, lerp, move, oval, random, TAU, type Effect, type Pt } from '@/lib/pen';

// The loop is one hill, and exactly nine turns of the wheels, or the spokes would jump where it joins.
const { sin, cos, atan2, hypot, min } = Math, R = 44, HILL = 9 * TAU * R, FAR = HILL / 3;
const speed = (t: number) => 1 - 0.28 * cos(t * TAU);
const gone = (t: number) => (t - (0.28 * sin(t * TAU)) / TAU) * HILL;
// The chain ties his feet to the wheels only while he pushes, so add up the speed only then. Three turns, to join.
const push = (t: number) => speed(t) * (1 - ease(t, -0.02, 0.07) + ease(t, 0.45, 0.55));
const pushed = (t: number) => along(299, (_, i) => push(((i + 0.5) / 300) * t)).reduce((a, b) => a + b) * t;
const pedals = (t: number) => ((pushed(t) - pushed(0.3)) / pushed(1)) * 3 * TAU + 0.1;

const rand = random(4), verge = along(21, (_, i) => [((i + rand()) / 22) * HILL, 17 + rand() * 20, 0.7 + rand() * 0.7]);
const wrap = (x: number, lap: number) => ((x % lap) + lap) % lap - 60;
const mix = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const polar = (r: number, a: number, [x, y]: Pt = [0, 0]): Pt => [x + cos(a) * r, y + sin(a) * r];
const angle = (a: Pt, b: Pt) => atan2(b[1] - a[1], b[0] - a[0]);
const apart = (a: Pt, b: Pt) => hypot(b[0] - a[0], b[1] - a[1]);
/** Round joints, each with its radius, and a tapering shape from one to the next. */
const limb = (...js: [Pt, number][]) => js.slice(1).map(([b, r1], i) => {
  const [a, r0] = js[i], v = angle(a, b), u = Math.acos(clamp((r0 - r1) / apart(a, b), -1, 1));
  return [...oval(...a, r0, r0, v + u, v + TAU - u), ...oval(...b, r1, r1, v - u, v + u)];
});
const tube = (r: number, ...pts: Pt[]) => limb(...pts.map((q): [Pt, number] => [q, r]));
/** The knee between a hip and an ankle, or the elbow. Bones do not stretch. */
const joint = (a: Pt, b: Pt, l1: number, l2: number, side: number) => {
  const d = min(apart(a, b), l1 + l2 - 0.1);
  return polar(l1, angle(a, b) + side * Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)), a);
};

export const bicycle: Effect = {
  id: 'bicycle', title: 'Bicycle', family: 'Machines', note: 'He has earned this bit.',
  seconds: 9, size: [640, 300], still: 0.27,
  draw(p, t) {
    const far = gone(t), crank = pedals(t), kick = ease(t, 0.09, 0.2) * (1 - ease(t, 0.36, 0.47));
    const wind = (late: number) => (speed(t - late) - 0.72) / 0.56;
    const solid = (s: Pt[], w = 1.5, pen: 0 | 1 = 0) => p.line(s, { solid: true, closed: true, w, pen });
    // One lamp for everything: a shape is dark where its own copy, slid down and back, still covers it.
    const shade = (s: Pt[], dx = -10, dy = 8, gap = 2.8) => p.inside(s, () => p.hatch(move(s, dx, dy), { gap, angle: 70, w: 0.65 }));
    const hill = (x: number, a = ((x + far / 3) / FAR) * TAU) => 176 - 17 * sin(a) - 9 * sin(a * 2 + 1.3);
    p.line(along(90, (k): Pt => [k * 640, hill(k * 640)]), { w: 1 });
    for (const [at, h] of [[60, 30], [71, 36], [83, 27], [352, 24], [590, 33], [602, 26]]) {
      const x = wrap(at - far / 3, FAR), crown = move(curve([[0, -1], [0.14, -0.5], [0, -0.12], [-0.14, -0.5]], true, 5), x, hill(x), 0, h);
      p.line([crown[10], [x, hill(x)]], { w: 0.9 }); solid(crown, 0.9); shade(crown, -h * 0.14, 0, 2.4);
    }
    const farm = wrap(384 - far / 3, FAR), house = (...pts: Pt[]) => move(pts, farm, hill(farm)), roof = house([-19, -8], [-12, -19], [14, -19], [21, -8]);
    p.line(house([-15, 3], [-15, -9], [17, -9], [17, 3]), { solid: true, w: 0.9 }); solid(roof, 0.9); shade(roof, 0, 0, 2.4);
    // The eye follows him up and down, but not all the way: 37 of the 42.
    const road = (x: number) => 254 - 42 * cos(((far + x - 304) / HILL) * TAU) + 37 * cos((far / HILL) * TAU);
    const strip = (dy: number, a = 0, b = 640) => along(40, (k): Pt => [lerp(a, b, k), road(lerp(a, b, k)) + dy]);
    p.erase([...strip(-6), [640, 320], [0, 320]]);
    const rear: Pt = [-56, -R], front: Pt = [80, -R], axle: Pt = [0, -36];
    const ride = (fn: () => void) => p.at(304, lerp(road(248), road(384), 56 / 136), fn, 1, atan2(road(384) - road(248), 136));
    // Wipe what is behind him, or the trees get caught in his spokes.
    ride(() => [oval(...rear, R), oval(...front, R), [rear, [-24, -134], [50, -134], front] as Pt[]].forEach((s) => p.erase(s)));
    p.line(strip(-6), { w: 1 }); p.line(strip(11), { w: 1.6 });
    p.lines(along(3, (_, i) => strip(1.6 + i * 2, 200 + i * 17, 412 - i * 25)), { w: 0.8 });
    p.lines(verge.flatMap(([at, dy, size]) => [[-4, 6], [-3, 11], [1, 14], [4, 10], [5, 5]].map(([a, h]) =>
      move(curve([[a / 2, 0], [a * 0.7, -h * 0.6], [a * 1.6, -h]], false, 4), wrap(at - far, HILL), road(wrap(at - far, HILL)) + dy, 0, size))), { w: 0.8 });
    const lean = 0.27 - kick * 0.09 + sin(crank * 2) * 0.014, hip: Pt = [-31, -133 + sin(crank * 2) * 0.8];
    const leg = (a: number, near: boolean) => {
      const pedal = polar(21.6, a, axle), w = near ? 1.6 : 1.3;
      p.union(tube(2.6, axle, pedal), { w: 1.2 }); solid(move([[-8, -2.6], [8, -2.6], [8, 0.6], [-8, 0.6]], ...pedal), 1.2);
      // The foot swings out round the hip on a nearly straight leg, or the knee would hit the handlebar.
      const reach = lerp(apart(hip, pedal), 131, kick) + sin(kick * Math.PI) * 9, out = (near ? 0.4 : 0.58) + sin(t * TAU * 7 + a) * 0.03;
      const foot = polar(reach - 2, lerp(angle(hip, pedal), out, kick), hip), tip = lerp(0.16 + 0.22 * sin(a + 0.9), near ? -0.85 : -0.7, kick);
      const [ankle] = move([[-14, -13]], ...foot, tip), knee = joint(hip, ankle, 58, 56, -1), cuff = mix(ankle, knee, 0.06);
      solid(move(curve([[-20, -1], [-20.5, -9], [-17, -15], [-9, -14], [-2, -9], [8, -6.5], [12, -3], [11, 0], [-10, -0.5]], true, 5), ...foot, tip), w);
      const cloth = limb([hip, 14], [mix(hip, knee, 0.5), 11.5], [knee, 8.5], [mix(knee, ankle, 0.35), 8.4], [cuff, 6.6]);
      p.union(cloth, { w }); cloth.forEach((s) => (near ? shade(s) : shade(s, 0, 0, 3.4)));
      solid(move([[-1, -7.4], [7, -7.8], [7, 7.8], [-1, 7.4]], ...cuff, angle(knee, ankle)), w);
    };
    const arm = (near: boolean) => {
      const [shoulder] = move([[near ? -1 : 6, -53]], ...hip, lean), hand: Pt = near ? [30, -131] : [45, -137], w = near ? 1.6 : 1.3;
      const elbow = joint(shoulder, hand, 38, 41, 1), sleeve = limb([shoulder, 9], [elbow, 6.8], [mix(hand, elbow, 0.16), 5]);
      solid(move(oval(1, 0, 6, 4.6), ...hand, angle(elbow, hand)), 1.3); p.union(sleeve, { w });
      if (!near) sleeve.forEach((s) => shade(s, 0, 0));
    };
    const wheel = (hub: Pt) => p.at(...hub, () => {
      for (const [r, w] of [[R - 1, 2.6], [R - 4, 0.7], [R - 6.5, 1]]) p.line(oval(0, 0, r), { w });
      p.lines(along(19, (_, i) => [polar(3.6, (i / 20) * TAU + (i % 2 ? 1.25 : -1.25)), polar(R - 6.5, (i / 20) * TAU)]), { w: 0.6 });
      p.line([[R - 12, 5], [R - 7, 5.5]], { w: 1.8 }); // the valve, so that the turns can be counted
    }, 1, far / R);
    // The faster he goes the flatter it flies, and its end is the last to hear.
    const scarf = (long: number, lag: number) => p.at(-2, -62, () => {
      const wave = (s: number) => sin(t * TAU * 9 - s * 5.4 + lag) * (3 + 7 * wind(s * 0.05)) * s;
      const [a, b] = [-1, 1].map((side) => along(24, (s): Pt => [-long * s, wave(s) + side * lerp(3.4, 5.5, ease(s, 0, 0.6))]));
      solid([...a, ...[...b].reverse()]); p.lines([17, 19, 21, 23].map((i) => [a[i], b[i]]), { w: 1.2 });
      p.lines(along(4, (k) => [mix(a[24], b[24], k), polar(5, 3, mix(a[24], b[24], k))]), { w: 0.8 });
    }, 1, -0.4 - lag * 0.1 - 0.35 * (1 - wind(0.05)));

    ride(() => {
      arm(false); leg(crank + Math.PI, false); wheel(rear); wheel(front);
      for (const [hub, a, b] of [[rear, 3.08, 5.84], [front, 3.52, 5.5]] as const) solid([...oval(...hub, R + 5.5, R + 5.5, a, b), ...oval(...hub, R + 2.8, R + 2.8, b, a)], 1.2, 1);
      const seat: Pt = [-22, -101], fork = tube(2.4, [50, -113], ...curve([[57, -92], [66, -68], [72, -54], front], false, 3));
      p.union([...tube(1.8, axle, rear, seat), ...tube(2.6, seat, axle, [56, -95]), ...tube(2.4, [-19, -94], [51, -108]), ...fork], { pen: 1, w: 1.2 });
      p.union(tube(2.4, [-23, -104], [-29, -118]), { w: 1.2 }); solid(curve([[-46, -121], [-46, -126], [-10, -122], [-22, -119], [-36, -115]], true, 4));
      p.union(tube(1.8, [49, -112], [46, -125], ...curve([[52, -131], [55, -137], [48, -138], [38, -135], [25, -130]], false, 4)), { w: 1.2 });
      // The rings are 12.5 to 8 because that is how far he pushes for three turns of his feet.
      const chain: [Pt, Pt][] = [[[-56, -52], [0, -48.5]], [[0, -23.5], [-56, -36]]], slip = (((crank / TAU) * 16) % 1 + 1) % 1;
      p.lines(chain.flatMap(([a, b]) => along(11, (_, i) => [0, 0.5].map((k) => mix(a, b, min(1, (i + slip + k) / 12))))), { w: 1.7 });
      p.lines([...chain, oval(...rear, 8)], { w: 0.7 }); p.lines([oval(...rear, 3), oval(...front, 3), oval(...axle, 12.5)], { solid: true, closed: true, w: 1.4 });
      p.lines(along(4, (_, i) => [axle, polar(12, crank + (i / 5) * TAU, axle)]), { w: 1 }); leg(crank, true);
      p.at(...hip, () => {
        scarf(68, 1.3);
        const out = 9 * wind(0.04), flap = sin(t * TAU * 9 - 1) * (1 + out / 5); // held at the waist, loose below it
        const coat = curve([[-7, -61], [-15, -50], [-18.5, -36], [-15.5, -20], [-15, -8], [-20 - out, 4 - out / 2 + flap], [-23 - out * 1.4, 12 - out + flap * 1.6], [-10, 11], [4, 9], [16, 7], [14, -8], [12, -24], [13, -40], [9, -55], [2, -63]], true, 6);
        solid(coat, 1.7); shade(coat, -19, 3, 3); p.line(curve([[7, -58], [8.5, -40], [8, -22], [11, 7]]), { w: 0.8 }); scarf(50, 0);
        p.at(4.5, -80, () => {
          solid(curve([[-10, 9], [-12.5, 0], [-10, -10], [9, -11], [11.6, -1.5], [16, 3.6], [15, 5.2], [12, 5.6], [13.2, 8], [11.8, 9.4], [12, 12.5], [8.5, 15], [2, 14], [-3, 11]], true, 5));
          p.lines([curve([[12.6, 8.6], [9.5, 8.8 + kick / 2], [7.6 - kick * 1.4, 7.2 - kick]]), oval(-3, 1, 2.2, 3.4, 1.6, 6.6)], { w: 1 }); p.dot(7.8, -0.6, 1.35);
          p.hatch([[-12.5, -5], [-5.4, -4], [-5.6, 6], [-9.6, 9.5], [-12, 2]], { gap: 1.7, angle: 100, w: 0.7 });
          const cap = curve([[-14, -4], [-15.5, -11], [-10, -18], [1, -20], [11, -15.5], [13, -9], [2, -7.5]], true, 6);
          p.union([cap, curve([[8, -11], [16, -9.6], [20, -5.6], [13, -6.4], [6, -7.4]], true, 5)]); shade(cap, -17, 0, 2.4);
        }, 1, kick * 0.04 - 0.1 - lean * 0.75);
        solid(curve([[-8, -56], [-7.5, -63], [-2, -68], [7, -67], [11.5, -62], [9, -55], [0, -54]], true, 5));
      }, 1, lean);
      arm(true);
    });
  },
};
