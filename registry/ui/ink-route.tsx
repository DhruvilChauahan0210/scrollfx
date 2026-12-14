'use client';

/**
 * ink-route — a route plotted on a small map sheet as you scroll: a marker (a
 * pen, a plane, a pin, or your own) travels a hand-drawn line, turned to its
 * direction and drawing it as it goes, and each stop's name is written beside
 * the line, in a Hershey single-stroke font, as the marker passes it. The
 * marker rides svg-scroll-draw/follow's scrollFollow; the names are written
 * by scrollWrite.
 *
 * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: react, svg-scroll-draw 2.32 or later, lib/plotter and lib/route-core (installed with it).
 * Styling: Tailwind CSS with shadcn/ui tokens. The sheet fills its container
 * up to `width` px; the names and the marker keep a readable size on a phone.
 *
 * The stops are in the server HTML as a list, readable by screen readers; the
 * route, the marker and the written names are made in the browser and hidden
 * from assistive tech. Reduced motion shows the finished route, the marker at
 * its end.
 */

import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import 'svg-scroll-draw/no-flash.css';
import {
  plotRoute,
  routeSheet,
  routeStops,
  wanderingRoute,
  type RouteMarker,
  type RouteOptions,
  type RouteStop,
  type RouteTrigger,
} from '@/lib/route-core';

export type { RouteMarker, RouteStop };

export interface InkRouteProps {
  /** The stops: a name, and where it is along the route (0 to 1). Without `at`, they are spread evenly, the first at the start and the last at the end. */
  stops?: RouteStop[];
  /** The route as SVG path data in the `width` × `height` box. Left out, a wandering route is made from `seed`. */
  path?: string;
  /** Shapes the generated route and the sheet's hills. */
  seed?: number;
  /** What travels the route: a `pen`, a `plane` or a `pin`. Children replace it with your own. */
  marker?: RouteMarker;
  /** Which pen plots the route: the `accent` or the `ink`. */
  pen?: 'ink' | 'accent';
  /** The ink's colour (the names, and the route when `pen` is `ink`). */
  color?: string;
  /** The accent pen's colour. */
  accent?: string;
  /** The route's line, in px. */
  strokeWidth?: number;
  /** Turn the marker to the route's direction. Default: a plane does, a pen and a pin hold their angle. */
  rotate?: boolean;
  /** Degrees added to the marker's turn. */
  angle?: number;
  /** The point of the marker that rides the route, as a share of its box: [0, 0] its top left, [1, 1] its bottom right. */
  anchor?: [number, number];
  /** The sheet's drawing size: the route's box, in px. It is also the widest the sheet grows. */
  width?: number;
  height?: number;
  /** The names' size on a full-width sheet, in px to the em. */
  size?: number;
  /** Draw the map: neatline, graticule and hills. */
  map?: boolean;
  /** What the route is, for screen readers: the list of stops is labelled with it. */
  label?: string;
  /** `scroll`: plotted as it rises, the marker reaching the end at mid-screen. `view`: played once as it comes into view. */
  trigger?: RouteTrigger;
  /** With `view`, how long the route takes, in ms. */
  duration?: number;
  /** Your own marker, in place of a pen, plane or pin. */
  children?: ReactNode;
  className?: string;
}

const DEFAULT_STOPS: RouteStop[] = [{ label: 'Lisbon' }, { label: 'Madrid' }, { label: 'Lyon' }, { label: 'Vienna' }];

export function InkRoute({
  stops = DEFAULT_STOPS,
  path,
  seed = 1,
  marker = 'pen',
  pen = 'accent',
  color = 'currentColor',
  accent = '#e0482a',
  strokeWidth = 2.4,
  rotate,
  angle,
  anchor,
  width = 1000,
  height = 560,
  size = 22,
  map = true,
  label = 'Route',
  trigger = 'scroll',
  duration = 4200,
  children,
  className = '',
}: InkRouteProps) {
  const host = useRef<HTMLDivElement>(null);
  const control = useRef<ReturnType<typeof plotRoute> | null>(null);
  const d = useMemo(() => path ?? wanderingRoute({ seed, width, height }), [path, seed, width, height]);
  const sheet = useMemo(() => (map ? routeSheet({ seed, width, height }) : null), [map, seed, width, height]);
  const listed = routeStops(stops);
  const penColor = pen === 'accent' ? accent : color;

  const options = (): RouteOptions => ({
    stops, marker: children != null ? 'custom' : marker, rotate, angle, anchor, penColor, inkColor: color,
    strokeWidth, size, width, height, trigger, duration,
  });

  useEffect(() => {
    const drawn = plotRoute(host.current!, options());
    control.current = drawn;
    return () => {
      drawn.destroy();
      control.current = null;
    };
    // Made once; every render after hands it the props (it starts again only if they changed).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => control.current?.update(options()));

  return (
    <div
      ref={host}
      data-ink-group=""
      data-slot="route"
      className={`relative w-full ${className}`}
      style={{ aspectRatio: `${width} / ${height}`, maxWidth: width }}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden
        data-ink={trigger}
        className="absolute inset-0 size-full overflow-visible"
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {sheet && (
          <g data-slot="map">
            <path d={sheet.hills} strokeOpacity="0.22" vectorEffect="non-scaling-stroke" strokeWidth="1" />
            <path d={sheet.grid} strokeOpacity="0.28" vectorEffect="non-scaling-stroke" strokeWidth="1" />
            <path d={sheet.ticks} strokeOpacity="0.5" vectorEffect="non-scaling-stroke" strokeWidth="1" />
            <path d={sheet.rules} strokeOpacity="0.6" vectorEffect="non-scaling-stroke" strokeWidth="1" />
          </g>
        )}
        <g data-scroll-draw-pending="">
          <path data-slot="path" d={d} stroke={penColor} strokeWidth={strokeWidth} />
        </g>
        <g data-slot="stops" />
      </svg>
      <div data-slot="marker" aria-hidden className="pointer-events-none absolute left-0 top-0 w-max opacity-0">
        {children}
      </div>
      <div data-slot="labels" aria-hidden className="pointer-events-none absolute inset-0" />
      <ol aria-label={label} className="sr-only">
        {listed.map((s, i) => <li key={i}>{s.label}</li>)}
      </ol>
    </div>
  );
}
