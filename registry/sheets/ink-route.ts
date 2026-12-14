import type { SheetSpec } from './types';

const route = '[data-slot=route] [data-slot=path]';
const name = '[data-slot=labels] > span';
const marker = '[data-slot=marker]';
// The last stop: the pen ends on it (the marker itself travels, so a leader cannot hold it).
const last = '[data-slot=stops] circle:last-child';

export const sheet: SheetSpec = {
  shape: 'box',
  scale: 3,
  view: 'max-w-4xl',
  details: [
    {
      example: 'default',
      prop: 'marker="pen"',
      callouts: [
        // Off the left edge of the first name, so the leader never crosses a word.
        { prop: 'stops', note: 'written', in: name, at: [-0.03, 0.55], side: 'left', end: 'dot' },
        // The route's low point, in the empty left of the sheet (the default seed's).
        { prop: 'path', note: 'or seed', in: route, at: [0.22, 0.99], side: 'left', end: 'dot', phone: { in: route, at: [0.5, 0.9] } },
        { prop: 'marker', note: 'pen, ends here', in: last, at: [0.5, 0.5], side: 'right', end: 'dot' },
      ],
      dimensions: [{ prop: 'width', note: '1000', in: '[data-slot=route]', axis: 'x' }],
    },
    { example: 'plane', prop: 'marker="plane"', callouts: [{ prop: 'rotate', note: 'follows the line', in: marker, at: [0.5, 0.5], side: 'right' }] },
    { example: 'pin', prop: 'marker="pin"', callouts: [{ prop: 'rotate', note: 'upright', in: marker, at: [0.5, 0.4], side: 'right' }] },
    { example: 'custom', prop: 'children', callouts: [{ prop: 'anchor', note: 'centre', in: marker, at: [0.5, 0.5], side: 'right' }] },
  ],
};
