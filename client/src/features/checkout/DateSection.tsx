import { lazy, Suspense } from 'react';

import type { CartItem, FulfilmentType } from '../../types/types';
import ErrorMessage from '../../ui/ErrorMessage';
import Skeleton from '../../ui/Skeleton';
import {
  formatDate,
  formatDays,
  getEarliestOrderDate,
  toDateOnly,
} from '../../utils/dates';
import { getLongestNoticeProducts, getMinLeadDays } from '../cart/cartUi';
import { useStore } from '../store/useStore';
import CheckoutSection from './CheckoutSection';

const Calendar = lazy(() => import('./Calendar'));

type DateSectionProps = {
  items: CartItem[];
  fulfilmentType: FulfilmentType;
  requestedDate: string;
  onChange: (requestedDate: string) => void;
};

export default function DateSection({
  items,
  fulfilmentType,
  requestedDate,
  onChange,
}: DateSectionProps) {
  const { store, error, refetch } = useStore();
  const blockedDates = store?.blockedDates ?? [];
  const minLeadDays = store ? getMinLeadDays(items, store) : 0;
  const slowProducts = store ? getLongestNoticeProducts(items, store) : [];
  const earliestDate = getEarliestOrderDate(minLeadDays, store?.closesAt);
  const noun = fulfilmentType === 'PICKUP' ? 'Pickup' : 'Delivery';

  return (
    <CheckoutSection id="date" title={`${noun} date`}>
      <p className="mb-4 text-muted">
        {slowProducts.length > 0 &&
          `${slowProducts.join(' and ')} ${slowProducts.length === 1 ? 'needs' : 'need'} ${formatDays(minLeadDays)} of notice. `}
        {store &&
          `The earliest date is ${formatDate(toDateOnly(earliestDate))}.`}
      </p>
      <div className="min-h-89.5">
        {store ? (
          <Suspense
            fallback={<Skeleton className="h-89.5 max-w-90 rounded-3xl" />}
          >
            <Calendar
              requestedDate={requestedDate}
              blockedDates={blockedDates}
              earliestDate={earliestDate}
              onChange={onChange}
            />
          </Suspense>
        ) : error ? (
          <ErrorMessage message={error.message} onRetry={refetch} />
        ) : (
          <Skeleton className="h-89.5 max-w-90 rounded-3xl" />
        )}
      </div>
      {blockedDates.length > 0 && (
        <div className="mt-4 text-sm text-muted">
          <p className="font-semibold text-text">
            We are not taking orders for:
          </p>
          <ul className="mt-1 space-y-0.5">
            {blockedDates.map(({ date, reason }) => (
              <li key={date} className="wrap-break-word">
                {formatDate(date)}
                {reason && ` (${reason})`}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-4 font-bold" aria-live="polite">
        {requestedDate
          ? `${noun} on ${formatDate(requestedDate)}`
          : 'No date chosen yet'}
      </p>
    </CheckoutSection>
  );
}
