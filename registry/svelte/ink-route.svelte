<script lang="ts" module>
  /**
   * ink-route — a route plotted on a small map sheet as you scroll: a marker (a
   * pen, a plane, a pin, or your own) travels a hand-drawn line, turned to its
   * direction and drawing it as it goes, and each stop's name is written beside
   * the line, in a Hershey single-stroke font, as the marker passes it. The
   * marker rides svg-scroll-draw/follow's scrollFollow; the names are written
   * by scrollWrite.
   *
   * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
   * Needs: svelte 5, svg-scroll-draw 2.32 or later, $lib/plotter and $lib/route-core (installed with it).
   * Styling: Tailwind CSS with shadcn/ui tokens. The sheet fills its container
   * up to `width` px; the names and the marker keep a readable size on a phone.
   *
   * The stops are in the server HTML as a list, readable by screen readers; the
   * route, the marker and the written names are made in the browser and hidden
   * from assistive tech. Reduced motion shows the finished route, the marker at
   * its end.
   */
  import type { Snippet } from 'svelte';

  export interface RouteStop {
    label: string;
    /** How far along the route it is, 0 to 1. Without it, the stops are spread evenly, the first at the start and the last at the end. */
    at?: number;
  }

  export interface InkRouteProps {
    /** The stops: a name, and where it is along the route (0 to 1). Without `at`, they are spread evenly. */
    stops?: RouteStop[];
    /** The route as SVG path data in the `width` × `height` box. Left out, a wandering route is made from `seed`. */
    path?: string;
    /** Shapes the generated route and the sheet's hills. */
    seed?: number;
    /** What travels the route: a `pen`, a `plane` or a `pin`. Children replace it with your own. */
    marker?: 'pen' | 'plane' | 'pin';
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
    trigger?: 'scroll' | 'view';
    /** With `view`, how long the route takes, in ms. */
    duration?: number;
    /** Your own marker, in place of a pen, plane or pin. */
    children?: Snippet;
    className?: string;
  }
</script>

<script lang="ts">
  import 'svg-scroll-draw/no-flash.css';
  import { plotRoute, routeSheet, routeStops, wanderingRoute, type RouteOptions } from '$lib/route-core';

  let {
    stops = [{ label: 'Lisbon' }, { label: 'Madrid' }, { label: 'Lyon' }, { label: 'Vienna' }],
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
  }: InkRouteProps = $props();

  const d = $derived(path ?? wanderingRoute({ seed, width, height }));
  const sheet = $derived(map ? routeSheet({ seed, width, height }) : null);
  const listed = $derived(routeStops(stops));
  const penColor = $derived(pen === 'accent' ? accent : color);

  // The pen lays the route out and rides it in the browser; it starts again only if the options changed.
  const options = $derived<RouteOptions>({
    stops, marker: children ? 'custom' : marker, rotate, angle, anchor, penColor, inkColor: color,
    strokeWidth, size, width, height, trigger, duration,
  });
</script>

<div
  use:plotRoute={options}
  data-ink-group=""
  data-slot="route"
  class="relative w-full {className}"
  style="aspect-ratio:{width} / {height};max-width:{width}px"
>
  <svg
    viewBox="0 0 {width} {height}"
    aria-hidden="true"
    data-ink={trigger}
    class="absolute inset-0 size-full overflow-visible"
    fill="none"
    stroke={color}
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    {#if sheet}
      <g data-slot="map">
        <path d={sheet.hills} stroke-opacity="0.22" vector-effect="non-scaling-stroke" stroke-width="1" />
        <path d={sheet.grid} stroke-opacity="0.28" vector-effect="non-scaling-stroke" stroke-width="1" />
        <path d={sheet.ticks} stroke-opacity="0.5" vector-effect="non-scaling-stroke" stroke-width="1" />
        <path d={sheet.rules} stroke-opacity="0.6" vector-effect="non-scaling-stroke" stroke-width="1" />
      </g>
    {/if}
    <g data-scroll-draw-pending="">
      <path data-slot="path" {d} stroke={penColor} stroke-width={strokeWidth} />
    </g>
    <g data-slot="stops"></g>
  </svg>
  <div data-slot="marker" aria-hidden="true" class="pointer-events-none absolute left-0 top-0 w-max opacity-0">{#if children}{@render children()}{/if}</div>
  <div data-slot="labels" aria-hidden="true" class="pointer-events-none absolute inset-0"></div>
  <ol aria-label={label} class="sr-only">
    {#each listed as s}<li>{s.label}</li>{/each}
  </ol>
</div>
