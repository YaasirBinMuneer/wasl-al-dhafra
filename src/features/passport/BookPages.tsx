import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/layout/Logo';
import { useLang, useLocalized } from '@/i18n/hooks';
import { cn } from '@/lib/cn';
import { formatDate, formatNumber } from '@/lib/format';
import { STAMP_TYPES, type Passport, type PassportStamp } from '@/services/contracts/passport';
import { StampArt } from './StampArt';

export const STAMPS_PER_PAGE = 6;

/** Shared paper for inside pages: spine shading, ruled feel, and scrolling if text is long. */
function Paper({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('leaf-spine flex size-full flex-col overflow-y-auto rounded-card border border-line bg-surface p-5 shadow-card', className)}>
      {children}
    </div>
  );
}

function StarFrame() {
  // Eight-point star made of two squares: a quiet nod to Islamic geometric patterns.
  return (
    <svg viewBox="0 0 120 120" className="mx-auto size-32 text-gold" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="24" y="24" width="72" height="72" />
      <rect x="24" y="24" width="72" height="72" transform="rotate(45 60 60)" />
      <circle cx="60" cy="60" r="20" />
      <circle cx="60" cy="60" r="6" fill="currentColor" />
    </svg>
  );
}

export function CoverPage({ passport }: { passport: Passport }) {
  const { t } = useTranslation('passport');
  const localize = useLocalized();
  return (
    <div className="flex size-full flex-col items-center justify-between rounded-card border-2 border-gold bg-ink p-6 text-center text-paper shadow-card">
      <div className="w-full rounded-lg border border-gold/50 p-4">
        <Logo className="justify-center text-paper" />
        <p lang="ar" dir="rtl" className="mt-2 text-xl text-gold">{t('cover.brandAr')}</p>
      </div>
      <div>
        <StarFrame />
        <h2 className="mt-4 text-3xl font-semibold tracking-wide">{t('cover.title')}</h2>
        <p className="mt-1 text-sm text-paper/70">{t('cover.tagline')}</p>
      </div>
      <div className="w-full border-t border-gold/40 pt-4">
        <p className="text-xs uppercase tracking-widest text-paper/60">{t('cover.holder')}</p>
        <p className="mt-1 text-xl font-medium"><bdi>{localize(passport.name)}</bdi></p>
        <p className="mt-2 text-sm text-paper/70">{t('cover.number')}</p>
        <p dir="ltr" className="font-mono text-lg tracking-widest text-gold">{passport.number}</p>
      </div>
    </div>
  );
}

export function DetailsPage({ passport }: { passport: Passport }) {
  const { t } = useTranslation('passport');
  const localize = useLocalized();
  const lang = useLang();
  const counts = STAMP_TYPES.map((type) => ({ type, n: passport.stamps.filter((s) => s.type === type).length })).filter((c) => c.n > 0);

  const rows: Array<[string, React.ReactNode]> = [
    [t('details.name'), <bdi key="n">{localize(passport.name)}</bdi>],
    [t('details.number'), <span key="p" dir="ltr" className="font-mono">{passport.number}</span>],
    [t('details.email'), <bdi key="e" dir="ltr">{passport.email}</bdi>],
    [t('details.joined'), formatDate(passport.joinedAt, lang, { dateStyle: 'long' })],
    [t('details.total'), formatNumber(passport.stamps.length, lang)],
  ];
  return (
    <Paper>
      <h2 className="text-lg font-semibold">{t('details.title')}</h2>
      <p className="text-sm text-muted">{t('details.subtitle')}</p>
      <dl className="mt-4 divide-y divide-dashed divide-line">
        {rows.map(([label, value]) => (
          <div key={label} className="py-2">
            <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
            <dd className="mt-0.5 break-words font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      {counts.length > 0 && (
        <div className="mt-4">
          <h3 className="text-xs uppercase tracking-wide text-muted">{t('details.breakdown')}</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {counts.map(({ type, n }) => (
              <li key={type} className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-sm">
                <StampArt type={type} className="size-5" />
                {t(`stamp.${type}`)}: {formatNumber(n, lang)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Paper>
  );
}

/** Deterministic small tilt so stamps look hand-pressed, but never jump between renders. */
const tilt = (id: string) => ([...id].reduce((s, c) => s + c.charCodeAt(0), 0) % 7) - 3;

interface StampsPageProps {
  stamps: PassportStamp[];
  /** 1-based number of this stamp page, and how many there are. */
  index: number;
  count: number;
  firstNumber: number; // number of the first stamp on this page, for empty slots
  revealIds: ReadonlySet<string>; // shows the "New" badge
  animateIds: ReadonlySet<string>; // plays the reveal (each stamp at most once per visit to the book)
}

function StampCaption({ s }: { s: PassportStamp }) {
  const { t } = useTranslation('passport');
  const localize = useLocalized();
  const lang = useLang();
  const subject = s.product ? localize(s.product.name) : s.event ? localize(s.event.title) : s.farm ? localize(s.farm.name) : '';
  return (
    <>
      <span className="mt-1.5 text-sm font-semibold leading-tight">{t(`stamp.${s.type}`)}</span>
      {subject && <bdi className="line-clamp-2 text-xs leading-tight text-muted">{subject}</bdi>}
      <span className="text-xs text-muted">{formatDate(s.earnedAt, lang)}</span>
    </>
  );
}

export function StampsPage({ stamps, index, count, firstNumber, revealIds, animateIds }: StampsPageProps) {
  const { t } = useTranslation('passport');
  const lang = useLang();
  const empty = Array.from({ length: Math.max(0, STAMPS_PER_PAGE - stamps.length) });
  return (
    <Paper>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold">{t('stamps.title')}</h2>
        <span className="text-sm text-muted">{t('stamps.pageOf', { n: formatNumber(index, lang), total: formatNumber(count, lang) })}</span>
      </div>
      <ul className="mt-4 grid flex-1 grid-cols-2 content-start gap-x-3 gap-y-3">
        {stamps.map((s, i) => {
          const isNew = revealIds.has(s.id);
          return (
            <li key={s.id} className="flex flex-col items-center text-center">
              <span style={{ transform: `rotate(${tilt(s.id)}deg)` }} className="relative">
                <StampArt type={s.type} className="size-16" reveal={animateIds.has(s.id)} delayMs={250 + i * 160} />
                {isNew && (
                  <span className="absolute -end-5 -top-1 rounded-full bg-gold-dark px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
                    {t('stamps.new')}
                  </span>
                )}
              </span>
              <StampCaption s={s} />
            </li>
          );
        })}
        {empty.map((_, i) => (
          <li key={`e${i}`} className="flex flex-col items-center text-center" aria-label={t('stamps.emptySlot')}>
            <span aria-hidden="true" className="flex size-16 items-center justify-center rounded-full border-2 border-dashed border-line text-lg text-line">
              {formatNumber(firstNumber + stamps.length + i, lang)}
            </span>
            <span className="mt-1.5 text-xs text-muted">{t('stamps.emptySlot')}</span>
          </li>
        ))}
      </ul>
    </Paper>
  );
}
