import { useRef, useState } from 'react';
import { Check, Copy, Download, Printer, RefreshCw } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatDate } from '@/lib/format';
import { downloadDataUrl, printQrLabel, publicProductUrl } from '@/lib/qr';
import type { Product } from '@/services/contracts/catalog';
import { useMyFarm } from '@/features/farm/hooks';
import { useTokenMutations, useTokens } from './hooks';

export function QrDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const { t } = useTranslation(['farmer', 'common']);
  const lang = useLang();
  const localize = useLocalized();
  const farm = useMyFarm();
  const tokens = useTokens(product.id);
  const { regenerate, setStatus } = useTokenMutations(product.id);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);

  const active = tokens.data?.find((tk) => tk.status === 'active'); // list is newest first
  const url = active ? publicProductUrl(active.token) : null;
  const title = localize(product.name);

  const dataUrl = () => canvasRef.current?.toDataURL('image/png');

  async function copyLink() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable (for example on a non-secure origin) */
    }
  }

  return (
    <Dialog title={`${t('qr.title')}: ${title}`} onClose={onClose}>
      <p className="text-sm text-muted">{t('qr.intro')}</p>

      {tokens.isLoading ? (
        <p aria-busy="true" className="mt-6 text-muted">
          {t('common:loading')}
        </p>
      ) : url ? (
        <div className="mt-5 flex flex-col items-center gap-4">
          <div className="rounded-lg border border-line bg-white p-3">
            <QRCodeCanvas
              ref={canvasRef}
              value={url}
              size={512}
              marginSize={2}
              level="M"
              fgColor="#3b2a1a"
              bgColor="#ffffff"
              style={{ width: 224, height: 224 }}
            />
          </div>
          <div className="w-full">
            <p className="text-sm font-medium">{t('qr.link')}</p>
            <bdi dir="ltr" className="mt-1 block break-all rounded-lg bg-paper px-3 py-2 text-sm">
              {url}
            </bdi>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => void copyLink()}>
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? t('qr.copied') : t('qr.copy')}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                const d = dataUrl();
                if (d) downloadDataUrl(d, `wasl-qr-${product.id}.png`);
              }}
            >
              <Download size={16} aria-hidden="true" />
              {t('qr.download')}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                const d = dataUrl();
                if (d) printQrLabel({ dataUrl: d, title, subtitle: localize(farm.data?.name), caption: t('qr.printCaption'), lang });
              }}
            >
              <Printer size={16} aria-hidden="true" />
              {t('qr.print')}
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-6 rounded-lg bg-amber-soft px-3 py-2 text-sm text-amber-ink">{t('qr.none')}</p>
      )}

      <div className="mt-6 border-t border-line pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">{t('qr.codes')}</h3>
          <Button variant="secondary" size="sm" disabled={regenerate.isPending} onClick={() => regenerate.mutate()}>
            <RefreshCw size={16} aria-hidden="true" />
            {t('qr.regenerate')}
          </Button>
        </div>
        <p className="mt-1 text-sm text-muted">{t('qr.regenerateNote')}</p>
        <ul className="mt-3 divide-y divide-line">
          {(tokens.data ?? []).map((tk) => (
            <li key={tk.id} className="flex items-center gap-3 py-2 text-sm">
              <bdi dir="ltr" className="font-mono">
                …{tk.token.slice(-6)}
              </bdi>
              <span className="flex-1 text-muted">{t('qr.created', { date: formatDate(tk.createdAt, lang) })}</span>
              <Badge tone={tk.status === 'active' ? 'success' : 'neutral'}>
                {tk.status === 'active' ? t('qr.active') : t('qr.revoked')}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                disabled={setStatus.isPending}
                onClick={() => setStatus.mutate({ tokenId: tk.id, status: tk.status === 'active' ? 'revoked' : 'active' })}
              >
                {tk.status === 'active' ? t('qr.deactivate') : t('qr.activate')}
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </Dialog>
  );
}
