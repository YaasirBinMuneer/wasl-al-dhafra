import { Heart, MapPin, TreePalm } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { LinkButton } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { ErrorBlock, LoadingBlock } from '@/features/public/states';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatDate, formatNumber } from '@/lib/format';
import type { FollowedFarm } from '@/services/contracts/customer';
import { FollowButton } from './FollowButton';
import { useFollows, useSetFarmNotify } from './hooks';

function FollowedFarmCard({ item }: { item: FollowedFarm }) {
  const { t } = useTranslation(['customer', 'public']);
  const localize = useLocalized();
  const lang = useLang();
  const setNotify = useSetFarmNotify();
  const { farm } = item;
  const notify = setNotify.isPending ? setNotify.variables.notify : item.notify;

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gold-soft text-gold-deeper">
          {farm.photos[0] ? <img src={farm.photos[0]} alt="" className="size-full object-cover" /> : <TreePalm size={24} aria-hidden="true" />}
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold">
            <Link to={`/farms/${farm.slug}`} className="hover:underline">
              {localize(farm.name)}
            </Link>
          </h2>
          <p className="flex items-center gap-1.5 text-sm text-muted">
            <MapPin size={14} aria-hidden="true" />
            {localize(farm.location)}
          </p>
          <p className="text-xs text-muted">{t('customer:following.since', { date: formatDate(item.followedAt, lang) })}</p>
        </div>
      </div>

      {item.latestUpdate ? (
        <div className="rounded-lg bg-paper p-3 text-sm">
          <p className="text-xs text-muted">{t('customer:following.latest')} · {formatDate(item.latestUpdate.createdAt, lang)}</p>
          <p className="mt-0.5 font-medium">{localize(item.latestUpdate.title)}</p>
        </div>
      ) : (
        <p className="text-sm text-muted">{t('customer:following.noUpdates')}</p>
      )}

      <p className="text-sm text-muted">{t('public:farms.productsCount', { n: formatNumber(farm.productCount, lang) })}</p>

      <div className="mt-auto space-y-3 border-t border-line pt-4">
        <Switch
          checked={notify}
          disabled={setNotify.isPending}
          label={t('customer:following.notify')}
          description={t('customer:following.notifyHint')}
          onChange={(next) => setNotify.mutate({ farmId: farm.id, notify: next })}
        />
        <FollowButton farm={farm} size="sm" />
      </div>
    </Card>
  );
}

export function FollowingPage() {
  const { t } = useTranslation('customer');
  const follows = useFollows();

  return (
    <PageContainer title={t('following.title')}>
      {follows.isPending ? (
        <LoadingBlock />
      ) : follows.isError ? (
        <ErrorBlock onRetry={() => void follows.refetch()} />
      ) : follows.data.length === 0 ? (
        <Card>
          <EmptyState
            icon={Heart}
            title={t('following.emptyTitle')}
            description={t('following.emptyBody')}
            action={<LinkButton to="/customer/discover">{t('following.discover')}</LinkButton>}
          />
        </Card>
      ) : (
        <>
          <p className="mb-5 max-w-2xl text-muted">{t('following.intro')}</p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {follows.data.map((item) => (
              <FollowedFarmCard key={item.farm.id} item={item} />
            ))}
          </div>


        </>
      )}
    </PageContainer>
  );
}
