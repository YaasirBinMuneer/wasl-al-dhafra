import { useState } from 'react';
import { ArrowLeft, CalendarX, Clock, MapPin, Users, Wallet } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import { Button, LinkButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/features/auth/AuthContext';
import { ErrorBlock, LoadingBlock } from '@/features/public/states';
import { useLocalized } from '@/i18n/hooks';
import type { EventItem } from '@/services/contracts/events';
import { hasEnded, RegistrationBadge, useEventFormat, useFeeLabel, useSpotsLabel } from './EventCard';
import { useCancelRegistration, useEvent } from './hooks';
import { RegisterDialog } from './RegisterDialog';
import { SaveEventButton } from './SaveEventButton';

function EventActions({ event }: { event: EventItem }) {
  const { t } = useTranslation('events');
  const { user, status } = useAuth();
  const { pathname, search } = useLocation();
  const cancel = useCancelRegistration();
  const [open, setOpen] = useState(false);
  const [cancelFailed, setCancelFailed] = useState(false);

  if (status === 'loading') return null;
  if (hasEnded(event)) return <p className="text-muted">{t('detail.endedNote')}</p>;

  if (!user) {
    return (
      <div>
        <LinkButton to="/signin" state={{ from: pathname + search }} size="lg">
          {t(`register.signIn.${event.kind}`)}
        </LinkButton>
        <p className="mt-3 text-sm text-muted">{t('detail.signInNote')}</p>
      </div>
    );
  }
  if (user.role !== 'customer') {
    return <p className="rounded-lg bg-gold-soft px-3 py-2 text-sm text-gold-deeper">{t('detail.customersOnly')}</p>;
  }

  const registration = event.viewer?.registration;
  const active = registration && (registration.status === 'requested' || registration.status === 'confirmed');
  const full = event.spotsLeft === 0;

  async function onCancel() {
    setCancelFailed(false);
    try {
      await cancel.mutateAsync(event.id);
    } catch {
      setCancelFailed(true);
    }
  }

  return (
    <div className="space-y-3">
      {active ? (
        <div className="flex flex-wrap items-center gap-3">
          <RegistrationBadge event={event} />
          <Button variant="secondary" disabled={cancel.isPending} onClick={() => void onCancel()}>
            {t('registration.cancel')}
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          <Button size="lg" disabled={full} onClick={() => setOpen(true)}>
            {t(`register.cta.${event.kind}`)}
          </Button>
          <SaveEventButton event={event} size="lg" />
        </div>
      )}
      {active && <SaveEventButton event={event} />}
      {!active && full && <p className="text-sm text-muted">{t('detail.fullNote')}</p>}
      {cancelFailed && (
        <p role="alert" className="rounded-lg bg-clay-soft px-3 py-2 text-sm text-clay">
          {t('register.errors.failed')}
        </p>
      )}
      {open && <RegisterDialog event={event} onClose={() => setOpen(false)} />}
    </div>
  );
}

export function EventDetailPage() {
  const { id = '' } = useParams();
  const { t } = useTranslation('events');
  const localize = useLocalized();
  const fmt = useEventFormat();
  const feeLabel = useFeeLabel();
  const spotsLabel = useSpotsLabel();
  const query = useEvent(id);

  if (query.isPending) return <LoadingBlock />;
  if (query.isError) {
    const notFound = (query.error as { code?: string }).code === 'not_found';
    return notFound ? (
      <EmptyState
        icon={CalendarX}
        title={t('detail.notFoundTitle')}
        description={t('detail.notFoundBody')}
        action={<LinkButton to="/events">{t('detail.back')}</LinkButton>}
      />
    ) : (
      <ErrorBlock onRetry={() => void query.refetch()} />
    );
  }

  const event = query.data;
  const spots = spotsLabel(event);
  const sameDay = event.endsAt && fmt.date(event.endsAt) === fmt.date(event.startsAt);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:py-12">
      <Link to="/events" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
        {t('detail.back')}
      </Link>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Badge tone="gold">{t(`kind.${event.kind}`)}</Badge>
        <Badge>{t(`category.${event.category}`)}</Badge>
        {hasEnded(event) && <Badge>{t('ended')}</Badge>}
      </div>
      <h1 className="mt-3 text-2xl font-semibold md:text-4xl">{localize(event.title)}</h1>
      <p className="mt-3 text-lg">{localize(event.summary)}</p>

      <dl className="mt-6 divide-y divide-line rounded-card border border-line bg-surface">
        <div className="flex items-start gap-3 px-4 py-3">
          <Clock size={18} className="mt-0.5 text-gold-dark" aria-hidden="true" />
          <div>
            <dt className="text-sm text-muted">{t('detail.when')}</dt>
            <dd>
              {fmt.date(event.startsAt)}
              <br />
              {fmt.time(event.startsAt)}
              {event.endsAt && ` – ${sameDay ? '' : `${fmt.date(event.endsAt)} `}${fmt.time(event.endsAt)}`}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-3 px-4 py-3">
          <MapPin size={18} className="mt-0.5 text-gold-dark" aria-hidden="true" />
          <div>
            <dt className="text-sm text-muted">{t('detail.where')}</dt>
            <dd>{localize(event.location)}</dd>
          </div>
        </div>
        <div className="flex items-start gap-3 px-4 py-3">
          <Wallet size={18} className="mt-0.5 text-gold-dark" aria-hidden="true" />
          <div>
            <dt className="text-sm text-muted">{t('detail.fee')}</dt>
            <dd>
              <bdi>{feeLabel(event.fee)}</bdi>
              {event.fee > 0 && <span className="block text-sm text-muted">{t('detail.feeNote')}</span>}
            </dd>
          </div>
        </div>
        {spots && (
          <div className="flex items-start gap-3 px-4 py-3">
            <Users size={18} className="mt-0.5 text-gold-dark" aria-hidden="true" />
            <div>
              <dt className="text-sm text-muted">{t('detail.availability')}</dt>
              <dd>{spots}</dd>
            </div>
          </div>
        )}
      </dl>

      <p className="mt-6 max-w-prose">{localize(event.description)}</p>

      {event.farm && (
        <Card className="mt-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted">{t('detail.host')}</p>
            <p className="font-semibold">{localize(event.farm.name)}</p>
          </div>
          <LinkButton to={`/farms/${event.farm.slug}`} variant="secondary" size="sm">
            {t('detail.viewFarm')}
          </LinkButton>
        </Card>
      )}

      <div className="mt-8">
        <EventActions event={event} />
      </div>
    </div>
  );
}
