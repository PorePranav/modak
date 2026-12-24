import { lazy, Suspense } from 'react';

import type { FulfilmentType } from '../../types/types';
import Skeleton from '../../ui/Skeleton';
import { formatDate } from '../../utils/dates';
import { MIN_LEAD_DAYS } from '../../utils/store';
import CheckoutSection from './CheckoutSection';

const Calendar = lazy(() => import('./Calendar'));

type DateSectionProps = {
  fulfilmentType: FulfilmentType;
  requestedDate: string;
  onChange: (requestedDate: string) => void;
};

export default function DateSection({
  fulfilmentType,
  requestedDate,
  onChange,
}: DateSectionProps) {
  const noun = fulfilmentType === 'PICKUP' ? 'Pickup' : 'Delivery';

  return (
    <CheckoutSection id="date" title={`${noun} date`}>
      <p className="mb-4 text-muted">
        We make everything to order, so the earliest date is {MIN_LEAD_DAYS}{' '}
        days from today.
      </p>
      <div className="min-h-89.5">
        <Suspense
          fallback={<Skeleton className="h-89.5 max-w-90 rounded-3xl" />}
        >
          <Calendar requestedDate={requestedDate} onChange={onChange} />
        </Suspense>
      </div>
      <p className="mt-4 font-bold" aria-live="polite">
        {requestedDate
          ? `${noun} on ${formatDate(requestedDate)}`
          : 'No date chosen yet'}
      </p>
    </CheckoutSection>
  );
}
