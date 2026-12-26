import { cardClass } from '../../../styles/classes';
import type { OrderEvent } from '../../../types/adminTypes';
import { formatDateTime } from '../../../utils/dates';
import { eventLabels } from './adminOrderUi';

type HistoryCardProps = {
  events: OrderEvent[];
};

export default function HistoryCard({ events }: HistoryCardProps) {
  if (events.length === 0) return null;

  return (
    <section className={`${cardClass} p-5 sm:p-6 xl:nth-5:col-span-2`}>
      <h2 className="text-lg font-extrabold">History</h2>
      <ul className="mt-3 divide-y divide-border">
        {events.map(({ id, type, changes, createdAt, user }) => (
          <li key={id} className="py-3 last:pb-0">
            <p className="font-bold">{eventLabels[type]}</p>
            <p className="text-sm text-muted">
              {user?.name ??
                (['REFUND_SENT', 'REFUND_FAILED', 'CANCELLED'].includes(type)
                  ? 'Razorpay'
                  : 'Customer')}
              , {formatDateTime(createdAt)}
            </p>
            {changes.length > 0 && (
              <ul className="mt-1 text-sm">
                {changes.map((change) => (
                  <li key={change} className="wrap-break-word">
                    {change}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
