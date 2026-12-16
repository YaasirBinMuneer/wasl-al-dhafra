import {
  BadgeCheck, CalendarCheck, Compass, Heart, MapPin, QrCode, ShoppingBasket, type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import type { StampType } from '@/services/contracts/passport';

/** Wavy circle (scalloped edge) for event stamps. */
const SCALLOP = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const r = 40 + 3.2 * Math.cos(a * 14);
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
})();

interface Design {
  icon: LucideIcon;
  ink: string; // text colour class: the "ink" of the stamp
  shape: React.ReactNode;
}

const common = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

/** One distinct outline per stamp type, so they can be told apart at a glance and without colour. */
const DESIGNS: Record<StampType, Design> = {
  qr_scan: {
    icon: QrCode, ink: 'text-gold-dark',
    shape: (
      <>
        <rect x="14" y="14" width="72" height="72" rx="8" fill="currentColor" fillOpacity="0.07" />
        <path {...common} strokeWidth="4" d="M12 34V16a4 4 0 0 1 4-4h18M66 12h18a4 4 0 0 1 4 4v18M88 66v18a4 4 0 0 1-4 4H66M34 88H16a4 4 0 0 1-4-4V66" />
      </>
    ),
  },
  farm_follow: {
    icon: Heart, ink: 'text-palm',
    shape: (
      <>
        <circle cx="50" cy="50" r="42" fill="currentColor" fillOpacity="0.07" {...{ stroke: 'currentColor', strokeWidth: 4 }} />
        <circle cx="50" cy="50" r="34" {...common} strokeWidth="1.5" strokeDasharray="2 5" />
      </>
    ),
  },
  order_request: {
    icon: ShoppingBasket, ink: 'text-gold-deeper',
    shape: (
      <path
        {...common} strokeWidth="4" fill="currentColor" fillOpacity="0.07"
        d="M14 22H86a4 4 0 0 1 4 4V42a8 8 0 0 0 0 16V74a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V58a8 8 0 0 0 0-16V26a4 4 0 0 1 4-4Z"
      />
    ),
  },
  purchase_completed: {
    icon: BadgeCheck, ink: 'text-palm',
    shape: (
      <>
        <polygon {...common} strokeWidth="4" fill="currentColor" fillOpacity="0.09" points="35,8 65,8 92,35 92,65 65,92 35,92 8,65 8,35" />
        <polygon {...common} strokeWidth="1.5" points="37,17 63,17 83,37 83,63 63,83 37,83 17,63 17,37" />
      </>
    ),
  },
  event_attended: {
    icon: CalendarCheck, ink: 'text-amber-ink',
    shape: (
      <>
        <path d={SCALLOP} {...common} strokeWidth="3.5" fill="currentColor" fillOpacity="0.08" />
        <circle cx="50" cy="50" r="31" {...common} strokeWidth="1.5" />
      </>
    ),
  },
  experience_joined: {
    icon: Compass, ink: 'text-ink',
    shape: (
      <>
        <polygon {...common} strokeWidth="4" fill="currentColor" fillOpacity="0.07" points="50,6 88,28 88,72 50,94 12,72 12,28" />
        <polygon {...common} strokeWidth="1.5" strokeDasharray="3 4" points="50,16 79,33 79,67 50,84 21,67 21,33" />
      </>
    ),
  },
  location_visit: {
    icon: MapPin, ink: 'text-clay',
    shape: (
      <>
        <polygon {...common} strokeWidth="4" fill="currentColor" fillOpacity="0.07" points="50,6 94,50 50,94 6,50" />
        <polygon {...common} strokeWidth="1.5" points="50,18 82,50 50,82 18,50" />
      </>
    ),
  },
};

interface StampArtProps {
  type: StampType;
  className?: string;
  /** Plays the "stamped" reveal. Never set when the visitor prefers reduced motion. */
  reveal?: boolean;
  delayMs?: number;
}

/** Decorative stamp (SVG outline plus icon). Meaning is carried by the caption beside it. */
export function StampArt({ type, className, reveal, delayMs = 0 }: StampArtProps) {
  const { icon: Icon, ink, shape } = DESIGNS[type];
  const style = reveal ? { animationDelay: `${delayMs}ms` } : undefined;
  return (
    <span className={cn('relative inline-block', ink, className)} aria-hidden="true">
      {reveal && <span className="stamp-ring absolute inset-0 rounded-full border-2 border-current" style={style} />}
      <span className={cn('relative block size-full', reveal && 'stamp-reveal opacity-0')} style={style}>
        <svg viewBox="0 0 100 100" className="size-full">{shape}</svg>
        <span className="absolute inset-0 flex items-center justify-center">
          <Icon className="size-[34%]" strokeWidth={2} />
        </span>
      </span>
    </span>
  );
}
