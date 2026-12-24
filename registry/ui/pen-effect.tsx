'use client';

/**
 * pen-effect — a pen-drawn effect, playing as a loop or turned by the reader's
 * scroll. It has no background, takes the text colour for its ink, and stops
 * while it is off screen. Reduced motion shows one still moment.
 *
 * Built on svg-scroll-draw (MIT): https://github.com/DhruvilChauahan0210/scrollfx
 * Needs: react, svg-scroll-draw, lib/pen and lib/pen-play (installed with it).
 *
 *   <PenEffect effect={koi} className="max-w-md" />
 *   <PenEffect effect={gears} trigger="scroll" />
 */

import { useEffect, useRef } from 'react';
import type { Effect } from '@/lib/pen';
import { play, type PlayOptions } from '@/lib/pen-play';

export interface PenEffectProps extends PlayOptions {
  effect: Effect;
  /** What it shows, for people who cannot see it. Empty when it is decoration. */
  label?: string;
  className?: string;
}

export function PenEffect({ effect, trigger, at, accent, speed, onTime, label = effect.title, className = '' }: PenEffectProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const told = useRef(onTime);
  useEffect(() => { told.current = onTime; });
  useEffect(() => (ref.current ? play(ref.current, effect, { trigger, at, accent, speed, onTime: (t) => told.current?.(t) }) : undefined), [effect, trigger, at, accent, speed]);

  return <canvas ref={ref} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })} className={`block w-full ${className}`} style={{ aspectRatio: effect.size.join(' / ') }} />;
}
