import { cn } from '@/lib/cn';

interface SegmentedProps<T extends string> {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
}

export function Segmented<T extends string>({ value, options, onChange }: SegmentedProps<T>) {
  return (
    <div className="flex flex-wrap gap-2" role="group">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'h-9 rounded-full border px-4 text-sm font-medium transition-colors',
            value === o.value ? 'border-gold-dark bg-gold-soft text-gold-deeper' : 'border-line text-muted hover:bg-gold-soft/60',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
