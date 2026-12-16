import { useState } from 'react';
import { Bell, CalendarClock, Megaphone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useLang, useLocalized } from '@/i18n/hooks';
import { cn } from '@/lib/cn';
import { formatDateTime, formatNumber } from '@/lib/format';
import type { CustomerNotification } from '@/services/contracts/customer';
import { useMarkNotificationsRead, useNotifications } from './hooks';

function NotificationRow({ n, onNavigate }: { n: CustomerNotification; onNavigate: () => void }) {
  const { t } = useTranslation(['customer', 'catalog']);
  const localize = useLocalized();
  const lang = useLang();
  const farm = <bdi className="font-medium">{localize(n.farm.name)}</bdi>;
  const isUpdate = n.type === 'farm_update';
  const to = isUpdate ? `/farms/${n.farm.slug}` : '/customer/orders';
  const Icon = isUpdate ? Megaphone : CalendarClock;

  return (
    <li>
      <Link
        to={to}
        onClick={onNavigate}
        className={cn('flex gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-gold-soft', !n.read && 'bg-gold-soft/50')}
      >
        <Icon size={18} className="mt-0.5 shrink-0 text-gold-dark" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm">
            {!n.read && <span className="sr-only">{t('customer:notifications.unreadMark')} </span>}
            {n.type === 'farm_update' ? (
              <>
                {farm}: {localize(n.title)}
              </>
            ) : (
              <>
                {farm} · {t(`customer:notifications.order.${n.status}`)}
              </>
            )}
          </span>
          <span className="block text-xs text-muted">{formatDateTime(n.at, lang)}</span>
        </span>
        {!n.read && <span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-gold-dark" />}
      </Link>
    </li>
  );
}

/** Header bell for customers. Opens the notification list in a dialog. */
export function NotificationBell() {
  const { t } = useTranslation('customer');
  const lang = useLang();
  const query = useNotifications();
  const markRead = useMarkNotificationsRead();
  const [open, setOpen] = useState(false);
  const unread = query.data?.unread ?? 0;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={unread > 0 ? t('notifications.openUnread', { n: formatNumber(unread, lang) }) : t('notifications.open')}
        className="relative inline-flex size-10 items-center justify-center rounded-lg hover:bg-gold-soft"
      >
        <Bell size={20} aria-hidden="true" />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute end-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[10px] font-semibold leading-4 text-white"
          >
            {formatNumber(unread, lang)}
          </span>
        )}
      </button>

      {open && (
        <Dialog title={t('notifications.title')} onClose={() => setOpen(false)}>
          {query.isPending ? (
            <p aria-busy="true" className="text-muted">{t('notifications.loading')}</p>
          ) : query.isError ? (
            <p role="alert" className="text-clay">{t('notifications.failed')}</p>
          ) : query.data.items.length === 0 ? (
            <div>
              <p className="font-medium">{t('notifications.emptyTitle')}</p>
              <p className="mt-1 text-sm text-muted">{t('notifications.emptyBody')}</p>
            </div>
          ) : (
            <>
              <ul className="-mx-3 space-y-1">
                {query.data.items.map((n) => (
                  <NotificationRow key={n.id} n={n} onNavigate={() => setOpen(false)} />
                ))}
              </ul>
              <div className="mt-4 flex justify-end border-t border-line pt-4">
                <Button variant="secondary" size="sm" disabled={unread === 0 || markRead.isPending} onClick={() => markRead.mutate()}>
                  {t('notifications.markAll')}
                </Button>
              </div>
            </>
          )}
          <p className="mt-3 text-xs text-muted">
            <Link to="/customer/settings" onClick={() => setOpen(false)} className="underline underline-offset-4">
              {t('notifications.preferences')}
            </Link>
          </p>
        </Dialog>
      )}
    </>
  );
}
