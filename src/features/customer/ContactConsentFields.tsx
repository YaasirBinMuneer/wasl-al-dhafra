import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/Field';

interface ContactConsentFieldsProps {
  share: boolean;
  phone: string;
  onShare: (share: boolean) => void;
  onPhone: (phone: string) => void;
  error?: string;
}

/**
 * Explicit, unticked-by-default consent. The phone number only travels with the order when
 * the box is ticked; otherwise the farm never sees it.
 */
export function ContactConsentFields({ share, phone, onShare, onPhone, error }: ContactConsentFieldsProps) {
  const { t } = useTranslation('customer');
  const id = useId();
  return (
    <div className="space-y-3 rounded-lg border border-line p-3">
      <label className="flex items-start gap-2 text-sm font-medium">
        <input
          type="checkbox"
          className="mt-1 size-4 accent-gold-dark"
          checked={share}
          onChange={(e) => onShare(e.target.checked)}
        />
        <span>
          {t('order.shareLabel')}
          <span className="block font-normal text-muted">{t('order.shareHint')}</span>
        </span>
      </label>
      {share && (
        <div>
          <label htmlFor={`${id}-phone`} className="mb-1.5 block text-sm font-medium">
            {t('order.phone')}
          </label>
          <Input
            id={`${id}-phone`}
            type="tel"
            dir="ltr"
            autoComplete="tel"
            inputMode="tel"
            value={phone}
            placeholder="+971 5X XXX XXXX"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-err` : undefined}
            onChange={(e) => onPhone(e.target.value)}
          />
          {error && (
            <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm text-clay">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
