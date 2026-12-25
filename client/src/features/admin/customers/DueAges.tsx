import { cardClass } from '../../../styles/classes';
import type { DueAge } from '../../../types/adminTypes';
import { formatAmount } from '../../../utils/currency';

type DueAgesProps = {
  ages: DueAge[];
};

export default function DueAges({ ages }: DueAgesProps) {
  return (
    <section
      aria-label="How old the dues are"
      className={`${cardClass} mb-4 p-5`}
    >
      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {ages.map(({ fromDays, toDays, amount }) => (
          <div key={fromDays}>
            <dt className="text-sm text-muted">
              {toDays === null
                ? `Over ${fromDays - 1} days`
                : `${fromDays} to ${toDays} days`}
            </dt>
            <dd className="text-lg font-extrabold tabular-nums">
              {formatAmount(amount)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">
        Counted from the pickup or delivery date.
      </p>
    </section>
  );
}
