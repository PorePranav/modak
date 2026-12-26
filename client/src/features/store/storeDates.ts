import type { Store } from '../../types/types';
import {
  addDays,
  getEarliestOrderDate,
  getTimeInIndia,
  getTodayInIndia,
  isSunday,
  toDateOnly,
} from '../../utils/dates';

export function isClosedOn(store: Store, date: string) {
  return (
    (store.isClosedOnSundays && isSunday(date)) ||
    store.blockedDates.some((blockedDate) => blockedDate.date === date)
  );
}

export function getSameDayCutoff({ sameDayCutoff, closesAt }: Store) {
  return sameDayCutoff ?? closesAt;
}

export function isPastCutoff(store: Store) {
  return (
    !isClosedOn(store, getTodayInIndia()) &&
    getTimeInIndia() >= getSameDayCutoff(store)
  );
}

export function getEarliestOpenDate(store: Store, minLeadDays: number) {
  const isTooLateForToday = minLeadDays === 0 && isPastCutoff(store);
  let date = getEarliestOrderDate(isTooLateForToday ? 1 : minLeadDays);

  while (isClosedOn(store, toDateOnly(date))) date = addDays(date, 1);

  return toDateOnly(date);
}
