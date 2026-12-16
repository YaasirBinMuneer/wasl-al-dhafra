import { useState, type FormEvent } from 'react';
import { CircleCheck, Compass, QrCode, ShoppingBasket, Sprout } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button, LinkButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Field';
import { ErrorBlock, LoadingBlock } from '@/features/public/states';
import { ServiceError } from '@/services/contracts/errors';
import { PassportBook } from './PassportBook';
import { useRedeemCode, usePassport } from './hooks';

/** Event attendance is proved with a code the organisers hand out at the event. */
function RedeemCodeCard({ onCollected }: { onCollected: (stampId: string) => void }) {
  const { t } = useTranslation('passport');
  const redeem = useRedeemCode();
  const [code, setCode] = useState('');
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setErrorCode(null);
    setDone(false);
    try {
      const stamp = await redeem.mutateAsync(code);
      setCode('');
      setDone(true);
      onCollected(stamp.id);
    } catch (err) {
      const msg = err instanceof ServiceError ? err.message : '';
      setErrorCode(['invalid_code', 'already_collected'].includes(msg) ? msg : 'failed');
    }
  }

  return (
    <Card>
      <h2 className="text-lg font-semibold">{t('redeem.title')}</h2>
      <p className="mt-1 text-sm text-muted">{t('redeem.body')}</p>
      <form onSubmit={(e) => void onSubmit(e)} className="mt-4 flex flex-wrap items-start gap-2" noValidate>
        <div className="min-w-0 flex-1 basis-48">
          <label htmlFor="attendance-code" className="sr-only">{t('redeem.label')}</label>
          <Input
            id="attendance-code"
            dir="ltr"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={code}
            placeholder={t('redeem.placeholder')}
            aria-invalid={Boolean(errorCode)}
            aria-describedby="attendance-code-msg"
            onChange={(e) => setCode(e.target.value)}
            className="font-mono uppercase tracking-widest"
          />
        </div>
        <Button type="submit" disabled={!code.trim() || redeem.isPending}>{t('redeem.submit')}</Button>
      </form>
      <p id="attendance-code-msg" role={errorCode ? 'alert' : 'status'} className={errorCode ? 'mt-2 text-sm text-clay' : 'mt-2 flex items-center gap-1.5 text-sm font-medium text-palm'}>
        {errorCode ? t(`redeem.errors.${errorCode}`) : done ? (<><CircleCheck size={16} aria-hidden="true" />{t('redeem.done')}</>) : ''}
      </p>
    </Card>
  );
}

/** Shown for a new or nearly empty passport (up to three stamps): the ways to fill it. */
function HowToEarn() {
  const { t } = useTranslation('passport');
  const ways = [
    { key: 'scan', icon: QrCode, to: '/customer/products' },
    { key: 'follow', icon: Sprout, to: '/customer/discover' },
    { key: 'order', icon: ShoppingBasket, to: '/customer/products' },
    { key: 'event', icon: Compass, to: '/customer/events' },
  ] as const;
  return (
    <Card>
      <h2 className="text-lg font-semibold">{t('howTo.title')}</h2>
      <p className="mt-1 text-sm text-muted">{t('howTo.body')}</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {ways.map(({ key, icon: Icon, to }) => (
          <li key={key} className="flex gap-3 rounded-lg border border-line p-3">
            <Icon size={20} className="mt-0.5 shrink-0 text-gold-dark" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-medium">{t(`howTo.ways.${key}.title`)}</p>
              <p className="text-sm text-muted">{t(`howTo.ways.${key}.body`)}</p>
              <LinkButton to={to} variant="secondary" size="sm" className="mt-2">{t(`howTo.ways.${key}.cta`)}</LinkButton>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function PassportPage() {
  const { t } = useTranslation('passport');
  const passport = usePassport();
  const [focusId, setFocusId] = useState<string | null>(null);

  return (
    <PageContainer title={t('title')}>
      {passport.isPending ? (
        <LoadingBlock />
      ) : passport.isError ? (
        <ErrorBlock onRetry={() => void passport.refetch()} />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,28rem)_1fr] lg:items-start">
          <PassportBook passport={passport.data} focusStampId={focusId} />
          <div className="space-y-5">
            <p className="text-muted">{t('intro')}</p>
            {passport.data.stamps.length <= 3 && <HowToEarn />}
            <RedeemCodeCard onCollected={setFocusId} />
          </div>
        </div>
      )}
    </PageContainer>
  );
}
