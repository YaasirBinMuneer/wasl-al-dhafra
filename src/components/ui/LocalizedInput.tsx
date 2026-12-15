import { useTranslation } from 'react-i18next';
import type { LocalizedText } from '@/services/contracts/types';
import { Input, Textarea } from './Field';

interface LocalizedInputProps {
  label: string;
  idPrefix: string;
  value: LocalizedText;
  onChange: (value: LocalizedText) => void;
  multiline?: boolean;
  error?: string;
  hint?: string;
}

/** Two inputs (English + Arabic) for one bilingual field. Each uses its own text direction. */
export function LocalizedInput({ label, idPrefix, value, onChange, multiline, error, hint }: LocalizedInputProps) {
  const { t } = useTranslation('farmer');
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm font-medium">{label}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {(['en', 'ar'] as const).map((lng) => {
          const id = `${idPrefix}-${lng}`;
          const langName = t(lng === 'en' ? 'form.langEn' : 'form.langAr');
          const common = {
            id,
            lang: lng,
            dir: lng === 'ar' ? ('rtl' as const) : ('ltr' as const),
            placeholder: langName,
            value: value[lng] ?? '',
          };
          return (
            <div key={lng}>
              <label htmlFor={id} className="sr-only">
                {`${label} (${langName})`}
              </label>
              {multiline ? (
                <Textarea {...common} onChange={(e) => onChange({ ...value, [lng]: e.target.value })} />
              ) : (
                <Input {...common} onChange={(e) => onChange({ ...value, [lng]: e.target.value })} />
              )}
            </div>
          );
        })}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-clay">
          {error}
        </p>
      ) : (
        hint && <p className="text-sm text-muted">{hint}</p>
      )}
    </fieldset>
  );
}
