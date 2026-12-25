import { HiChevronLeft, HiChevronRight } from 'react-icons/hi2';

import { secondaryButton } from '../../styles/classes';
import DateInput from '../../ui/DateInput';
import { addDays, fromDateOnly, toDateOnly } from '../../utils/dates';

type DayPickerProps = {
  date: string;
  onChange: (date: string) => void;
};

export default function DayPicker({ date, onChange }: DayPickerProps) {
  function moveDays(days: number) {
    onChange(toDateOnly(addDays(fromDateOnly(date), days)));
  }

  return (
    <div className="flex max-w-md gap-2">
      <button
        type="button"
        aria-label="Previous day"
        onClick={() => moveDays(-1)}
        className={secondaryButton}
      >
        <HiChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      <DateInput label="Date" value={date} onChange={onChange} />
      <button
        type="button"
        aria-label="Next day"
        onClick={() => moveDays(1)}
        className={secondaryButton}
      >
        <HiChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
