import type { CustomerMatch } from '../../../types/adminTypes';
import WholesaleBadge from '../customers/WholesaleBadge';

type CustomerMatchesProps = {
  matches: CustomerMatch[];
  onChoose: (match: CustomerMatch) => void;
};

export default function CustomerMatches({
  matches,
  onChoose,
}: CustomerMatchesProps) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
      {matches.map((match) => {
        const { name, phone, customer, account } = match;

        return (
          <li key={customer?.id ?? account?.id}>
            <button
              type="button"
              onClick={() => onChoose(match)}
              className="w-full px-4 py-3 text-left wrap-break-word transition-colors hover:bg-background"
            >
              <span className="flex flex-wrap items-center gap-3">
                <span className="font-bold">{name ?? account?.email}</span>
                {customer && <WholesaleBadge type={customer.type} />}
                {account && (
                  <span className="rounded-full border border-border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap text-muted">
                    Website account
                  </span>
                )}
              </span>
              <span className="block text-sm text-muted">
                {[phone, customer?.area, name && account?.email]
                  .filter(Boolean)
                  .join(', ')}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
