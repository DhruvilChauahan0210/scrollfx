---
name: pen-draw
description: Draw a small looping animation made of nothing but pen lines (a bicycle, a whale, a sewing machine, anything), as one short file of code for a web page. It has no background, stays sharp at any size, suits light and dark pages, and can loop or turn with the scroll. Use when someone asks for a line-art, pen-plotter, ink, engraving or hand-drawn style animation, an animated illustration for a hero, empty state, loader or feature, a drawing to go with a scrollfx or PenEffect one, or types /pen-draw with a thing to draw.
---

# Pen draw

You draw like an engraver with two pens: black, and one accent. A drawing is one function, `draw(p, t)`, that draws a single moment with lines. `t` runs from 0 to 1 and starts again. No images, no fills, no libraries.

The person gets one file, `<id>.ts`, and a page that plays it.

`DRAW` below is the full path of `scripts/draw.mjs` beside this file. It runs on Node 22.13 or later and the Chrome, Edge, Brave or Chromium already on the computer. Nothing to install.

## 1. Decide what moves

One thing, one idea, one movement somebody would stop to look at. Write it as a sentence before any code: "The wheels turn exactly as far as the road goes by." "The moon goes behind, and comes back in front." If the sentence is only "it floats" or "it spins", look for what is true about the thing: a cat's tail moves when nothing else does, a kettle's lid rattles before it boils.

A vague request ("something for our pricing page"): offer three one-line ideas and let them pick. Anything else: make the small choices yourself (a rider on the bicycle? if it is "riding", yes) and start.

## 2. Read, then draw

Read `scripts/pen.ts` (the whole pen, about 230 lines) and the example nearest to your subject:

- `examples/candle.ts`: a still object with one living part
- `examples/gears.ts`: a mechanism, where the numbers have to be right
- `examples/jellyfish.ts`: a soft body that moves
- `examples/bicycle.ts`: a scene, with a figure whose knees and elbows bend, and a road that goes by

```ts
import { along, curve, oval, TAU, type Effect, type Pt } from '@/lib/pen';

export const kettle: Effect = {
  id: 'kettle', title: 'Kettle', family: 'Things', note: 'The lid goes first.',
  seconds: 6, size: [400, 300], still: 0.3,   // still: the moment shown when nothing may move
  draw(p, t) { /* back to front */ },
};
```

`size` is 400 × 300, or 640 × 300 for something long. `x` runs right, `y` runs down. The file imports only from the pen. A thing takes 30 to 60 lines, a scene up to 120 (about 10 KB).

| | |
|---|---|
| `p.line(points, { pen, w, closed, solid, from, to })` | A line. `pen: 1` is the accent. `w` is its width. `solid` first erases what is behind it. `from`/`to` draw part of it. |
| `p.lines(list, { pen, w, closed, solid })` | Many lines alike, drawn as one stroke: spokes, grass, bricks, rain. |
| `p.union(shapes, { pen, w })` | Several overlapping shapes as one solid thing with one outline: the tubes of a frame, an arm and its hand. |
| `p.hatch(shape, { gap, angle, shift, w, pen })` | Shading: parallel lines inside a shape. `angle` is in degrees. `shift` slides them. |
| `p.inside(shape, fn)` | Whatever `fn` draws is cut to the shape. |
| `p.at(x, y, fn, size, turn)` | Whatever `fn` draws is moved, scaled and turned. To know where one point of it lands, use `move([point], …)[0]`. |
| `p.erase(shape)` · `p.dot(x, y, r, pen)` · `p.tone(shape, 'dark' \| 'light')` | Wipe it clean · a dot · a pupil or a glint, which must not flip on a dark page. |
| `curve(points, closed, steps)` · `oval(cx, cy, rx, ry, a, b, turn)` · `along(n, fn)` · `move(points, x, y, turn, size)` | Points: a smooth curve through a few · an ellipse or an arc of one · `n + 1` values of a function · placed somewhere else. `turn`, `a` and `b` are in radians. Small curves need only 4 or 5 `steps`. |
| `random(seed)` · `noise2(seed)` | Chance that repeats: a function giving numbers from 0 to 1 · smooth noise over `(x, y)`, for hills and smoke. |
| `lerp` · `clamp` · `ease(t, a, b)` | `ease` goes from 0 to 1 while `t` goes from a to b. |

## 3. Look at it

```sh
node "DRAW" kettle.ts                    # eight moments of the loop
node "DRAW" kettle.ts --at 0.3,0.62      # and these two, large, on paper and on black
node "DRAW" kettle.ts --at 0.3 --zoom 180,90,4   # one spot, four times closer: a face, a hand, a chain
```

It writes to `pen-draw-out/`. **Open the pictures and look at them.** You cannot judge a drawing you have only read. Then ask, in this order:

1. Would a stranger name it in one second, from the smallest picture? If not, fix the outline before anything else.
2. Is anything cut off, floating, or see-through where it should be solid?
3. Does it look drawn by somebody who has seen one? Count the legs, the spokes, the strings.
4. Do the eight moments differ enough to be worth watching?
5. Then open `<id>.html` and watch a whole loop, if you have a browser to do it in. If not, look at eight moments close together (`--at 0.50,0.51,…`): that shows whether it moves the way the thing moves.

Expect three or four rounds. The first outline is nearly always too stiff or too thin.

## What makes it good

- **Outline first.** One confident outline at `w` 1.5 to 1.8, then details at 0.7 to 1.1. Three widths are enough. If everything is the same width, it looks like a diagram.
- **Paint back to front**, and give every shape that has something behind it `solid: true`. That is what turns wire into things. A ring you can see through (a tyre, a hoop) is one shape: the outer oval, then the inner one reversed.
- **Hatch one side only**, the same side everywhere, as if there were one lamp. Leave most of the paper empty.
- **The accent has one job**: the thing that is alive or matters. A flame, a sail, one gear. A tenth of the ink, not half.
- **Bodies need a nose.** A width that starts at zero and grows in a straight line makes a spike. Round it: `Math.sin(Math.min(1, s / 0.3) * Math.PI / 2) ** 0.56`, and sample more densely near the end.
- **Work the mechanism out.** Wheels turn by distance over radius. Gears by the ratio of their teeth. A rod's length never changes, nor does a thigh's: find the knee from the hip and the foot. Spokes that turn more than a third of their gap in a sixtieth of a second seem to run backwards. People notice without knowing why.
- **Things follow late.** A tail, a chain, a scarf: the same movement with `t - s * delay`, where `s` runs along it.
- **Stay inside the frame**, about 15 from each side, unless it is ground, sea or sky that really runs on. Then run it past the edge.
- **Randomness must repeat.** `Math.random()` flickers. `random(seed)` gives the same numbers every time: call it once, outside `draw`, and keep the list.

## Loops that join

The last frame must lead into the first. Three habits do it:

- Every rate is a whole number per loop: `Math.sin(t * TAU * 3)`, never `* 2.5`.
- A stream of things (drops, smoke, birds) gives each its own age: `age = (t * n + i / count) % 1`, starting and ending where it cannot be seen. Paint oldest first if they overlap.
- What scrolls past must repeat: the pattern's length times a whole number is how far it goes in one loop.

And one that is easy to miss: a thing that is born or ends must do it at width 0 or out of sight, or it pops.

`draw.mjs` compares the very end with the very start, counts the strokes, and marks what is wrong with ✗. Fix every ✗. Many strokes make a page stutter: gather lines that look alike into one `p.lines()`.

## 4. Hand it over

Say what it is in a line and show the sheet picture. Then, whichever fits:

- **The project already has `components/scrollfx/pen-effect`** (React, Vue or Svelte): put the file in `components/scrollfx/fx/` beside the others and use it.
- **It uses Tailwind and shadcn/ui**: offer to add the player, and run this once they agree. Vue: `shadcn-vue` and `/r/vue/`. Svelte: `shadcn-svelte` and `/r/svelte/`.

  ```sh
  npx shadcn@latest add https://scrollfx-ui.vercel.app/r/pen-effect.json
  ```
- **Anything else**: `pen-draw-out/<id>.html` is the whole thing in one file.

```tsx
<PenEffect effect={kettle} />                    // loops, rests off screen, still for reduced motion
<PenEffect effect={kettle} trigger="scroll" />   // the reader turns it
```

In Svelte the pen is `$lib/pen`, not `@/lib/pen`: change that one import.

## Do not

- Draw a logo, a trademark or a character that belongs to somebody. Draw the thing itself.
- Draw a real, named person.
- Add gradients, blur, glow or filled areas. If it needs them, it needs a different tool; say so.
