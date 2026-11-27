<script lang="ts" module>
  /**
   * ink-annotation — a note written in the margin by hand, the way someone
   * annotates a printout: the pen writes the words a stroke at a time as the
   * page scrolls, then reaches to what they are about with an arrow, a
   * bracket, a circle or an underline. The words are set in a Hershey
   * single-stroke font and written by svg-scroll-draw/write's scrollWrite, so
   * each line is the pen's own line, drawn once, at one steady speed.
   *
   * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
   * Needs: svelte 5, svg-scroll-draw 2.31 or later, $lib/plotter, $lib/ink-core and $lib/annotation-core (installed with it).
   * Styling: Tailwind CSS. The note is laid out beside its target, in the
   * margin: leave room there. Where there is none (a phone), it takes its
   * place in the flow where you put it, under the target, and points up.
   *
   * The note's words are in the server HTML, and each written line keeps a
   * visually hidden copy of them for screen readers; the strokes are made in
   * the browser. Reduced motion shows it written.
   */
  import type { Snippet } from 'svelte';

  export interface InkAnnotationProps {
    /** The note. `\n` breaks a line; lines also wrap at `width`. Plain ASCII: accents are dropped, curly quotes straightened. */
    text?: string;
    /** Hershey's `script` (joined up), `roman` (upright print) or `italic`. */
    font?: 'script' | 'roman' | 'italic';
    /** The size of the writing: px to the em. */
    size?: number;
    /** The widest a line runs before it wraps, in px. */
    width?: number;
    /** Which pen writes it: the `accent` (an editor's red pen) or the `ink`. */
    pen?: 'ink' | 'accent';
    /** The ink's colour. */
    color?: string;
    /** The accent pen's colour. */
    accent?: string;
    strokeWidth?: number;
    /** Where the note sits, from its target: in its margin to the `left` or `right`, or `above` or `below` it. */
    side?: 'left' | 'right' | 'above' | 'below';
    /** What the pen draws to the target once the words are written. */
    pointer?: 'arrow' | 'bracket' | 'circle' | 'underline' | 'none';
    /** What the note is about: an element or a selector (looked for in `children` first). Without one, `children` are the target; without either, the note stands alone. */
    target?: Element | string | null;
    /** The space between the pointer and the note, in px. */
    gap?: number;
    /** How far an arrow bows to one side, as a share of its length. */
    bend?: number;
    /** Shapes the pointer. */
    seed?: number;
    /** `scroll`: written as it rises, done at mid-screen. `view`: written once as it comes into view. */
    trigger?: 'scroll' | 'view';
    /** With `view`, how long the note and its pointer take, in ms. */
    duration?: number;
    /** The target, when you wrap it (or what a selector `target` is found in). */
    children?: Snippet;
    className?: string;
  }
</script>

<script lang="ts">
  import 'svg-scroll-draw/no-flash.css';
  import { annotate, noteLayout, type AnnotationOptions } from '$lib/annotation-core';

  let {
    text = 'read this twice',
    font = 'script',
    size = 40,
    width = 240,
    pen = 'accent',
    color = 'currentColor',
    accent = '#e0482a',
    strokeWidth = 1.6,
    side = 'right',
    pointer = 'arrow',
    target,
    gap,
    bend = 0.3,
    seed = 1,
    trigger = 'scroll',
    duration = 3200,
    children,
    className = '',
  }: InkAnnotationProps = $props();

  let wrapped = $state<HTMLElement | undefined>();

  // Laid out on the server as well, so a note on its own keeps its room from the first paint.
  const note = $derived(noteLayout(text, { font, size, width }));

  // The pen lays the note out and writes it in the browser; it starts again only if the options changed.
  const options = $derived<AnnotationOptions>({
    text, font, size, width, strokeWidth, side, pointer, gap, bend, seed, trigger, duration,
    color: pen === 'accent' ? accent : color,
    target: target ?? (children ? wrapped : null),
    within: wrapped,
  });

  const hostStyle = $derived(
    children || target != null
      ? 'position:absolute;left:0;top:0;width:0;height:0'
      : `position:relative;display:block;width:${note.w}px;max-width:100%;height:${note.h}px`,
  );
</script>

{#if children}
  <div class="relative {className}">
    <div bind:this={wrapped} data-slot="target" class="w-fit max-w-full">{@render children()}</div>
    <div use:annotate={options} role="note" data-slot="note" style={hostStyle}><span class="sr-only">{text}</span></div>
  </div>
{:else}
  <div use:annotate={options} role="note" data-slot="note" class={className} style={hostStyle}><span class="sr-only">{text}</span></div>
{/if}
