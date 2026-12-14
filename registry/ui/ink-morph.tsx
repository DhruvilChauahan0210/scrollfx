'use client';

/**
 * ink-morph — an icon plotted in pen strokes that morphs into another as the
 * reader scrolls: a menu into a close, a play into a pause, a circle into a
 * check, a sun into a moon, or your own path data. svg-scroll-draw/morph's
 * scrollMorph carries the strokes from one shape to the next, finishing
 * exactly as the icon reaches the middle of the screen; the plotter's hand
 * gives every line its slight wobble.
 *
 * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: react, svg-scroll-draw 2.32 or later, lib/plotter, lib/icon-paths and lib/morph-core (installed with it).
 * Styling: Tailwind CSS; the ink is `currentColor`.
 *
 * The icon is in the server HTML as its first shape (an `<svg role="img">`
 * with its `label`; with `decorative`, beside text that says it, no role and
 * hidden from screen readers); the morph runs in the browser. Reduced motion
 * shows the last shape.
 */

import { useEffect, useMemo, useRef } from 'react';
import { iconLabel, morphIcon, plotIcon, type MorphTrigger } from '@/lib/morph-core';
import { ICON_PAIRS } from '@/lib/icon-paths';

export type { IconName, IconPair } from '@/lib/icon-paths';

export interface InkMorphProps {
  /**
   * The icon it starts as: a name (`menu` `close` `play` `pause` `circle`
   * `check` `sun` `moon` `plus` `minus`), path data starting with a moveto, or
   * a pair or chain of names: `menu→close`, `play→pause→play`.
   */
  from?: string;
  /** What it morphs into, then into: a name, path data, or a list of them to go through in turn. Leave it out when `from` is a pair. */
  to?: string | readonly string[];
  /** The icon's width and height, in px. */
  size?: number;
  /** Which pen draws it: the `ink`, or the `accent` (the vermilion one). */
  pen?: 'ink' | 'accent';
  /** The ink's colour. */
  color?: string;
  /** The accent pen's colour. */
  accent?: string;
  /** The pen's width, in px at `size`. */
  strokeWidth?: number;
  /** `scroll`: morphs as it rises, done at mid-screen. `view`: played once as it comes into view. */
  trigger?: MorphTrigger;
  /** With `view`, how long each step takes, in ms. */
  duration?: number;
  /** Shapes the pen's wobble: the same seed, the same hand. */
  seed?: number;
  /** How unsteady the hand is: 0 draws it ruled, 1 is a plotter's, 2 a tired one's. */
  wobble?: number;
  /** The size of the square your own path data is drawn on (24 for the built-in icons). */
  grid?: number;
  /** What a screen reader says it is; by default, the icons' names (`menu to close`). */
  label?: string;
  /** An ornament beside text that says what it is: no image role, and hidden from screen readers. */
  decorative?: boolean;
  className?: string;
}

/** The built-in pairs, for a picker: `<InkMorph from={pair} />`. */
export const INK_MORPH_PAIRS = ICON_PAIRS;

export function InkMorph({
  from = 'menu→close',
  to,
  size = 96,
  pen = 'ink',
  color = 'currentColor',
  accent = '#e0482a',
  strokeWidth = 2.5,
  trigger = 'scroll',
  duration = 1400,
  seed = 1,
  wobble = 1,
  grid = 24,
  label,
  decorative = false,
  className = '',
}: InkMorphProps) {
  const svg = useRef<SVGSVGElement>(null);
  const toKey = typeof to === 'string' ? to : to?.join('\n');
  // Plotted on the server as well, so the first paint is the first icon.
  const icon = useMemo(() => plotIcon({ from, to: toKey?.split('\n'), grid, seed, wobble }), [from, toKey, grid, seed, wobble]);
  const control = useRef<ReturnType<typeof morphIcon> | null>(null);
  const options = { from, to: toKey?.split('\n'), grid, seed, wobble, trigger, duration };

  useEffect(() => {
    const drawn = morphIcon(svg.current!, options);
    control.current = drawn;
    return () => {
      drawn.destroy();
      control.current = null;
    };
    // Made once; every render after hands it the props (it starts again only if they changed).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => control.current?.update(options));

  return (
    <svg
      ref={svg}
      data-slot="icon"
      data-ink={trigger}
      data-ink-morph=""
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label ?? iconLabel(from, to) })}
      width={size}
      height={size}
      viewBox={`0 0 ${grid} ${grid}`}
      className={`block shrink-0 overflow-visible ${className}`}
      fill="none"
      stroke={pen === 'accent' ? accent : color}
      strokeWidth={(strokeWidth * grid) / size}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icon.steps[0] ?? ''} />
    </svg>
  );
}
