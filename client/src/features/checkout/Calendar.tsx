import DatePicker from 'react-datepicker';

import '../../styles/datepicker.css';
import type { BlockedDate } from '../../types/types';
import { fromDateOnly, toDateOnly } from '../../utils/dates';

type CalendarProps = {
  requestedDate: string;
  blockedDates: BlockedDate[];
  earliestDate: Date;
  onChange: (requestedDate: string) => void;
};

export default function Calendar({
  requestedDate,
  blockedDates,
  earliestDate,
  onChange,
}: CalendarProps) {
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
