import { formatAmount } from '../utils/currency';

type BalanceLabelProps = {
  balance: string | number;
};

export default function BalanceLabel({ balance }: BalanceLabelProps) {
  const amount = Number(balance);

  if (amount === 0) return null;

  return (
    <span className="font-bold text-danger">
      {formatAmount(Math.abs(amount))} {amount > 0 ? 'due' : 'to return'}
    </span>
  );
}
