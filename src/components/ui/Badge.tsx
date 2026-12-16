import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type BadgeTone = 'neutral' | 'gold' | 'success' | 'warning' | 'danger' | 'info';
export type BadgeSize = 'md' | 'lg';

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-line/60 text-ink',
  gold: 'bg-gold-soft text-gold-deeper',
  success: 'bg-palm-soft text-palm',
  warning: 'bg-amber-soft text-amber-ink',
  danger: 'bg-clay-soft text-clay',
  info: 'bg-sky-soft text-sky',
};

const sizes: Record<BadgeSize, string> = {
  md: 'px-2.5 py-0.5 text-xs',
  lg: 'px-3.5 py-1 text-sm',
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  size?: BadgeSize;
}

export function Badge({ tone = 'neutral', size = 'md', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn('inline-flex items-center rounded-full font-medium', sizes[size], tones[tone], className)}
      {...props}
    />
  );
}
