import { HandHeart, QrCode, ShoppingBasket, Sprout, Stamp, UserCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LinkButton } from '@/components/ui/Button';
import { PublicSection } from './states';

const steps = [
  { key: 'follow', icon: Sprout },
  { key: 'scan', icon: QrCode },
  { key: 'request', icon: ShoppingBasket },
  { key: 'stamp', icon: Stamp },
] as const;

const promises = [
  { key: 'approved', icon: UserCheck },
  { key: 'noPayment', icon: HandHeart },
] as const;

export function AboutPage() {
  const { t } = useTranslation('public');
  return (
    <PublicSection title={t('about.title')} subtitle={t('about.intro')}>
      <section aria-labelledby="about-how">
        <h2 id="about-how" className="text-xl font-semibold">
          {t('about.howTitle')}
        </h2>
        <ol className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ key, icon: Icon }, i) => (
            <li key={key}>
              <Icon size={26} className="text-gold-dark" aria-hidden="true" />
              <h3 className="mt-3 font-semibold">{t(`about.steps.${key}.title`)}</h3>
              <p className="mt-1 text-sm text-muted">{t(`about.steps.${key}.body`)}</p>
              <span className="sr-only">{i + 1}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12 grid gap-6 md:grid-cols-2" aria-labelledby="about-promise">
        <h2 id="about-promise" className="text-xl font-semibold md:col-span-2">
          {t('about.promiseTitle')}
        </h2>
        {promises.map(({ key, icon: Icon }) => (
          <div key={key} className="rounded-card border border-line bg-surface p-5">
            <Icon size={24} className="text-gold-dark" aria-hidden="true" />
            <h3 className="mt-3 font-semibold">{t(`about.promises.${key}.title`)}</h3>
            <p className="mt-1 text-muted">{t(`about.promises.${key}.body`)}</p>
          </div>
        ))}
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <LinkButton to="/farms" size="lg">
          {t('home.ctaFarms')}
        </LinkButton>
        <LinkButton to="/products" variant="secondary" size="lg">
          {t('home.ctaProducts')}
        </LinkButton>
      </div>
    </PublicSection>
  );
}
