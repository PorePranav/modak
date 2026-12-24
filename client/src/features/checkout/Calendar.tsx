import DatePicker from 'react-datepicker';

import '../../styles/datepicker.css';
import type { BlockedDate } from '../../types/types';
import {
  fromDateOnly,
  getEarliestOrderDate,
  toDateOnly,
} from '../../utils/dates';

type CalendarProps = {
  requestedDate: string;
  blockedDates: BlockedDate[];
  minLeadDays: number;
  onChange: (requestedDate: string) => void;
};

export default function Calendar({
  requestedDate,
  blockedDates,
  minLeadDays,
  onChange,
}: CalendarProps) {
  const earliestDate = getEarliestOrderDate(minLeadDays);

  return (
    <DatePicker
      inline
      fixedHeight
      selected={requestedDate ? fromDateOnly(requestedDate) : null}
      onChange={(date: Date | null) => onChange(date ? toDateOnly(date) : '')}
      minDate={earliestDate}
      excludeDates={blockedDates.map(({ date }) => fromDateOnly(date))}
      openToDate={requestedDate ? fromDateOnly(requestedDate) : earliestDate}
      formatWeekDay={(day: string) => day.substring(0, 2)}
    />
  );
}
