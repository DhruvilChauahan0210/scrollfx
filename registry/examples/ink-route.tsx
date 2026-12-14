import { InkRoute } from '@/registry/ui/ink-route';
import type { Example } from './types';

export const examples: Example[] = [
  {
    name: 'default',
    title: 'Pen',
    description: 'A pen travels the route and draws it as it goes; each stop is written beside the line as the pen reaches it. The names are a list for screen readers.',
    Component: (pen) => <InkRoute {...pen} stops={[{ label: 'Lisbon' }, { label: 'Madrid' }, { label: 'Lyon' }, { label: 'Vienna' }]} />,
  },
  {
    name: 'plane',
    title: 'Plane, turned to the line',
    description: '`marker="plane"` turns to the route’s direction on screen as it flies, in the ink pen. A stop can sit anywhere along the route with `at`.',
    Component: (pen) => (
      <InkRoute
        {...pen}
        marker="plane"
        pen="ink"
        seed={4}
        stops={[{ label: 'Dubai', at: 0 }, { label: 'Muscat', at: 0.34 }, { label: 'Mumbai', at: 1 }]}
      />
    ),
  },
  {
    name: 'pin',
    title: 'Pin',
    description: 'A pin keeps upright and rides on its point, and `seed` makes a different, repeatable route.',
    Component: (pen) => <InkRoute {...pen} marker="pin" seed={7} stops={[{ label: 'Depot' }, { label: 'Stop 12' }, { label: 'Home' }]} />,
  },
  {
    name: 'custom',
    title: 'Your own marker',
    description: 'Children replace the marker: any element, anchored at its centre unless you give `anchor`. `path` takes your own route as path data.',
    Component: (pen) => (
      <InkRoute
        {...pen}
        seed={2}
        path="M60 400 C 180 420 220 200 360 230 S 560 420 680 300 S 820 120 940 150"
        stops={[{ label: 'Start' }, { label: 'The climb', at: 0.58 }, { label: 'Summit' }]}
      >
        <span className="block size-4 rounded-full border-2 border-[#e0482a] bg-background shadow-[0_0_0_5px_rgba(224,72,42,0.18)]" />
      </InkRoute>
    ),
  },
];
