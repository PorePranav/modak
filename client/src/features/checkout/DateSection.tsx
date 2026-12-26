import { lazy, Suspense } from 'react';

import type { CartItem, FulfilmentType } from '../../types/types';
import ErrorMessage from '../../ui/ErrorMessage';
import Skeleton from '../../ui/Skeleton';
import {
  formatDate,
  formatDays,
  getTodayInIndia,
  isSunday,
} from '../../utils/dates';
import { getLongestNoticeProducts, getMinLeadDays } from '../cart/cartUi';
import { getEarliestOpenDate } from '../store/storeDates';
import { useStore } from '../store/useStore';
import CheckoutSection from './CheckoutSection';
import SameDayNotice from './SameDayNotice';
import TodayNotice from './TodayNotice';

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
  const blockedDates =
    store?.blockedDates.filter(
      ({ date }) => !store.isClosedOnSundays || !isSunday(date),
    ) ?? [];
  const minLeadDays = store ? getMinLeadDays(items, store) : 0;
  const slowProducts = store ? getLongestNoticeProducts(items, store) : [];
  const earliestDate = store && getEarliestOpenDate(store, minLeadDays);
  const noun = fulfilmentType === 'PICKUP' ? 'Pickup' : 'Delivery';

  return (
    <CheckoutSection id="date" title={`${noun} date`}>
      <p className="mb-4 text-muted">
        {slowProducts.length > 0 &&
          `${slowProducts.join(' and ')} ${slowProducts.length === 1 ? 'needs' : 'need'} ${formatDays(minLeadDays)} of notice. `}
        {earliestDate && `The earliest date is ${formatDate(earliestDate)}.`}
      </p>
      {store && earliestDate && minLeadDays === 0 && (
        <SameDayNotice
          store={store}
          fulfilmentType={fulfilmentType}
          earliestDate={earliestDate}
        />
      )}
      <div className="min-h-89.5">
        {store && earliestDate ? (
          <Suspense
            fallback={<Skeleton className="h-89.5 max-w-90 rounded-3xl" />}
          >
            <Calendar
              requestedDate={requestedDate}
              store={store}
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
      {store && requestedDate === getTodayInIndia() && (
        <TodayNotice store={store} fulfilmentType={fulfilmentType} />
      )}
    </CheckoutSection>
  );
}
