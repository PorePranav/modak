import type { FulfilmentType, Store } from '../../types/types';
import {
  addDays,
  formatDate,
  formatTime,
  fromDateOnly,
  getTodayInIndia,
  isSunday,
  toDateOnly,
} from '../../utils/dates';
import { getSameDayCutoff, isPastCutoff } from '../store/storeDates';

type SameDayNoticeProps = {
  store: Store;
  fulfilmentType: FulfilmentType;
  earliestDate: string;
};

export default function SameDayNotice({
  store,
  fulfilmentType,
  earliestDate,
}: SameDayNoticeProps) {
  const today = getTodayInIndia();
  const cutoff = formatTime(getSameDayCutoff(store));
  const isPickup = fulfilmentType === 'PICKUP';

  if (!isPastCutoff(store)) return null;

  const tomorrow = toDateOnly(addDays(fromDateOnly(today), 1));
  const isClosedTomorrow = store.isClosedOnSundays && isSunday(tomorrow);

  return (
    <div
      role="status"
      className="mb-4 rounded-2xl border border-warning bg-warning/15 px-4 py-3"
    >
      <p className="font-extrabold">Orders for today closed at {cutoff}</p>
      <p className="mt-1">
        {isClosedTomorrow && 'We are closed tomorrow, Sunday. '}
        Your order will be {isPickup ? 'ready for pickup' : 'delivered'}{' '}
        {earliestDate === tomorrow && 'tomorrow, '}
        {earliestDate !== tomorrow && 'on '}
        {formatDate(earliestDate)}. You can also choose a later date.
      </p>
    </div>
  );
}
