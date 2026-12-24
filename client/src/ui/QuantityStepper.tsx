import { useState } from 'react';
import { HiMinus, HiPlus } from 'react-icons/hi2';

type QuantityStepperProps = {
  quantity: number;
  onChange: (quantity: number) => void;
  label: string;
  disabled?: boolean;
};

const MAX_QUANTITY = 999;

const buttonClass =
  'flex h-11 w-11 items-center justify-center text-primary transition-colors hover:bg-background disabled:cursor-not-allowed disabled:opacity-40';

export default function QuantityStepper({
  quantity,
  onChange,
  label,
  disabled = false,
}: QuantityStepperProps) {
  const [draft, setDraft] = useState<string | null>(null);

  function commitDraft() {
    const next = Math.floor(Number(draft));
    setDraft(null);

    if (draft && next >= 1 && next !== quantity)
      onChange(Math.min(next, MAX_QUANTITY));
  }

  return (
    <div className="inline-flex items-center overflow-hidden rounded-2xl border border-border bg-surface">
      <button
        type="button"
        aria-label={`Decrease quantity of ${label}`}
        disabled={disabled || quantity <= 1}
        onClick={() => onChange(quantity - 1)}
        className={buttonClass}
      >
        <HiMinus className="h-4 w-4" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_QUANTITY}
        aria-label={`Quantity of ${label}`}
        value={draft ?? quantity}
        disabled={disabled}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commitDraft}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
        className="h-11 w-12 text-center font-bold tabular-nums outline-none focus:bg-background"
      />
      <button
        type="button"
        aria-label={`Increase quantity of ${label}`}
        disabled={disabled || quantity >= MAX_QUANTITY}
        onClick={() => onChange(quantity + 1)}
        className={buttonClass}
      >
        <HiPlus className="h-4 w-4" />
      </button>
    </div>
  );
}
