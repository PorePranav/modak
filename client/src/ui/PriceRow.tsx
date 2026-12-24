import type { ReactNode } from 'react';

type PriceRowProps = {
  label: string;
  value: ReactNode;
  strong?: boolean;
};

export default function PriceRow({
  label,
  value,
  strong = false,
}: PriceRowProps) {
  return (
    <div
      className={`flex items-baseline justify-between gap-4 ${
        strong ? 'text-lg font-extrabold' : ''
      }`}
    >
      <dt className={strong ? '' : 'text-muted'}>{label}</dt>
      <dd className="text-right tabular-nums">{value}</dd>
    </div>
  );
}
