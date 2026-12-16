import { useState, type FormEvent } from 'react';
import { CircleCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field, Input, Textarea } from '@/components/ui/Field';
import { useLocalized } from '@/i18n/hooks';
import { ServiceError } from '@/services/contracts/errors';
import type { EventItem } from '@/services/contracts/events';
import { useRegisterForEvent } from './hooks';

const KNOWN = ['event_ended', 'invalid_guests', 'not_enough_spots', 'already_requested'];

/** Interest (events) or booking request (experiences). Nothing is paid or charged here. */
export function RegisterDialog({ event, onClose }: { event: EventItem; onClose: () => void }) {
  const { t } = useTranslation(['events', 'common']);
  const localize = useLocalized();
  const register = useRegisterForEvent();
  const [guests, setGuests] = useState('1');
  const [note, setNote] = useState('');
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const max = Math.min(6, event.spotsLeft ?? 6);
  const n = Number(guests);
  const validGuests = Number.isInteger(n) && n >= 1 && n <= max;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validGuests) return;
    setErrorCode(null);
    try {
      await register.mutateAsync({ id: event.id, input: { guests: n, note: note.trim() || undefined } });
      setDone(true);
    } catch (err) {
      const code = err instanceof ServiceError ? err.message : '';
      setErrorCode(KNOWN.includes(code) ? code : 'failed');
    }
  }

  const title = t(`events:register.title.${event.kind}`);
  if (done) {
    return (
      <Dialog title={title} onClose={onClose}>
        <div className="text-center">
          <CircleCheck size={40} className="mx-auto text-palm" aria-hidden="true" />
          <p className="mt-3">{t(`events:register.done.${event.kind}`, { title: localize(event.title) })}</p>
          <p className="mt-2 text-sm text-muted">{t('events:register.noPayment')}</p>
          <Button className="mt-6" variant="secondary" onClick={onClose}>
            {t('common:actions.close')}
          </Button>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={(e) => void onSubmit(e)} className="space-y-4" noValidate>
        <p className="font-medium">{localize(event.title)}</p>
        <Field
          label={t('events:register.guests')}
          htmlFor="reg-guests"
          hint={t('events:register.guestsHint', { max: String(max) })}
          error={guests !== '' && !validGuests ? t('events:register.guestsInvalid') : undefined}
        >
          <Input id="reg-guests" type="number" inputMode="numeric" min="1" max={max} step="1" value={guests} className="w-28" onChange={(e) => setGuests(e.target.value)} />
        </Field>
        <Field label={t('events:register.note')} htmlFor="reg-note">
          <Textarea id="reg-note" value={note} maxLength={300} placeholder={t('events:register.notePlaceholder')} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <p className="rounded-lg bg-gold-soft px-3 py-2 text-sm text-gold-deeper">{t('events:register.noPayment')}</p>
        {errorCode && (
          <p role="alert" className="rounded-lg bg-clay-soft px-3 py-2 text-sm text-clay">
            {t(`events:register.errors.${errorCode}`)}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button variant="secondary" onClick={onClose}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" disabled={!validGuests || register.isPending}>
            {t(`events:register.submit.${event.kind}`)}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
