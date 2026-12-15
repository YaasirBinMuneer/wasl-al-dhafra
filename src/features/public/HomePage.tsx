import { QrCode, Sprout, Stamp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LinkButton } from '@/components/ui/Button';

function ConnectionMark() {
  const { t } = useTranslation('public');
  return (
    <div className="relative mx-auto aspect-[20/13] w-full max-w-md md:mx-0 md:justify-self-end">
      <svg viewBox="0 0 400 260" className="absolute inset-0 size-full rtl:-scale-x-100" aria-hidden="true">
        <path
          d="M60 190 C 140 190, 150 80, 220 110 S 300 70, 340 70"
          pathLength={1}
          className="draw-line stroke-gold"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="60" cy="190" r="11" className="fill-gold-dark" />
        <circle cx="340" cy="70" r="11" className="fill-paper stroke-gold-dark" strokeWidth="3" />
      </svg>
      <span className="absolute bottom-0 start-[6%] text-sm text-muted">{t('home.markFarm')}</span>
      <span className="absolute end-[6%] top-0 text-sm text-muted">{t('home.markHome')}</span>
    </div>
  );
}

const features = [
  { key: 'know', icon: Sprout },
  { key: 'scan', icon: QrCode },
  { key: 'passport', icon: Stamp },
] as const;

export function HomePage() {
  const { t } = useTranslation('public');
  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-14 md:grid-cols-[1.1fr_0.9fr] md:items-center md:py-24">
        <div>
          <h1 className="text-4xl font-semibold leading-[1.2] md:text-5xl rtl:leading-[1.5]">{t('home.title')}</h1>
          <p className="mt-5 max-w-xl text-lg text-muted">{t('home.subtitle')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton to="/farms" size="lg">
              {t('home.ctaFarms')}
            </LinkButton>
            <LinkButton to="/products" variant="secondary" size="lg">
              {t('home.ctaProducts')}
            </LinkButton>
          </div>
        </div>
        <ConnectionMark />
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-3">
          {features.map(({ key, icon: Icon }) => (
            <div key={key}>
              <Icon size={26} className="text-gold-dark" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-semibold">{t(`home.features.${key}.title`)}</h2>
              <p className="mt-2 text-muted">{t(`home.features.${key}.body`)}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
