<script lang="ts" module>
  /**
   * navbar-morph — a site header whose icons morph instead of swapping: on a
   * phone the menu icon turns into a close as the menu opens, the theme
   * toggle's sun turns into a moon, and a dropdown's chevron turns over as it
   * opens. The icons are Lucide's, from svg-scroll-draw-icons' morph pairs
   * (menu ↔ x, sun ↔ moon, chevron-down ↔ chevron-up): at rest each is Lucide's
   * own SVG, and in between a pen moves its strokes. The mark beside the name
   * and the rule under the bar are plotted as the header arrives.
   *
   * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
   * Needs: svelte 5.20 or later ($props.id), svg-scroll-draw, svg-scroll-draw-icons 0.2 or later,
   * lib/plotter and the ink-divider component (installed with it).
   * Styling: Tailwind CSS with shadcn-svelte tokens. The name is set in `font-serif`.
   *
   * Buttons say what they do: the menu and the dropdown carry `aria-expanded`
   * and `aria-controls`, the theme toggle `aria-pressed`, the icon-only ones a
   * label. Escape closes what is open and puts focus back on its button; a click
   * outside the dropdown, or tabbing out of it, closes it too, and a link closes
   * the menu it is in. The links are plain anchors in the server HTML. It sits
   * on the page's own background and scrolls away with it: to keep it on screen,
   * pass `className="sticky top-0 bg-background"`. Reduced motion morphs at once
   * and shows the mark and the rule drawn.
   *
   * The theme: pass `dark` and `onDarkChange`, or leave them out and the toggle
   * follows the `dark` class on <html> and flips it, as mode-watcher's class
   * strategy does.
   */
  import type { MarkKind } from '$lib/plotter';

  export interface NavLink {
    label: string;
    href: string;
    /** A line under the label, in a dropdown. */
    description?: string;
  }

  /** A link, or with `items` a dropdown of links. */
  export interface NavItem {
    label: string;
    href?: string;
    items?: NavLink[];
  }

  export interface NavbarMorphProps {
    brand?: string;
    brandHref?: string;
    /** The mark plotted beside the name. */
    mark?: MarkKind;
    links?: NavItem[];
    signIn?: NavLink | null;
    cta?: NavLink | null;
    /** Show the theme toggle. */
    themeToggle?: boolean;
    /** Dark theme on or off. Leave it out and the toggle follows the `dark` class on <html> and flips it. */
    dark?: boolean;
    /** Called with the new value when the toggle is pressed (save it here). */
    onDarkChange?: (dark: boolean) => void;
    accent?: string;
    seed?: number;
    className?: string;
  }

  const LINK = 'font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground';
  const ICON_BUTTON = 'inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';
</script>

<script lang="ts">
  import { onMount } from 'svelte';
  import { scrollDraw } from 'svg-scroll-draw/svelte';
  import 'svg-scroll-draw/no-flash.css';
  import { ChevronDown, Menu, Sun } from 'svg-scroll-draw-icons/svelte/morph';
  import { logoMark, staggerFor, type Stroke } from '$lib/plotter';
  import InkDivider from './InkDivider.svelte';

  let {
    brand = 'Acme',
    brandHref = '#',
    mark = 'rings',
    links = [
      {
        label: 'Product',
        items: [
          { label: 'Dashboards', href: '#', description: 'The shape of your data at a glance.' },
          { label: 'Reports', href: '#', description: 'What changed, in your inbox each Monday.' },
          { label: 'Alerts', href: '#', description: 'A message the moment a number moves.' },
        ],
      },
      { label: 'Pricing', href: '#' },
      { label: 'Docs', href: '#' },
      { label: 'Changelog', href: '#' },
    ],
    signIn = { label: 'Sign in', href: '#' },
    cta = { label: 'Start free', href: '#' },
    themeToggle = true,
    dark = undefined,
    onDarkChange = undefined,
    accent = '#e0482a',
    seed = 5,
    className = '',
  }: NavbarMorphProps = $props();

  const id = $props.id();

  // The name's mark, plotted once as the header arrives, its outer line in the accent.
  let strokes = $state<Stroke[] | null>(null);
  onMount(() => {
    strokes = logoMark(mark, 28, seed);
  });

  // The dropdown that is open, by its place in `links` (one at a time).
  let openItem = $state<number | null>(null);
  const itemEl = (i: number) => document.getElementById(`${id}-item-${i}`);
  const closeItem = (focus = false) => {
    const i = openItem;
    openItem = null;
    if (focus && i !== null) itemEl(i)?.querySelector('button')?.focus();
  };
  $effect(() => {
    if (openItem === null) return;
    const i = openItem;
    const outside = (e: PointerEvent) => { if (!itemEl(i)?.contains(e.target as Node)) closeItem(); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  });
  const onItemBlur = (i: number, e: FocusEvent) => {
    if (openItem === i && !itemEl(i)?.contains(e.relatedTarget as Node)) closeItem();
  };

  // The phone's menu.
  let open = $state(false);
  let menuButton = $state<HTMLButtonElement>();
  const onkeydown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    if (openItem !== null) closeItem(true);
    else if (open) { open = false; menuButton?.focus(); }
  };

  // The theme. Uncontrolled, the toggle reads it from <html> once it is in the
  // browser (and keeps up with anything else that changes it), so the icon is
  // drawn in the state the page is in, with no morph on load.
  let own = $state<boolean | null>(null);
  onMount(() => {
    if (dark !== undefined) return;
    const root = document.documentElement;
    const read = () => (own = root.classList.contains('dark'));
    read();
    const watcher = new MutationObserver(read);
    watcher.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => watcher.disconnect();
  });
  const isDark = $derived(dark ?? own);
  const toggleTheme = () => {
    const next = !isDark;
    onDarkChange?.(next);
    if (dark === undefined) document.documentElement.classList.toggle('dark', next);
  };
</script>

<!-- Escape inside the header closes what is open; the buttons and links are what take focus. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<header class="relative z-30 {className}" {onkeydown}>
  <div class="mx-auto max-w-7xl px-6 sm:px-10">
    <div class="flex h-16 items-center gap-10">
      <a href={brandHref} class="flex items-center gap-2.5">
        <span class="relative size-7 shrink-0">
          {#if strokes}
            <div data-scroll-draw-pending="" use:scrollDraw={{ autoplay: true, duration: 700, stagger: staggerFor(strokes.length, 1.4), easing: 'ease-out' }} class="absolute inset-0" aria-hidden="true">
              <svg viewBox="0 0 28 28" class="size-full" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
                {#each strokes as s, i (i)}
                  {#if i === 0}<path d={s.d} stroke={accent} />{:else}<path d={s.d} />{/if}
                {/each}
              </svg>
            </div>
          {/if}
        </span>
        <span class="font-serif text-2xl tracking-[-0.02em]">{brand}</span>
      </a>

      <nav aria-label="Main" class="hidden md:block">
        <ul class="flex items-center gap-8">
          {#each links as item, i (item.label)}
            {#if item.items}
              <!-- A dropdown: the chevron turns over as it opens. -->
              <li id="{id}-item-{i}" class="relative" onfocusout={(e) => onItemBlur(i, e)}>
                <button type="button" aria-expanded={openItem === i} aria-controls="{id}-panel-{i}" class="inline-flex items-center gap-1.5 py-2 {LINK} {openItem === i ? 'text-foreground' : ''}" onclick={() => (openItem = openItem === i ? null : i)}>
                  {item.label}
                  <ChevronDown morphTo="chevron-up" active={openItem === i} class="size-3.5" strokeWidth={1.75} />
                </button>
                <div id="{id}-panel-{i}" hidden={openItem !== i} class="absolute left-0 top-full z-50 mt-3 w-80 rounded-[3px] border bg-card p-2 shadow-[0_18px_40px_-20px_rgba(40,30,10,.35)]">
                  <ul>
                    {#each item.items as l (l.label)}
                      <li>
                        <a href={l.href} class="block rounded-[2px] px-4 py-3 transition-colors hover:bg-accent" onclick={() => closeItem()}>
                          <span class="block font-serif text-lg tracking-[-0.01em]">{l.label}</span>
                          {#if l.description}<span class="mt-0.5 block text-sm text-muted-foreground">{l.description}</span>{/if}
                        </a>
                      </li>
                    {/each}
                  </ul>
                </div>
              </li>
            {:else}
              <li><a href={item.href} class="py-2 {LINK}">{item.label}</a></li>
            {/if}
          {/each}
        </ul>
      </nav>

      <div class="ml-auto flex items-center gap-2">
        {#if themeToggle}
          <!-- The theme toggle: the sun turns into a moon. -->
          <button type="button" aria-label="Dark theme" aria-pressed={!!isDark} class={ICON_BUTTON} onclick={toggleTheme}>
            {#if isDark === null}<span class="size-[18px]"></span>{:else}<Sun morphTo="moon" active={isDark} class="size-[18px]" strokeWidth={1.5} />{/if}
          </button>
        {/if}
        {#if signIn}<a href={signIn.href} class="hidden px-3 py-2 md:inline-block {LINK}">{signIn.label}</a>{/if}
        {#if cta}
          <a href={cta.href} class="hidden h-10 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-transform hover:-translate-y-px md:inline-flex">{cta.label}</a>
        {/if}
        <!-- The phone's menu: the three bars turn into a close as it opens. -->
        <button bind:this={menuButton} type="button" aria-label="Menu" aria-expanded={open} aria-controls="{id}-menu" class="{ICON_BUTTON} md:hidden" onclick={() => (open = !open)}>
          <Menu morphTo="x" active={open} class="size-5" strokeWidth={1.5} />
        </button>
      </div>
    </div>
    <!-- The rule under the bar: ruled twice, ink then accent, as the header arrives. -->
    <InkDivider variant="sketchy" trigger="view" duration={1400} {seed} {accent} />
  </div>

  <div id="{id}-menu" hidden={!open} class="md:hidden">
    <nav aria-label="Main" class="mx-auto max-w-7xl px-6 pb-8 pt-2 sm:px-10">
      <ul>
        {#each links as item (item.label)}
          <li class="border-b">
            {#if item.items}
              <p class="pt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{item.label}</p>
              <ul class="pb-3 pt-1">
                {#each item.items as l (l.label)}
                  <li><a href={l.href} class="block py-2 font-serif text-2xl tracking-[-0.02em]" onclick={() => (open = false)}>{l.label}</a></li>
                {/each}
              </ul>
            {:else}
              <a href={item.href} class="block py-4 font-serif text-2xl tracking-[-0.02em]" onclick={() => (open = false)}>{item.label}</a>
            {/if}
          </li>
        {/each}
      </ul>
      <div class="mt-8 flex items-center gap-3">
        {#if cta}
          <a href={cta.href} class="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-foreground px-6 text-[15px] font-medium text-background" onclick={() => (open = false)}>{cta.label}</a>
        {/if}
        {#if signIn}
          <a href={signIn.href} class="inline-flex h-12 flex-1 items-center justify-center rounded-full border px-6 text-[15px] font-medium" onclick={() => (open = false)}>{signIn.label}</a>
        {/if}
      </div>
    </nav>
  </div>
</header>
