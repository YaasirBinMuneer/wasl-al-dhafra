import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input, Select } from '@/components/ui/Field';
import { LocalizedInput } from '@/components/ui/LocalizedInput';
import { Switch } from '@/components/ui/Switch';
import { ErrorBlock, LoadingBlock } from '@/features/public/states';
import { useLang } from '@/i18n/hooks';
import { ServiceError } from '@/services/contracts/errors';
import type { CustomerProfile, CustomerProfileInput } from '@/services/contracts/customer';
import type { Language } from '@/services/contracts/types';
import { useProfile, useUpdateProfile } from './hooks';

function SettingsForm({ profile }: { profile: CustomerProfile }) {
  const { t, i18n } = useTranslation(['customer', 'common']);
  const currentLang = useLang();
  const update = useUpdateProfile();

  const [form, setForm] = useState<CustomerProfileInput>({
    name: profile.name,
    phone: profile.phone ?? '',
    language: profile.language ?? currentLang,
    notifications: profile.notifications,
  });
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Hide the "saved" message as soon as the customer edits something again.
  useEffect(() => {
    if (saved) setSaved(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorCode(null);
    try {
      await update.mutateAsync({ ...form, phone: form.phone?.trim() || undefined });
      if (form.language !== currentLang) await i18n.changeLanguage(form.language);
      setSaved(true);
    } catch (err) {
      const code = err instanceof ServiceError ? err.message : '';
      setErrorCode(['name_required', 'invalid_phone'].includes(code) ? code : 'failed');
    }
  }

  return (
    <form onSubmit={(e) => void onSubmit(e)} className="max-w-2xl space-y-6" noValidate>
      <Card className="space-y-5">
        <h2 className="text-lg font-semibold">{t('customer:settings.profile')}</h2>
        <LocalizedInput
          label={t('customer:settings.name')}
          idPrefix="cust-name"
          value={form.name}
          onChange={(name) => setForm({ ...form, name })}
          error={errorCode === 'name_required' ? t('customer:settings.errors.name_required') : undefined}
          hint={t('customer:settings.nameHint')}
        />
        <Field label={t('customer:settings.email')} htmlFor="cust-email" hint={t('customer:settings.emailHint')}>
          <Input id="cust-email" dir="ltr" readOnly value={profile.email} />
        </Field>
        <Field
          label={t('customer:settings.phone')}
          htmlFor="cust-phone"
          hint={t('customer:settings.phoneHint')}
          error={errorCode === 'invalid_phone' ? t('customer:settings.errors.invalid_phone') : undefined}
        >
          <Input
            id="cust-phone"
            type="tel"
            dir="ltr"
            autoComplete="tel"
            inputMode="tel"
            placeholder="+971 5X XXX XXXX"
            value={form.phone ?? ''}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </Field>
        <Field label={t('customer:settings.language')} htmlFor="cust-lang" hint={t('customer:settings.languageHint')}>
          <Select id="cust-lang" value={form.language} className="max-w-xs" onChange={(e) => setForm({ ...form, language: e.target.value as Language })}>
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </Select>
        </Field>
      </Card>

      <Card className="space-y-5">
        <div>
          <h2 className="text-lg font-semibold">{t('customer:settings.notifications')}</h2>
          <p className="mt-1 text-sm text-muted">{t('customer:settings.notificationsHint')}</p>
        </div>
        <Switch
          label={t('customer:settings.notifyFarmUpdates')}
          description={t('customer:settings.notifyFarmUpdatesHint')}
          checked={form.notifications.farmUpdates}
          onChange={(farmUpdates) => setForm({ ...form, notifications: { ...form.notifications, farmUpdates } })}
        />
        <Switch
          label={t('customer:settings.notifyOrders')}
          description={t('customer:settings.notifyOrdersHint')}
          checked={form.notifications.orderStatus}
          onChange={(orderStatus) => setForm({ ...form, notifications: { ...form.notifications, orderStatus } })}
        />
      </Card>

      {errorCode === 'failed' && (
        <p role="alert" className="rounded-lg bg-clay-soft px-3 py-2 text-sm text-clay">
          {t('customer:settings.errors.failed')}
        </p>
      )}
      <div className="flex items-center gap-4">
        <Button type="submit" size="lg" disabled={update.isPending}>
          {t('common:actions.save')}
        </Button>
        <p role="status" className="text-sm font-medium text-palm">
          {saved ? t('customer:settings.saved') : ''}
        </p>
      </div>
    </form>
  );
}

export function CustomerSettingsPage() {
  const { t } = useTranslation('customer');
  const profile = useProfile();
  return (
    <PageContainer title={t('settings.title')}>
      {profile.isPending ? (
        <LoadingBlock />
      ) : profile.isError ? (
        <ErrorBlock onRetry={() => void profile.refetch()} />
      ) : (
        <SettingsForm profile={profile.data} />
      )}
    </PageContainer>
  );
}
