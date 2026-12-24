import DatePicker from 'react-datepicker';

import '../../styles/datepicker.css';
import {
  fromDateOnly,
  getEarliestOrderDate,
  toDateOnly,
} from '../../utils/dates';

type CalendarProps = {
  requestedDate: string;
  onChange: (requestedDate: string) => void;
};

export default function Calendar({ requestedDate, onChange }: CalendarProps) {
  return (
    <DatePicker
      inline
      fixedHeight
      selected={requestedDate ? fromDateOnly(requestedDate) : null}
      onChange={(date: Date | null) => onChange(date ? toDateOnly(date) : '')}
      minDate={getEarliestOrderDate()}
      openToDate={
        requestedDate ? fromDateOnly(requestedDate) : getEarliestOrderDate()
      }
      formatWeekDay={(day: string) => day.substring(0, 2)}
    />
  );
}
