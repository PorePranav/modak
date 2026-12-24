import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import {
  cardClass,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
} from '../../../styles/classes';
import type { AdminBlockedDate } from '../../../types/adminTypes';
import {
  formatDate,
  getEarliestOrderDate,
  toDateOnly,
} from '../../../utils/dates';
import { useBlockDate } from './useBlockDate';
import { useUnblockDate } from './useUnblockDate';

type BlockedDatesCardProps = {
  blockedDates: AdminBlockedDate[];
  minLeadDays: number;
};

const emptyForm = { date: '', reason: '' };

export default function BlockedDatesCard({
  blockedDates,
  minLeadDays,
}: BlockedDatesCardProps) {
  const { blockDate, isBlocking } = useBlockDate();
  const { unblockDate, isUnblocking } = useUnblockDate();
  const [formData, setFormData] = useState(emptyForm);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    blockDate(formData, { onSuccess: () => setFormData(emptyForm) });
  }

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">Blocked dates</h2>
      <p className="mt-1 text-muted">
        Customers cannot choose these dates for pickup or delivery.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_1.5fr_auto]"
      >
        <div className="space-y-1.5">
          <label htmlFor="blockedDate" className={labelClass}>
            Date
          </label>
          <input
            type="date"
            id="blockedDate"
            required
            min={toDateOnly(getEarliestOrderDate(minLeadDays))}
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="reason" className={labelClass}>
            Reason, shown to customers (optional)
          </label>
          <input
            type="text"
            id="reason"
            maxLength={100}
            placeholder="Fully booked"
            value={formData.reason}
            onChange={(e) =>
              setFormData({ ...formData, reason: e.target.value })
            }
            className={inputClass}
          />
        </div>
        <button type="submit" disabled={isBlocking} className={primaryButton}>
          Block date
        </button>
      </form>

      {blockedDates.length === 0 ? (
        <p className="mt-5 text-muted">No dates are blocked.</p>
      ) : (
        <ul className="mt-5 divide-y divide-border border-t border-border">
          {blockedDates.map(({ date, reason, orderCount }) => (
            <li
              key={date}
              className="flex items-center justify-between gap-4 py-3"
            >
              <div className="min-w-0">
                <p className="font-bold">{formatDate(date)}</p>
                {reason && <p className="wrap-break-word">{reason}</p>}
                {orderCount > 0 && (
                  <Link
                    viewTransition
                    to={`/admin/orders?date=${date}`}
                    className="font-bold text-primary underline-offset-4 hover:underline"
                  >
                    {orderCount}{' '}
                    {orderCount === 1
                      ? 'order is already placed for this date'
                      : 'orders are already placed for this date'}
                  </Link>
                )}
              </div>
              <button
                type="button"
                disabled={isUnblocking}
                onClick={() => unblockDate(date)}
                aria-label={`Unblock ${formatDate(date)}`}
                className={`${secondaryButton} shrink-0`}
              >
                Unblock
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
