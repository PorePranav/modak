import type { FulfilmentType, Store } from '../../types/types';
import { formatDuration, formatTime } from '../../utils/dates';
import { getSameDayCutoff } from '../store/storeDates';

type TodayNoticeProps = {
  store: Store;
  fulfilmentType: FulfilmentType;
};

export default function TodayNotice({
  store,
  fulfilmentType,
}: TodayNoticeProps) {
  const isPickup = fulfilmentType === 'PICKUP';

  return (
    <div
      role="status"
      className="mt-4 rounded-2xl border border-border bg-background px-4 py-3"
    >
      <p className="font-bold">
        Order before {formatTime(getSameDayCutoff(store))} for{' '}
        {isPickup ? 'pickup' : 'delivery'} today
      </p>
      {store.sameDayPrepMinutes > 0 && (
        <p className="mt-1">
          Same-day orders need at least{' '}
          {formatDuration(store.sameDayPrepMinutes)} before they are{' '}
          {isPickup ? 'packed and ready for pickup' : 'packed and sent out'}.
        </p>
      )}
    </div>
  );
}
