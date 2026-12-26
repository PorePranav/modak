import type { RiderBookingStatus } from '../../../types/adminTypes';

export const riderStatusLabels: Record<RiderBookingStatus, string> = {
  UNCONFIRMED: 'Not confirmed by Borzo',
  SEARCHING: 'Looking for a rider',
  ASSIGNED: 'Rider assigned',
  PICKED_UP: 'On the way to the customer',
  DELIVERED: 'Delivered',
  FAILED: 'Could not deliver',
  CANCELLED: 'Cancelled',
};

const ACTIVE_STATUSES: RiderBookingStatus[] = [
  'UNCONFIRMED',
  'SEARCHING',
  'ASSIGNED',
  'PICKED_UP',
];

export function isRiderActive({ status }: { status: RiderBookingStatus }) {
  return ACTIVE_STATUSES.includes(status);
}

export const weightOptions = [
  { value: '5', label: 'Up to 5 kg' },
  { value: '10', label: '5 to 10 kg' },
  { value: '15', label: '10 to 15 kg' },
  { value: '20', label: '15 to 20 kg' },
];
