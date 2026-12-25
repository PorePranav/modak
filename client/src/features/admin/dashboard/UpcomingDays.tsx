import { Link } from 'react-router-dom';

import { cardClass } from '../../../styles/classes';
import type { UpcomingDay } from '../../../types/adminTypes';
import { formatDate } from '../../../utils/dates';

type UpcomingDaysProps = {
  days: UpcomingDay[];
  today: string;
};

const cellClass = 'px-3 py-3 text-right tabular-nums';

export default function UpcomingDays({ days, today }: UpcomingDaysProps) {
  return (
    <section className={`${cardClass} mt-6 p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">Upcoming orders</h2>
      {days.length === 0 ? (
        <p className="mt-2 text-muted">There are no upcoming orders.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-border text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-3 text-left font-semibold">
                  Date
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Packs
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Pickup
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Delivery
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {days.map(({ date, boxes, pickup, delivery }) => (
                <tr key={date}>
                  <th scope="row" className="py-3 pr-3 text-left">
                    <Link
                      viewTransition
                      to={`/admin/prep?from=${date}&to=${date}`}
                      className="font-bold text-primary underline-offset-4 hover:underline"
                    >
                      {date === today ? 'Today' : formatDate(date)}
                    </Link>
                  </th>
                  <td className={`${cellClass} font-extrabold`}>{boxes}</td>
                  <td className={cellClass}>{pickup}</td>
                  <td className={cellClass}>{delivery}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
