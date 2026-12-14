/**
 * icon-paths — a small set of icons as a plotter draws them, for ink-morph:
 * each is a few pen strokes (centre lines, not outlines) on a 24 × 24 grid,
 * and the pairs that morph well into each other. Plain path data, so your own
 * icons can sit beside them: anything that starts with a moveto will do.
 *
 * Part of scrollfx (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 */

/** The icons, by name. Every one is `fill="none"` line work to be drawn with a round pen. */
export const ICONS = {
  menu: 'M4 7H20M4 12H20M4 17H20',
  // A third, tiny line at the crossing, so menu's three lines have three to go to.
  close: 'M6 6L18 18M18 6L6 18M12 12h.05',
  play: 'M8 5L19 12L8 19Z',
  pause: 'M7.5 5H10.5V19H7.5ZM13.5 5H16.5V19H13.5Z',
  circle: 'M12 3A9 9 0 1 1 11.99 3Z',
  check: 'M4.5 12.5L9.5 17.5L19.5 6.5',
  sun: 'M16.5 12A4.5 4.5 0 1 1 7.5 12A4.5 4.5 0 1 1 16.5 12ZM12 2.5V5M12 19V21.5M2.5 12H5M19 12H21.5M5.3 5.3L7.1 7.1M16.9 16.9L18.7 18.7M5.3 18.7L7.1 16.9M16.9 7.1L18.7 5.3',
  // Eight specks, one for each of the sun's rays to shrink to: seven sit on its edge, the eighth is a star.
  // (A line must have a little length, 0.05, for the morph to pair it with a ray; a zero length is dropped.)
  moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4A7 7 0 0 0 20 14.5ZM20 14.5h.05M18 18h.05M12 20.7h.05M5.8 18.2h.05M3.3 12h.05M6 6h.05M9.5 4h.05M16 6h.05',
  plus: 'M12 5V19M5 12H19',
  minus: 'M12 12v.05M5 12H19',
} as const;

export type IconName = keyof typeof ICONS;

/** The pairs that morph well, by name: `from="menu→close"`. */
export const ICON_PAIRS = ['menu→close', 'play→pause', 'circle→check', 'sun→moon', 'plus→minus'] as const;
export type IconPair = (typeof ICON_PAIRS)[number];
