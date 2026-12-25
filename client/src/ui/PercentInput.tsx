import type { ComponentProps } from 'react';

import { inputClass } from '../styles/classes';

type PercentInputProps = Omit<
  ComponentProps<'input'>,
  'type' | 'onChange' | 'className'
> & {
  onChange: (percent: string) => void;
};

export default function PercentInput({
  onChange,
  ...props
}: PercentInputProps) {
  return (
    <span className="relative block w-28 shrink-0">
      <input
        type="number"
        min={0}
        max={100}
        step={0.01}
        placeholder="0"
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} pr-9! tabular-nums`}
        {...props}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-muted"
      >
        %
      </span>
    </span>
  );
}
