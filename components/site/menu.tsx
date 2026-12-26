'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { NAV } from '@/lib/site';

/** The site's places on a phone, where the header has no room for them. */
export function Menu() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', away);
    document.addEventListener('focusin', away);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('focusin', away);
    };
  }, [open]);
  return (
    <div ref={box} className="sm:hidden">
      <button ref={button} type="button" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)} className="inline-flex h-9 items-center px-2 uppercase tracking-[0.1em] text-muted-foreground hover:text-foreground aria-expanded:text-foreground">
        Menu
      </button>
      <nav id="site-menu" aria-label="Site" hidden={!open} className="absolute inset-x-0 top-14 border-y bg-background px-6">
        <ul className="divide-y">
          {NAV.map(({ label, href }) => (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)} className="flex h-11 items-center uppercase tracking-[0.16em]">{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
