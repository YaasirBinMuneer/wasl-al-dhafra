import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field, Input, Select } from '@/components/ui/Field';
import { useLang, useLocalized } from '@/i18n/hooks';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import type { MovementReason, Product } from '@/services/contracts/catalog';
import { useAdjustStock } from '@/features/produce/hooks';

type Direction = 'add' | 'remove';
const REASONS: Record<Direction, MovementReason[]> = {
  add: ['restock', 'adjustment'],
  remove: ['sale', 'spoilage', 'adjustment'],
};

export function AdjustStockDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const { t } = useTranslation(['farmer', 'catalog', 'common']);
  const lang = useLang();
  const localize = useLocalized();
  const adjust = useAdjustStock();

  const [direction, setDirection] = useState<Direction>('add');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState<MovementReason>('restock');
  const [note, setNote] = useState('');
  const [failed, setFailed] = useState(false);

  const value = Number(amount);
  const amountEntered = amount.trim() !== '';
  const validAmount = amountEntered && Number.isFinite(value) && value > 0;
  const delta = direction === 'add' ? value : -value;
  const result = validAmount ? Math.round((product.quantity + delta) * 100) / 100 : product.quantity;
  const tooMuch = validAmount && result < 0;
  const unit = t(`catalog:units.${product.unit}`);
  const fmt = (n: number) => formatNumber(n, lang, { maximumFractionDigits: 2 });

  function chooseDirection(next: Direction) {
    setDirection(next);
    setReason(REASONS[next][0]);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validAmount || tooMuch) return;
    setFailed(false);
    try {
      await adjust.mutateAsync({ productId: product.id, delta, reason, note: note.trim() || undefined });
      onClose();
    } catch {
      setFailed(true);
    }
  }

  return (
    <Dialog title={`${t('inventory.adjustForm.title')}: ${localize(product.name)}`} onClose={onClose}>
      <form onSubmit={(e) => void onSubmit(e)} className="space-y-4" noValidate>
        <p className="text-sm">
          {t('inventory.adjustForm.current')}: <strong>{fmt(product.quantity)} {unit}</strong>
        </p>

        <div className="grid grid-cols-2 gap-2" role="group">
          {(['add', 'remove'] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={direction === d}
              onClick={() => chooseDirection(d)}
              className={cn(
                'h-10 rounded-lg border text-sm font-medium transition-colors',
                direction === d ? 'border-gold-dark bg-gold-soft text-gold-deeper' : 'border-line text-muted hover:bg-gold-soft/60',
              )}
            >
              {t(`inventory.adjustForm.${d}`)}
            </button>
          ))}
        </div>

        <Field
          label={`${t('inventory.adjustForm.amount')} (${unit})`}
          htmlFor="adj-amount"
          error={tooMuch ? t('inventory.adjustForm.tooMuch') : amountEntered && !validAmount ? t('inventory.adjustForm.amountInvalid') : undefined}
        >
          <Input id="adj-amount" type="number" inputMode="decimal" min="0" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </Field>

        <Field label={t('inventory.adjustForm.reason')} htmlFor="adj-reason">
          <Select id="adj-reason" value={reason} onChange={(e) => setReason(e.target.value as MovementReason)}>
            {REASONS[direction].map((r) => (
              <option key={r} value={r}>
                {t(`inventory.reasons.${r}`)}
              </option>
            ))}
          </Select>
        </Field>

        <Field label={t('inventory.adjustForm.note')} htmlFor="adj-note">
          <Input id="adj-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} />
        </Field>

        {validAmount && !tooMuch && (
          <p className="text-sm text-muted">
            {t('inventory.adjustForm.result')}: <strong className="text-ink">{fmt(result)} {unit}</strong>
          </p>
        )}
        {failed && (
          <p role="alert" className="rounded-lg bg-clay-soft px-3 py-2 text-sm text-clay">
            {t('produce.errors.saveFailed')}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button variant="secondary" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" disabled={!validAmount || tooMuch || adjust.isPending}>
            {t('common:actions.save')}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
