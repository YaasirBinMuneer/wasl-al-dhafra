import { useState } from 'react';
import { CalendarSearch } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/ui/EmptyState';
import { Select } from '@/components/ui/Field';
import { Segmented } from '@/components/ui/Segmented';
import { useAuth } from '@/features/auth/AuthContext';
import { ErrorBlock, LoadingBlock } from '@/features/public/states';
import { useLang } from '@/i18n/hooks';
import { formatNumber } from '@/lib/format';
import { EVENT_CATEGORIES, type EventCategory, type EventKind } from '@/services/contracts/events';
import { AnnouncementsList } from './AnnouncementsList';
import { EventCard } from './EventCard';
import { useAnnouncements, useEvents } from './hooks';

type KindFilter = EventKind | 'all';
type View = 'all' | 'saved' | 'requests';

/** Announcements, filters and the event list. Shared by /events and /customer/events. */
export function EventsBrowser() {
  const { t } = useTranslation('events');
  const lang = useLang();
  const { user } = useAuth();
  const isCustomer = user?.role === 'customer';

  const [kind, setKind] = useState<KindFilter>('all');
  const [category, setCategory] = useState<EventCategory | ''>('');
  const [view, setView] = useState<View>('all');
  const [includePast, setIncludePast] = useState(false);

  const events = useEvents({ kind: kind === 'all' ? undefined : kind, category: category || undefined, includePast });
  const announcements = useAnnouncements();

  const rows = (events.data ?? []).filter((e) => {
    if (!isCustomer || view === 'all') return true;
    if (view === 'saved') return e.viewer?.saved;
    const status = e.viewer?.registration?.status;
    return status === 'requested' || status === 'confirmed';
  });

  return (
    <div>
      {announcements.data && announcements.data.length > 0 && (
        <section aria-labelledby="announcements-title" className="mb-8">
          <h2 id="announcements-title" className="mb-3 text-lg font-semibold">
            {t('announcements')}
          </h2>
          <AnnouncementsList items={announcements.data} />
        </section>
      )}

      <div className="space-y-4">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div>
            <label htmlFor="event-kind" className="mb-1.5 block text-sm font-medium">
              {t('filters.type')}
            </label>
            <Select id="event-kind" className="min-w-48" value={kind} onChange={(e) => setKind(e.target.value as KindFilter)}>
              <option value="all">{t('kind.all')}</option>
              <option value="event">{t('kind.eventPlural')}</option>
              <option value="experience">{t('kind.experiencePlural')}</option>
            </Select>
          </div>
          {isCustomer && (
            <div>
              <label htmlFor="event-view" className="mb-1.5 block text-sm font-medium">
                {t('filters.show')}
              </label>
              <Select id="event-view" className="min-w-48" value={view} onChange={(e) => setView(e.target.value as View)}>
                <option value="all">{t('view.all')}</option>
                <option value="saved">{t('view.saved')}</option>
                <option value="requests">{t('view.requests')}</option>
              </Select>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div>
            <label htmlFor="event-category" className="mb-1.5 block text-sm font-medium">
              {t('categoryLabel')}
            </label>
            <Select id="event-category" className="min-w-48" value={category} onChange={(e) => setCategory(e.target.value as EventCategory | '')}>
              <option value="">{t('category.all')}</option>
              {EVENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t(`category.${c}`)}
                </option>
              ))}
            </Select>
          </div>
          <label className="flex items-center gap-2 pb-2 text-sm font-medium">
            <input type="checkbox" className="size-4 accent-gold-dark" checked={includePast} onChange={(e) => setIncludePast(e.target.checked)} />
            {t('showPast')}
          </label>
        </div>
      </div>

      <div className="mt-8" aria-live="polite">
        {events.isPending ? (
          <LoadingBlock />
        ) : events.isError ? (
          <ErrorBlock onRetry={() => void events.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState icon={CalendarSearch} title={t(`empty.${view}.title`)} description={t(`empty.${view}.body`)} />
        ) : (
          <>
            <p className="mb-4 text-sm text-muted">{t('resultCount', { n: formatNumber(rows.length, lang) })}</p>
            <div className="grid gap-4 lg:grid-cols-2">
              {rows.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
