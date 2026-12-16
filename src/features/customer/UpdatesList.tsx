import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatDate } from '@/lib/format';
import type { FollowedUpdate } from '@/services/contracts/customer';

/** Farm news from followed farms. Used on the following page and the customer home. */
export function UpdatesList({ updates }: { updates: FollowedUpdate[] }) {
  const localize = useLocalized();
  const lang = useLang();
  return (
    <ul className="mt-5 grid gap-4 md:grid-cols-2">
      {updates.map((u) => (
        <li key={u.id}>
          <Card className="h-full">
            <p className="text-sm text-muted">
              <Link to={`/farms/${u.farm.slug}`} className="font-medium text-gold-dark hover:underline">
                {localize(u.farm.name)}
              </Link>{' '}
              · {formatDate(u.createdAt, lang)}
            </p>
            <h3 className="mt-1 font-semibold">{localize(u.title)}</h3>
            <p className="mt-2 text-sm">{localize(u.body)}</p>
          </Card>
        </li>
      ))}
    </ul>
  );
}
