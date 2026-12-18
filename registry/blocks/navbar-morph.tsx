'use client';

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
 * Needs: react, svg-scroll-draw, svg-scroll-draw-icons 0.2 or later, lib/plotter
 * and the ink-divider component (installed with it).
 * Styling: Tailwind CSS with shadcn/ui tokens. The name is set in `font-serif`.
 *
 * Buttons say what they do: the menu and the dropdown carry `aria-expanded`
 * and `aria-controls`, the theme toggle `aria-pressed`, the icon-only ones a
 * label. Escape closes what is open and puts focus back on its button; a click
 * outside the dropdown, or tabbing out of it, closes it too, and a link closes
 * the menu it is in. The links are plain anchors in the server HTML. It sits
 * on the page's own background and scrolls away with it: to keep it on screen,
 * pass `className="sticky top-0 bg-background"`. Reduced motion morphs at once
 * and shows the mark and the rule drawn.
 */

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ScrollDraw } from 'svg-scroll-draw/react';
import 'svg-scroll-draw/no-flash.css';
import { ChevronDown, Menu, Sun } from 'svg-scroll-draw-icons/react/morph';
import { logoMark, staggerFor, type MarkKind, type Stroke } from '@/lib/plotter';
import { InkDivider } from '@/components/scrollfx/ink-divider';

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
  /**
   * Dark theme on or off. Leave it out and the toggle follows the `dark` class
   * on <html> and flips it, as shadcn/ui's class strategy does.
   */
  dark?: boolean;
  /** Called with the new value when the toggle is pressed (save it here). */
  onDarkChange?: (dark: boolean) => void;
  accent?: string;
  seed?: number;
  className?: string;
}

const DEFAULT_LINKS: NavItem[] = [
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
];

const LINK = 'font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground';
const ICON_BUTTON = 'inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

/** The name's mark, plotted once as the header arrives, its outer line in the accent. */
function BrandMark({ kind, seed, accent }: { kind: MarkKind; seed: number; accent: string }) {
  const [strokes, setStrokes] = useState<Stroke[] | null>(null);
  useEffect(() => setStrokes(logoMark(kind, 28, seed)), [kind, seed]);
  return (
    <span className="relative size-7 shrink-0">
      {strokes && (
        <ScrollDraw autoplay duration={700} stagger={staggerFor(strokes.length, 1.4)} easing="ease-out" className="absolute inset-0" aria-hidden>
          <svg viewBox="0 0 28 28" className="size-full" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            {strokes.map((s, i) => <path key={i} d={s.d} stroke={i === 0 ? accent : undefined} />)}
          </svg>
        </ScrollDraw>
      )}
    </span>
  );
}

/** A dropdown: the chevron turns over as it opens. */
function Dropdown({ item }: { item: NavItem & { items: NavLink[] } }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLLIElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) { setOpen(false); button.current?.focus(); }
  };
  return (
    <li ref={box} className="relative" onKeyDown={onKeyDown} onBlur={(e) => { if (!box.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <button ref={button} type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={`inline-flex items-center gap-1.5 py-2 ${LINK} ${open ? 'text-foreground' : ''}`}>
        {item.label}
        <ChevronDown morphTo="chevron-up" active={open} className="size-3.5" strokeWidth={1.75} />
      </button>
      <div id={id} hidden={!open} className="absolute left-0 top-full z-50 mt-3 w-80 rounded-[3px] border bg-card p-2 shadow-[0_18px_40px_-20px_rgba(40,30,10,.35)]">
        <ul>
          {item.items.map((l) => (
            <li key={l.label}>
              <a href={l.href} onClick={() => setOpen(false)} className="block rounded-[2px] px-4 py-3 transition-colors hover:bg-accent">
                <span className="block font-serif text-lg tracking-[-0.01em]">{l.label}</span>
                {l.description && <span className="mt-0.5 block text-sm text-muted-foreground">{l.description}</span>}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

/** The theme toggle: the sun turns into a moon. */
function ThemeToggle({ dark, onDarkChange }: { dark?: boolean; onDarkChange?: (dark: boolean) => void }) {
  // Uncontrolled, the toggle reads the theme from <html> once it is in the
  // browser (and keeps up with anything else that changes it), so the icon is
  // drawn in the state the page is in, with no morph on load.
  const [own, setOwn] = useState<boolean | null>(null);
  useEffect(() => {
    if (dark !== undefined) return;
    const root = document.documentElement;
    const read = () => setOwn(root.classList.contains('dark'));
    read();
    const watch = new MutationObserver(read);
    watch.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => watch.disconnect();
  }, [dark]);
  const on = dark ?? own;
  const toggle = () => {
    const next = !on;
    onDarkChange?.(next);
    if (dark === undefined) document.documentElement.classList.toggle('dark', next);
  };
  return (
    <button type="button" aria-label="Dark theme" aria-pressed={!!on} onClick={toggle} className={ICON_BUTTON}>
      {on === null ? <span className="size-[18px]" /> : <Sun morphTo="moon" active={on} className="size-[18px]" strokeWidth={1.5} />}
    </button>
  );
}

export function NavbarMorph({
  brand = 'Acme',
  brandHref = '#',
  mark = 'rings',
  links = DEFAULT_LINKS,
  signIn = { label: 'Sign in', href: '#' },
  cta = { label: 'Start free', href: '#' },
  themeToggle = true,
  dark,
  onDarkChange,
  accent = '#e0482a',
  seed = 5,
  className = '',
}: NavbarMorphProps) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const menuButton = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) { setOpen(false); menuButton.current?.focus(); }
  };

  return (
    <header className={`relative z-30 ${className}`} onKeyDown={onKeyDown}>
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="flex h-16 items-center gap-10">
          <a href={brandHref} className="flex items-center gap-2.5">
            <BrandMark kind={mark} seed={seed} accent={accent} />
            <span className="font-serif text-2xl tracking-[-0.02em]">{brand}</span>
          </a>

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-8">
              {links.map((item) =>
                item.items ? (
                  <Dropdown key={item.label} item={item as NavItem & { items: NavLink[] }} />
                ) : (
                  <li key={item.label}>
                    <a href={item.href} className={`py-2 ${LINK}`}>{item.label}</a>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {themeToggle && <ThemeToggle dark={dark} onDarkChange={onDarkChange} />}
            {signIn && <a href={signIn.href} className={`hidden px-3 py-2 md:inline-block ${LINK}`}>{signIn.label}</a>}
            {cta && (
              <a href={cta.href} className="hidden h-10 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background transition-transform hover:-translate-y-px md:inline-flex">
                {cta.label}
              </a>
            )}
            {/* The phone's menu: the three bars turn into a close as it opens. */}
            <button ref={menuButton} type="button" aria-label="Menu" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(!open)} className={`${ICON_BUTTON} md:hidden`}>
              <Menu morphTo="x" active={open} className="size-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
        {/* The rule under the bar: ruled twice, ink then accent, as the header arrives. */}
        <InkDivider variant="sketchy" trigger="view" duration={1400} seed={seed} accent={accent} />
      </div>

      <div id={menuId} hidden={!open} className="md:hidden">
        <nav aria-label="Main" className="mx-auto max-w-7xl px-6 pb-8 pt-2 sm:px-10">
          <ul>
            {links.map((item) => (
              <li key={item.label} className="border-b">
                {item.items ? (
                  <>
                    <p className="pt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{item.label}</p>
                    <ul className="pb-3 pt-1">
                      {item.items.map((l) => (
                        <li key={l.label}>
                          <a href={l.href} onClick={close} className="block py-2 font-serif text-2xl tracking-[-0.02em]">{l.label}</a>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <a href={item.href} onClick={close} className="block py-4 font-serif text-2xl tracking-[-0.02em]">{item.label}</a>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex items-center gap-3">
            {cta && (
              <a href={cta.href} onClick={close} className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-foreground px-6 text-[15px] font-medium text-background">
                {cta.label}
              </a>
            )}
            {signIn && (
              <a href={signIn.href} onClick={close} className="inline-flex h-12 flex-1 items-center justify-center rounded-full border px-6 text-[15px] font-medium">
                {signIn.label}
              </a>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
