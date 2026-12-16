import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';

export function ShareLink({ url, title }: { url: string; title: string }) {
  const { t } = useTranslation('public');
  const [copied, setCopied] = useState(false);
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard blocked: the link stays selectable in the field */
    }
  }

  async function share() {
    try {
      await navigator.share({ title, url });
    } catch {
      /* dismissed by the user */
    }
  }

  return (
    <div>
      <label htmlFor="share-url" className="block text-sm font-medium">
        {t('qr.linkLabel')}
      </label>
      <div className="mt-1.5 flex gap-2">
        <Input id="share-url" readOnly dir="ltr" value={url} onFocus={(e) => e.currentTarget.select()} className="min-w-0 flex-1 text-sm" />
        <Button variant="secondary" onClick={() => void copy()}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied ? t('qr.copied') : t('qr.copy')}
        </Button>
        {canShare && (
          <Button variant="secondary" onClick={() => void share()} aria-label={t('qr.share')}>
            <Share2 size={16} aria-hidden="true" />
          </Button>
        )}
      </div>
      <p role="status" className="sr-only">
        {copied ? t('qr.copied') : ''}
      </p>
    </div>
  );
}
