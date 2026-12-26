import { plotIcon } from '@/lib/morph-core';
import { InkMorph } from '@/registry/ui/ink-morph';
import type { Example } from './types';

/** The morph laid out as a strip of frames, as a drawing shows a sequence. */
const Frames = ({ from }: { from: string }) => {
  const { at } = plotIcon({ from });
  return (
    <ol aria-hidden className="mt-10 flex flex-wrap justify-center gap-6">
      {[0, 0.25, 0.5, 0.75, 1].map((t) => (
        <li key={t} className="text-center">
          <svg viewBox="0 0 24 24" width={52} height={52} fill="none" stroke="currentColor" strokeWidth={0.55} strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground">
            <path d={at(t)} />
          </svg>
          <span className="mt-1 block font-mono text-[10px] tracking-wider text-muted-foreground">t {t}</span>
        </li>
      ))}
    </ol>
  );
};

export const examples: Example[] = [
  {
    name: 'default',
    title: 'Menu to close',
    description: 'A built-in pair, named in `from`: three lines and a cross, the third line shrinking to the crossing. It finishes as the icon reaches the middle of the screen, and scrolling back morphs it back.',
    Component: (pen) => (
      <div className="grid place-items-center py-10">
        <InkMorph {...pen} from="menu→close" size={300} strokeWidth={3.5} />
        <Frames from="menu→close" />
      </div>
    ),
  },
  {
    name: 'play',
    title: 'Play to pause',
    description: 'Drawn with the accent pen. A closed triangle becomes two closed bars: the triangle splits and one half grows a partner.',
    Component: (pen) => (
      <div className="grid place-items-center py-10">
        <InkMorph {...pen} from="play→pause" pen="accent" size={300} strokeWidth={3.5} />
      </div>
    ),
  },
  {
    name: 'check',
    title: 'Circle to check',
    description: '`from` and `to` as two props: the ring opens, and its end is drawn out into the tick.',
    Component: (pen) => (
      <div className="grid place-items-center py-10">
        <InkMorph {...pen} from="circle" to="check" size={300} strokeWidth={3.5} />
      </div>
    ),
  },
  {
    name: 'sun',
    title: 'Sun to moon',
    description: 'Eight rays shrink onto the crescent’s edge. `seed` changes the hand: the same icon, wobbled another way.',
    Component: (pen) => (
      <div className="grid place-items-center py-10">
        <InkMorph {...pen} from="sun→moon" size={300} strokeWidth={3.5} seed={3} />
      </div>
    ),
  },
  {
    name: 'chain',
    title: 'Through several',
    description: 'A list in `to` goes through each icon in turn, an equal share of the scroll window each: menu, close, plus, minus.',
    Component: (pen) => (
      <div className="grid place-items-center py-10">
        <InkMorph {...pen} from="menu" to={['close', 'plus', 'minus']} size={300} strokeWidth={3.5} />
      </div>
    ),
  },
  {
    name: 'letter',
    title: 'Your own paths',
    description: 'Path data in `from` and `to`, on the 24 grid: an asterisk of three strokes into the letter A of two. Anything that starts with a moveto will do; `grid` is the size of the square it is drawn on.',
    Component: (pen) => (
      <div className="grid place-items-center py-10">
        <InkMorph {...pen} from="M12 4V20M5 8L19 16M19 8L5 16" to="M5 20L12 4L19 20M8 14H16" label="An asterisk becoming the letter A" size={300} strokeWidth={3.5} />
      </div>
    ),
  },
];
