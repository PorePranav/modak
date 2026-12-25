type ChipGroupProps<Value extends string> = {
  label: string;
  options: { value: Value; label: string }[];
  value: Value | '';
  onChange: (value: Value) => void;
};

export default function ChipGroup<Value extends string>({
  label,
  options,
  value,
  onChange,
}: ChipGroupProps<Value>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isChosen = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isChosen}
            onClick={() => onChange(option.value)}
            className={`rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
              isChosen
                ? 'border-primary bg-primary text-on-primary'
                : 'border-border bg-surface hover:border-primary'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
