import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/AuthContext';
import { useLocalized } from '@/i18n/hooks';
import type { EventItem } from '@/services/contracts/events';
import { useSaveEvent } from './hooks';

/** Save-for-later toggle. Shown to signed-in customers only; the service enforces that too. */
export function SaveEventButton({ event, size = 'sm', className }: { event: EventItem; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const { t } = useTranslation('events');
  const localize = useLocalized();
  const { user } = useAuth();
  const save = useSaveEvent();
  if (user?.role !== 'customer' || !event.viewer) return null;

  const saved = save.isPending ? save.variables.saved : event.viewer.saved;
  return (
    <Button
      size={size}
      variant="secondary"
      className={className}
      aria-pressed={saved}
      aria-label={`${saved ? t('save.saved') : t('save.save')}: ${localize(event.title)}`}
      disabled={save.isPending}
      onClick={() => save.mutate({ id: event.id, saved: !event.viewer!.saved })}
    >
      {saved ? <BookmarkCheck size={16} aria-hidden="true" /> : <Bookmark size={16} aria-hidden="true" />}
      {saved ? t('save.saved') : t('save.save')}
    </Button>
  );
}
