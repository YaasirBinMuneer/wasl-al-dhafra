import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Field';
import { LocalizedInput } from '@/components/ui/LocalizedInput';
import { MonthPicker } from '@/components/ui/MonthPicker';
import { Segmented } from '@/components/ui/Segmented';
import { useLang, useLocalized } from '@/i18n/hooks';
import { formatDate } from '@/lib/format';
import { fileToResizedDataUrl } from '@/lib/image';
import { cleanLocalized, hasLocalized } from '@/lib/localized';
import { PRODUCT_CATEGORIES, type Farm, type ProductCategory } from '@/services/contracts/catalog';
import type { LocalizedText } from '@/services/contracts/types';
import { useFarmUpdateMutations, useFarmUpdates, useMyFarm, useSaveFarm } from './hooks';

const MAX_PHOTOS = 4;

function ProfileForm({ farm }: { farm: Farm }) {
  const { t } = useTranslation(['farmer', 'catalog', 'common']);
  const save = useSaveFarm();
  const [name, setName] = useState<LocalizedText>(farm.name);
  const [location, setLocation] = useState<LocalizedText>(farm.location);
  const [story, setStory] = useState<LocalizedText>(farm.story);
  const [phone, setPhone] = useState(farm.phone ?? '');
  const [email, setEmail] = useState(farm.email ?? '');
  const [categories, setCategories] = useState<ProductCategory[]>(farm.categories);
  const [months, setMonths] = useState<number[]>(farm.seasonMonths);
  const [photos, setPhotos] = useState<string[]>(farm.photos);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);

  async function addPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || photos.length >= MAX_PHOTOS) return;
    try {
      setPhotos([...photos, await fileToResizedDataUrl(file, 1000)]);
    } catch {
      setErrors((prev) => ({ ...prev, photos: t('produce.errors.photoInvalid') }));
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!hasLocalized(name)) next.name = t('farm.errors.nameRequired');
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) next.email = t('farm.errors.emailInvalid');
    setErrors(next);
    setSaved(false);
    setFailed(false);
    if (Object.keys(next).length > 0) return;
    try {
      await save.mutateAsync({
        name: cleanLocalized(name), location: cleanLocalized(location), story: cleanLocalized(story),
        phone: phone.trim() || undefined, email: email.trim() || undefined,
        categories, seasonMonths: [...months].sort((a, b) => a - b), photos,
      });
      setSaved(true);
    } catch {
      setFailed(true);
    }
  }

  return (
    <form onSubmit={(e) => void onSubmit(e)} noValidate className="space-y-6">
      <Card className="space-y-5">
        <LocalizedInput idPrefix="farm-name" label={t('farm.form.name')} value={name} onChange={setName} error={errors.name} />
        <LocalizedInput idPrefix="farm-loc" label={t('farm.form.location')} value={location} onChange={setLocation} />
        <LocalizedInput idPrefix="farm-story" label={t('farm.form.story')} value={story} onChange={setStory} multiline />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('farm.form.phone')} htmlFor="farm-phone">
            <Input id="farm-phone" type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} className="text-start" />
          </Field>
          <Field label={t('farm.form.email')} htmlFor="farm-email" error={errors.email}>
            <Input id="farm-email" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className="text-start" />
          </Field>
        </div>
      </Card>

      <Card className="space-y-5">
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t('farm.form.categories')}</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {PRODUCT_CATEGORIES.map((c) => (
              <label key={c} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-gold-dark"
                  checked={categories.includes(c)}
                  onChange={(e) => setCategories(e.target.checked ? [...categories, c] : categories.filter((x) => x !== c))}
                />
                {t(`catalog:categories.${c}`)}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t('farm.form.season')}</legend>
          <MonthPicker value={months} onChange={setMonths} />
          <p className="text-sm text-muted">{t('farm.form.seasonHint')}</p>
        </fieldset>

        <div className="space-y-2">
          <span className="block text-sm font-medium">{t('farm.form.photos')}</span>
          <div className="flex flex-wrap gap-3">
            {photos.map((src, i) => (
              <div key={i} className="relative">
                <img src={src} alt="" className="size-24 rounded-lg object-cover" />
                <button
                  type="button"
                  aria-label={t('farm.form.removePhoto')}
                  onClick={() => setPhotos(photos.filter((_, j) => j !== i))}
                  className="absolute end-1 top-1 inline-flex size-7 items-center justify-center rounded-full bg-surface/90 text-clay shadow-card"
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <label className="flex size-24 cursor-pointer items-center justify-center rounded-lg border border-dashed border-line p-2 text-center text-xs text-muted hover:bg-gold-soft/60 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold-dark">
                {t('farm.form.addPhoto')}
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => void addPhoto(e)} />
              </label>
            )}
          </div>
          <p className="text-sm text-muted">{t('farm.form.photosHint')}</p>
          {errors.photos && <p role="alert" className="text-sm text-clay">{errors.photos}</p>}
        </div>
      </Card>

      <p className="text-sm text-muted">{t('farm.publicNote')}</p>
      {failed && <p role="alert" className="rounded-lg bg-clay-soft px-3 py-2 text-sm text-clay">{t('produce.errors.saveFailed')}</p>}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={save.isPending}>{t('farm.form.save')}</Button>
        {saved && <span role="status" className="text-sm text-palm">{t('farm.form.saved')}</span>}
      </div>
    </form>
  );
}

function UpdatesPanel() {
  const { t } = useTranslation(['farmer', 'common']);
  const lang = useLang();
  const localize = useLocalized();
  const updates = useFarmUpdates();
  const { create, remove } = useFarmUpdateMutations();
  const [title, setTitle] = useState<LocalizedText>({});
  const [body, setBody] = useState<LocalizedText>({});
  const [error, setError] = useState('');

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!hasLocalized(title)) {
      setError(t('farm.errors.titleRequired'));
      return;
    }
    setError('');
    await create.mutateAsync({ title: cleanLocalized(title), body: cleanLocalized(body) });
    setTitle({});
    setBody({});
  }

  return (
    <div className="space-y-6">
      <Card>
        <form onSubmit={(e) => void onSubmit(e)} noValidate className="space-y-4">
          <LocalizedInput idPrefix="upd-title" label={t('farm.updatesForm.title')} value={title} onChange={setTitle} error={error} />
          <LocalizedInput idPrefix="upd-body" label={t('farm.updatesForm.body')} value={body} onChange={setBody} multiline />
          <Button type="submit" disabled={create.isPending}>{t('farm.updatesForm.publish')}</Button>
        </form>
      </Card>

      <Card>
        <h2 className="font-semibold">{t('farm.updatesList')}</h2>
        {updates.isLoading ? (
          <p aria-busy="true" className="mt-3 text-muted">{t('common:loading')}</p>
        ) : (updates.data ?? []).length === 0 ? (
          <p className="mt-3 text-sm text-muted">{t('farm.noUpdates')}</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {(updates.data ?? []).map((u) => (
              <li key={u.id} className="flex items-start gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <bdi className="block font-medium">{localize(u.title)}</bdi>
                  {localize(u.body) && <p className="text-sm text-muted"><bdi>{localize(u.body)}</bdi></p>}
                  <p className="mt-1 text-xs text-muted">{t('farm.published', { date: formatDate(u.createdAt, lang) })}</p>
                </div>
                <Button variant="ghost" size="sm" disabled={remove.isPending} onClick={() => remove.mutate(u.id)}>
                  <Trash2 size={16} aria-hidden="true" />
                  {t('farm.delete')}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

export function MyFarmPage() {
  const { t } = useTranslation(['farmer', 'common']);
  const farm = useMyFarm();
  const [tab, setTab] = useState<'profile' | 'updates'>('profile');

  return (
    <PageContainer title={t('farm.title')}>
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'profile', label: t('farm.tabs.profile') },
          { value: 'updates', label: t('farm.tabs.updates') },
        ]}
      />
      <div className="mt-6">
        {tab === 'updates' ? (
          <UpdatesPanel />
        ) : farm.isLoading ? (
          <p aria-busy="true" className="text-muted">{t('common:loading')}</p>
        ) : farm.data ? (
          <ProfileForm farm={farm.data} />
        ) : (
          <p role="alert" className="text-clay">{t('produce.errors.loadFailed')}</p>
        )}
      </div>
    </PageContainer>
  );
}
