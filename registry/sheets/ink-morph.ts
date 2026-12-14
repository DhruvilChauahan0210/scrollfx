import type { SheetSpec } from './types';

const icon = '[data-slot=icon]';

export const sheet: SheetSpec = {
  shape: 'box',
  scale: 3,
  view: 'max-w-2xl',
  details: [
    {
      example: 'default',
      prop: 'from="menu→close"',
      callouts: [
        { prop: 'from', note: 'menu', in: icon, at: [0.2, 0.29], side: 'left', end: 'dot' },
        { prop: 'to', note: 'close', in: icon, at: [0.75, 0.75], side: 'right', end: 'dot' },
        { prop: 'strokeWidth', note: '3.5', in: icon, at: [0.5, 0.5], side: 'left', end: 'dot' },
        { prop: 'seed', note: 'the hand', in: icon, at: [0.5, 0.71], side: 'right', end: 'dot' },
      ],
      dimensions: [{ prop: 'size', note: '300', in: icon, axis: 'y', side: 'right' }],
    },
    { example: 'play', prop: 'pen="accent"', callouts: [{ prop: 'pen', note: 'accent', in: icon, at: [0.3, 0.5], side: 'left', end: 'dot' }] },
    { example: 'check', prop: 'to="check"', callouts: [{ prop: 'to', note: 'check', in: icon, at: [0.65, 0.4], side: 'right', end: 'dot' }] },
    { example: 'sun', prop: 'seed={3}', callouts: [{ prop: 'seed', note: '3', in: icon, at: [0.5, 0.5], side: 'right', end: 'dot' }] },
    { example: 'chain', prop: 'to={[…]}', callouts: [{ prop: 'to', note: 'a list', in: icon, at: [0.5, 0.5], side: 'right', end: 'dot' }] },
    { example: 'letter', prop: 'from="M12 4V20…"', callouts: [{ prop: 'from', note: 'path data', in: icon, at: [0.5, 0.3], side: 'left', end: 'dot' }] },
  ],
  notes: [
    'The icon is drawn as pen strokes (centre lines, not filled shapes) and morphed stroke for stroke by `scrollMorph`: shapes with different numbers of lines pair up, and the extra ones fold into the nearest. Give a line a length (`0.05`, not `0`) if you want it to be paired.',
  ],
};
