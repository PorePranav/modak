import type { CustomerType } from '../../../types/adminTypes';

type WholesaleBadgeProps = {
  type: CustomerType;
};

export default function WholesaleBadge({ type }: WholesaleBadgeProps) {
  if (type !== 'WHOLESALE') return null;

  return (
    <span className="inline-block rounded-full border border-primary px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-primary">
      Wholesale
    </span>
  );
}
