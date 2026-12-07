export type SegmentOption<T extends string> = {
  value: T;
  label: string;
  title?: string;
};

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onValueChange,
}: {
  label: string;
  value: T;
  options: readonly SegmentOption<T>[];
  onValueChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex h-9 shrink-0 border border-line-strong">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            title={option.title}
            aria-pressed={selected}
            onClick={() => onValueChange(option.value)}
            className={`flex items-center px-4 text-[13px] tracking-[0.12em] tabular-nums transition-colors ${
              selected ? "bg-gold-wash text-gold" : "text-muted hover:text-ink"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
