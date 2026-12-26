import DatePicker from 'react-datepicker';

import '../../styles/datepicker.css';
import type { Store } from '../../types/types';
import { fromDateOnly, toDateOnly } from '../../utils/dates';
import { isClosedOn } from '../store/storeDates';

type CalendarProps = {
  requestedDate: string;
  store: Store;
  earliestDate: string;
  onChange: (requestedDate: string) => void;
};

export default function Calendar({
  requestedDate,
  store,
  earliestDate,
  onChange,
}: CalendarProps) {
  return (
    <DatePicker
      inline
      fixedHeight
      selected={requestedDate ? fromDateOnly(requestedDate) : null}
      onChange={(date: Date | null) => onChange(date ? toDateOnly(date) : '')}
      minDate={fromDateOnly(earliestDate)}
      filterDate={(date: Date) => !isClosedOn(store, toDateOnly(date))}
      openToDate={fromDateOnly(requestedDate || earliestDate)}
      formatWeekDay={(day: string) => day.substring(0, 2)}
    />
  );
}
