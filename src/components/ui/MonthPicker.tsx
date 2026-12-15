import { useLang } from '@/i18n/hooks';
import { cn } from '@/lib/cn';
import { formatMonth } from '@/lib/format';

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

export function MonthPicker({ value, onChange }: { value: number[]; onChange: (months: number[]) => void }) {
  const lang = useLang();
  return (
    <div className="flex flex-wrap gap-2">
      {MONTHS.map((m) => {
        const on = value.includes(m);
        return (
          <button
            key={m}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== m) : [...value, m])}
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
  );
}
