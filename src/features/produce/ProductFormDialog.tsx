import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ProductThumb } from '@/components/shared/ProductThumb';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field, Input, Select } from '@/components/ui/Field';
import { LocalizedInput } from '@/components/ui/LocalizedInput';
import { useLang } from '@/i18n/hooks';
import { cn } from '@/lib/cn';
import { formatMonth } from '@/lib/format';
import { fileToResizedDataUrl } from '@/lib/image';
import { cleanLocalized, hasLocalized } from '@/lib/localized';
import {
  PRODUCT_CATEGORIES, PRODUCT_UNITS, type Product, type ProductCategory, type ProductUnit,
} from '@/services/contracts/catalog';
import type { LocalizedText } from '@/services/contracts/types';
import { useProductMutations } from './hooks';

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const isNonNegative = (raw: string) => raw.trim() !== '' && Number.isFinite(Number(raw)) && Number(raw) >= 0;

export function ProductFormDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { t } = useTranslation(['farmer', 'catalog', 'common']);
  const lang = useLang();
  const { create, update } = useProductMutations();
  const editing = product !== null;

  const [name, setName] = useState<LocalizedText>(product?.name ?? {});
  const [description, setDescription] = useState<LocalizedText>(product?.description ?? {});
  const [variety, setVariety] = useState<LocalizedText>(product?.variety ?? {});
  const [category, setCategory] = useState<ProductCategory>(product?.category ?? 'dates');
  const [unit, setUnit] = useState<ProductUnit>(product?.unit ?? 'kg');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [quantity, setQuantity] = useState('');
  const [threshold, setThreshold] = useState(product ? String(product.lowStockThreshold) : '10');
  const [isAvailable, setIsAvailable] = useState(product?.isAvailable ?? true);
  const [months, setMonths] = useState<number[]>(product?.seasonMonths ?? []);
  const [imageUrl, setImageUrl] = useState<string | undefined>(product?.imageUrl);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [photoError, setPhotoError] = useState('');
  const [saveFailed, setSaveFailed] = useState(false);
  const pending = create.isPending || update.isPending;

  async function onPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setImageUrl(await fileToResizedDataUrl(file));
      setPhotoError('');
    } catch {
      setPhotoError(t('produce.errors.photoInvalid'));
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!hasLocalized(name)) next.name = t('produce.errors.nameRequired');
    if (!isNonNegative(price)) next.price = t('produce.errors.priceInvalid');
    if (!isNonNegative(threshold)) next.threshold = t('produce.errors.thresholdInvalid');
    if (!editing && !isNonNegative(quantity)) next.quantity = t('produce.errors.quantityInvalid');
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const values = {
      name: cleanLocalized(name),
      description: cleanLocalized(description),
      variety: cleanLocalized(variety),
      category,
      unit,
      price: Number(price),
      lowStockThreshold: Number(threshold),
      isAvailable,
      seasonMonths: [...months].sort((a, b) => a - b),
      imageUrl,
    };
    setSaveFailed(false);
    try {
      if (editing) await update.mutateAsync({ id: product.id, input: values });
      else await create.mutateAsync({ ...values, quantity: Number(quantity) });
      onClose();
    } catch {
      setSaveFailed(true);
    }
  }

  return (
    <Dialog title={t(editing ? 'produce.form.editTitle' : 'produce.form.addTitle')} onClose={onClose} size="lg">
      <form onSubmit={(e) => void onSubmit(e)} className="space-y-5" noValidate>
        <LocalizedInput
          idPrefix="pf-name"
          label={t('produce.form.name')}
          value={name}
          onChange={setName}
          error={errors.name}
          hint={t('produce.form.bilingualHint')}
        />
        <LocalizedInput idPrefix="pf-variety" label={t('produce.form.variety')} value={variety} onChange={setVariety} />
        <LocalizedInput idPrefix="pf-desc" label={t('produce.form.description')} value={description} onChange={setDescription} multiline />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('produce.form.category')} htmlFor="pf-category">
            <Select id="pf-category" value={category} onChange={(e) => setCategory(e.target.value as ProductCategory)}>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t(`catalog:categories.${c}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('produce.form.unit')} htmlFor="pf-unit">
            <Select id="pf-unit" value={unit} onChange={(e) => setUnit(e.target.value as ProductUnit)}>
              {PRODUCT_UNITS.map((u) => (
                <option key={u} value={u}>
                  {t(`catalog:units.${u}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('produce.form.price')} htmlFor="pf-price" error={errors.price}>
            <Input id="pf-price" type="number" inputMode="decimal" min="0" step="any" value={price} onChange={(e) => setPrice(e.target.value)} />
          </Field>
          {!editing && (
            <Field label={t('produce.form.quantity')} htmlFor="pf-qty" error={errors.quantity}>
              <Input id="pf-qty" type="number" inputMode="decimal" min="0" step="any" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
            </Field>
          )}
          <Field label={t('produce.form.threshold')} htmlFor="pf-threshold" hint={t('produce.form.thresholdHint')} error={errors.threshold}>
            <Input id="pf-threshold" type="number" inputMode="decimal" min="0" step="any" value={threshold} onChange={(e) => setThreshold(e.target.value)} />
          </Field>
        </div>

        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" className="size-4 accent-gold-dark" checked={isAvailable} onChange={(e) => setIsAvailable(e.target.checked)} />
          {t('produce.form.available')}
        </label>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t('produce.form.season')}</legend>
          <div className="flex flex-wrap gap-2">
            {MONTHS.map((m) => {
              const on = months.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setMonths(on ? months.filter((x) => x !== m) : [...months, m])}
                  className={cn(
                    'rounded-full border px-3 py-1 text-sm transition-colors',
                    on ? 'border-gold-dark bg-gold-soft font-medium text-gold-deeper' : 'border-line text-muted hover:bg-gold-soft/60',
                  )}
                >
                  {formatMonth(m, lang)}
                </button>
              );
            })}
          </div>
          <p className="text-sm text-muted">{t('produce.form.seasonHint')}</p>
        </fieldset>

        <div className="space-y-2">
          <span className="block text-sm font-medium">{t('produce.form.photo')}</span>
          <div className="flex items-center gap-3">
            <ProductThumb product={{ imageUrl, category }} className="size-16 shrink-0" />
            <label className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-line bg-surface px-3 text-sm font-medium hover:bg-gold-soft has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-dark">
              {t('produce.form.photoChoose')}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => void onPhoto(e)} />
            </label>
            {imageUrl && (
              <Button variant="ghost" size="sm" onClick={() => setImageUrl(undefined)}>
                {t('produce.form.photoRemove')}
              </Button>
            )}
          </div>
          {photoError && (
            <p role="alert" className="text-sm text-clay">
              {photoError}
            </p>
          )}
        </div>

        {saveFailed && (
          <p role="alert" className="rounded-lg bg-clay-soft px-3 py-2 text-sm text-clay">
            {t('produce.errors.saveFailed')}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button variant="secondary" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" disabled={pending}>
            {t('common:actions.save')}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
