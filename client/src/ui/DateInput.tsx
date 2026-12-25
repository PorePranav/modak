import DatePicker from 'react-datepicker';
import { HiOutlineCalendarDays } from 'react-icons/hi2';

import { inputClass } from '../styles/classes';
import '../styles/datepicker.css';
import { fromDateOnly, toDateOnly } from '../utils/dates';

type DateInputProps = {
  value: string;
  onChange: (date: string) => void;
  id?: string;
  label?: string;
  min?: string;
  max?: string;
  required?: boolean;
};

export default function DateInput({
  value,
  onChange,
  id,
  label,
  min,
  max,
  required = false,
}: DateInputProps) {
  return (
    <div className="relative">
      <DatePicker
        id={id}
        customInput={<input type="text" aria-label={label} />}
        selected={value ? fromDateOnly(value) : null}
        onChange={(date: Date | null) => onChange(date ? toDateOnly(date) : '')}
        minDate={min ? fromDateOnly(min) : undefined}
        maxDate={max ? fromDateOnly(max) : undefined}
        dateFormat="dd/MM/yyyy"
        placeholderText="DD/MM/YYYY"
        strictParsing
        required={required}
        autoComplete="off"
        portalId="date-picker"
        formatWeekDay={(day: string) => day.substring(0, 2)}
        className={`${inputClass} pr-11`}
      />
      <HiOutlineCalendarDays
        className="pointer-events-none absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
    </div>
  );
}
