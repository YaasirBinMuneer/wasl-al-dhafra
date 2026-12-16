import { Clock, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatCurrency, formatDate, formatNumber } from '@/lib/format';
import type { EventItem } from '@/services/contracts/events';
import { SaveEventButton } from './SaveEventButton';

const TZ = 'Asia/Dubai'; // events happen in Al Dhafra, whatever the visitor's device clock says

export function useEventFormat() {
  const lang = useLang();
  return {
    day: (iso: string) => formatDate(iso, lang, { day: 'numeric', timeZone: TZ }),
    month: (iso: string) => formatDate(iso, lang, { month: 'short', timeZone: TZ }),
    date: (iso: string) => formatDate(iso, lang, { dateStyle: 'full', timeZone: TZ }),
    time: (iso: string) => formatDate(iso, lang, { timeStyle: 'short', timeZone: TZ }),
  };
}

export const hasEnded = (e: EventItem) => Date.parse(e.endsAt ?? e.startsAt) < Date.now();

export function useFeeLabel() {
  const { t } = useTranslation('events');
  const lang = useLang();
  return (fee: number) => (fee > 0 ? t('fee.paid', { price: formatCurrency(fee, lang) }) : t('fee.free'));
}

export function useSpotsLabel() {
  const { t } = useTranslation('events');
  const lang = useLang();
  return (e: EventItem) => {
    if (e.spotsLeft === null) return null;
    return e.spotsLeft === 0 ? t('spots.full') : t('spots.left', { n: formatNumber(e.spotsLeft, lang) });
  };
}

export function RegistrationBadge({ event }: { event: EventItem }) {
  const { t } = useTranslation('events');
  const status = event.viewer?.registration?.status;
  if (!status || status === 'cancelled') return null;
  return <Badge tone={status === 'declined' ? 'danger' : 'success'}>{t(`registration.status.${status}.${event.kind}`)}</Badge>;
}

export function EventCard({ event }: { event: EventItem }) {
  const { t } = useTranslation(['events', 'catalog']);
  const localize = useLocalized();
  const fmt = useEventFormat();
  const feeLabel = useFeeLabel();
  const spots = useSpotsLabel()(event);
  const ended = hasEnded(event);

  return (
    <article className="relative flex gap-4 rounded-card border border-line bg-surface p-4 shadow-card transition-shadow focus-within:ring-2 focus-within:ring-gold-dark hover:shadow-md">
      <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-lg bg-gold-soft text-gold-deeper" aria-hidden="true">
        <span className="text-2xl font-semibold leading-none">{fmt.day(event.startsAt)}</span>
        <span className="mt-1 text-xs">{fmt.month(event.startsAt)}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone="gold">{t(`events:kind.${event.kind}`)}</Badge>
          <Badge>{t(`events:category.${event.category}`)}</Badge>
          {ended && <Badge tone="neutral">{t('events:ended')}</Badge>}
          <RegistrationBadge event={event} />
        </div>
        <h2 className="mt-2 font-semibold">
          <Link to={`/events/${event.id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {localize(event.title)}
          </Link>
        </h2>
        <p className="mt-1 line-clamp-2 text-sm">{localize(event.summary)}</p>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
          <Clock size={14} aria-hidden="true" />
          {fmt.date(event.startsAt)} · {fmt.time(event.startsAt)}
        </p>
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <MapPin size={14} aria-hidden="true" />
          {localize(event.location)}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm">
            <bdi className="font-medium">{feeLabel(event.fee)}</bdi>
            {spots && <span className="text-muted"> · {spots}</span>}
          </p>
          <SaveEventButton event={event} className="relative z-10" />
        </div>
      </div>
    </article>
  );
}
