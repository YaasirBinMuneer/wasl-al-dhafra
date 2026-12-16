import { Megaphone } from 'lucide-react';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatDate } from '@/lib/format';
import type { Announcement } from '@/services/contracts/events';

export function AnnouncementsList({ items }: { items: Announcement[] }) {
  const localize = useLocalized();
  const lang = useLang();
  return (
    <ul className="space-y-3">
      {items.map((a) => (
        <li key={a.id} className="flex gap-3 rounded-card border border-line bg-gold-soft/50 p-4">
          <Megaphone size={20} className="mt-0.5 shrink-0 text-gold-dark" aria-hidden="true" />
          <div>
            <h3 className="font-semibold">{localize(a.title)}</h3>
            <p className="mt-1 text-sm">{localize(a.body)}</p>
            <p className="mt-1 text-xs text-muted">{formatDate(a.createdAt, lang)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
