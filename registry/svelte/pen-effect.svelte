<script lang="ts" module>
  /**
   * pen-effect — a pen-drawn effect, playing as a loop or turned by the reader's
   * scroll. It has no background, takes the text colour for its ink, and stops
   * while it is off screen. Reduced motion shows one still moment.
   *
   * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
   * Needs: svelte 5, svg-scroll-draw, $lib/pen and $lib/pen-play (installed with it).
   *
   *   <PenEffect effect={koi} className="max-w-md" />
   *   <PenEffect effect={gears} trigger="scroll" />
   */
  import type { Effect } from '$lib/pen';
  import { play, type PlayOptions } from '$lib/pen-play';

  export interface PenEffectProps extends PlayOptions {
    effect: Effect;
    /** What it shows, for people who cannot see it. Empty when it is decoration. */
    label?: string;
    className?: string;
  }
</script>

<script lang="ts">
  // Renamed: beside a variable called effect, $effect would mean its store.
  let { effect: drawing, trigger, at, accent, speed, onTime, label = drawing.title, className = '' }: PenEffectProps = $props();
  let canvas: HTMLCanvasElement;
  $effect(() => play(canvas, drawing, { trigger, at, accent, speed, onTime }));
</script>

<canvas
  bind:this={canvas}
  role={label ? 'img' : undefined}
  aria-label={label || undefined}
  aria-hidden={label ? undefined : 'true'}
  class="block w-full {className}"
  style:aspect-ratio={drawing.size.join(' / ')}
></canvas>
