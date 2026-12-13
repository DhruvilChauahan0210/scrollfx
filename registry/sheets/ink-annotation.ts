import type { SheetSpec } from './types';

// The note is drawn in [data-ink-group]: each line its own written <svg>, the pointer an <svg> of its own.
const line = '[data-ink-group] svg[data-scroll-write]';
const pointer = '[data-ink-group] > svg';

export const sheet: SheetSpec = {
  shape: 'box',
  scale: 3,
  view: 'max-w-3xl',
  details: [
    {
      example: 'default',
      prop: 'pointer="arrow"',
      callouts: [
        { prop: 'children', note: 'the target', in: '[data-slot=target] p', at: [0.18, 0.55], side: 'left', end: 'dot' },
        // Off the end of the first line, and over the note to the arrow: neither leader crosses a word.
        { prop: 'text', note: 'written', in: line, at: [1.01, 0.66], side: 'right', end: 'dot', phone: { in: line, at: [0.3, 0.66] } },
        { prop: 'pointer', note: 'arrow', in: pointer, at: [0.5, 0.36], side: 'right', end: 'dot', via: [{ in: '[data-ink-group]', at: [0.42, -0.28] }], phone: { in: pointer, at: [0.5, 0.5] } },
      ],
      dimensions: [{ prop: 'size', note: '40', in: line, axis: 'y', side: 'right' }],
    },
    { example: 'bracket', prop: 'pointer="bracket"', callouts: [{ prop: 'side', note: 'left', in: pointer, at: [0.3, 0.97], side: 'left', via: [{ in: pointer, at: [0.3, 1.5] }] }] },
    { example: 'circle', prop: 'pointer="circle"', callouts: [{ prop: 'target', note: '"em"', in: pointer, at: [0.98, 0.5], side: 'right' }] },
    { example: 'underline', prop: 'font="roman"', callouts: [{ prop: 'font', note: 'roman', in: line, at: [1.01, 0.66], side: 'right' }] },
    { example: 'alone', prop: 'pointer="none"', callouts: [{ prop: 'font', note: 'italic', in: line, at: [1.01, 0.66], side: 'right' }] },
  ],
};
