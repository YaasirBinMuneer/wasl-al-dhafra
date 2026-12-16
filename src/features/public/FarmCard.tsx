import { MapPin, TreePalm } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatNumber } from '@/lib/format';
import type { PublicFarm } from '@/services/contracts/public';
import { CardFollowButton } from './actions';

export function FarmCard({ farm }: { farm: PublicFarm }) {
  const { t } = useTranslation(['public', 'catalog']);
  const localize = useLocalized();
  const lang = useLang();
  const photo = farm.photos[0];

  return (
    <article className="relative flex flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-shadow focus-within:ring-2 focus-within:ring-gold-dark hover:shadow-md">
      <div className="flex aspect-[16/9] items-center justify-center bg-gold-soft text-gold-deeper">
        {photo ? <img src={photo} alt="" className="size-full object-cover" /> : <TreePalm size={40} aria-hidden="true" />}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-lg font-semibold">
          <Link to={`/farms/${farm.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {localize(farm.name)}
          </Link>
        </h2>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <MapPin size={15} aria-hidden="true" />
          {localize(farm.location)}
        </p>
        <p className="mt-3 line-clamp-3 text-sm">{localize(farm.story)}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {farm.categories.map((c) => (
            <Badge key={c} tone="gold">
              {t(`catalog:categories.${c}`)}
            </Badge>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="text-sm text-muted">{t('farms.productsCount', { n: formatNumber(farm.productCount, lang) })}</span>
          <CardFollowButton farm={farm} />
        </div>
      </div>
    </article>
  );
}
