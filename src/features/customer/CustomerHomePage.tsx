import { BookMarked, ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button, LinkButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AnnouncementsList } from '@/features/events/AnnouncementsList';
import { EventCard } from '@/features/events/EventCard';
import { useAuth } from '@/features/auth/AuthContext';
import { FarmCard } from '@/features/public/FarmCard';
import { ProductCard } from '@/features/public/ProductCard';
import { ErrorBlock, LoadingBlock } from '@/features/public/states';
import { useLang, useLocalized } from '@/i18n/hooks';
import type { CustomerHome } from '@/services/contracts/customer';
import { formatNumber } from '@/lib/format';
import { useCustomerHome } from './hooks';
import { UpdatesList } from './UpdatesList';

function Section({ id, title, action, children }: { id: string; title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={id} className="text-xl font-semibold">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const moreLink = 'text-sm font-medium text-gold-dark underline underline-offset-4';

function HomeContent({ data }: { data: CustomerHome }) {
  const { t } = useTranslation('customer');
  const lang = useLang();
  const n = (v: number) => formatNumber(v, lang);
  return (
    <>
      <p className="max-w-2xl text-muted">{t('home.subtitle')}</p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card className="flex items-center gap-4 border-gold bg-gold-soft/50">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold-dark text-white">
            <BookMarked size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">{t('home.passport.title')}</h2>
            <p className="text-sm">{t('home.passport.stamps', { n: n(data.passport.stampCount) })}</p>
          </div>
          <LinkButton to="/customer/passport" variant="secondary" size="sm">
            {t('home.passport.open')}
          </LinkButton>
        </Card>
        <Card className="flex items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold-deeper">
            <ClipboardList size={22} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">{t('home.orders.title')}</h2>
            <p className="text-sm">
              {data.orders.open === 0
                ? t('home.orders.none')
                : t('home.orders.summary', { open: n(data.orders.open), waiting: n(data.orders.awaitingFarm) })}
            </p>
          </div>
          <LinkButton to="/customer/orders" variant="secondary" size="sm">
            {t('home.orders.view')}
          </LinkButton>
        </Card>
      </div>

      {data.announcements.length > 0 && (
        <Section id="home-announcements" title={t('home.announcements')}>
          <div className="mt-4">
            <AnnouncementsList items={data.announcements} />
          </div>
        </Section>
      )}

      <Section
        id="home-updates"
        title={t('home.updates')}
        action={data.followedCount > 0 && <Link to="/customer/following" className={moreLink}>{t('home.seeAll')}</Link>}
      >
        {data.followedCount === 0 ? (
          <Card className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p>{t('home.noFollows')}</p>
            <LinkButton to="/customer/discover" size="sm">{t('following.discover')}</LinkButton>
          </Card>
        ) : data.updates.length === 0 ? (
          <p className="mt-3 text-muted">{t('home.noUpdates')}</p>
        ) : (
          <UpdatesList updates={data.updates} />
        )}
      </Section>

      <Section
        id="home-events"
        title={t('home.events')}
        action={<Link to="/customer/events" className={moreLink}>{t('home.seeAll')}</Link>}
      >
        {data.upcomingEvents.length === 0 ? (
          <p className="mt-3 text-muted">{t('home.noEvents')}</p>
        ) : (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {data.upcomingEvents.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        )}
      </Section>

      <Section
        id="home-recommended"
        title={t('home.recommended')}
        action={<Link to="/customer/products" className={moreLink}>{t('home.seeAll')}</Link>}
      >
        {data.recommended.length === 0 ? (
          <p className="mt-3 text-muted">{t('home.noRecommended')}</p>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.recommended.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </Section>

      {data.recentlyViewed.length > 0 && (
        <Section id="home-recent" title={t('home.recent')}>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.recentlyViewed.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </Section>
      )}

      <Section
        id="home-farms"
        title={t('home.featuredFarms')}
        action={<Link to="/customer/discover" className={moreLink}>{t('home.seeAll')}</Link>}
      >
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.featuredFarms.map((f) => (
            <FarmCard key={f.id} farm={f} />
          ))}
        </div>
      </Section>
    </>
  );
}

export function CustomerHomePage() {
  const { t } = useTranslation('customer');
  const { user } = useAuth();
  const localize = useLocalized();
  const home = useCustomerHome();
  // U+2068 / U+2069 isolate the name so mixed Arabic and Latin names render in order.
  const title = t('home.welcome', { name: `\u2068${localize(user?.name)}\u2069` });

  return (
    <PageContainer title={title}>
      {home.isPending ? (
        <LoadingBlock />
      ) : home.isError ? (
        <ErrorBlock onRetry={() => void home.refetch()} />
      ) : (
        <HomeContent data={home.data} />
      )}
    </PageContainer>
  );
}
