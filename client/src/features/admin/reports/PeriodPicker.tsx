import { labelClass } from '../../../styles/classes';
import type { ReportPeriod } from '../../../types/adminTypes';
import DateInput from '../../../ui/DateInput';
import { getReportPeriods } from './reportPeriods';

type PeriodPickerProps = {
  period: ReportPeriod;
  onChange: (period: ReportPeriod) => void;
};

export default function PeriodPicker({ period, onChange }: PeriodPickerProps) {
  const { from, to } = period;

  return (
    <div className="mb-6 flex flex-wrap items-end gap-x-6 gap-y-4">
      <div className="grid w-full grid-cols-2 gap-3 sm:w-96">
        <div className="space-y-1.5">
          <label htmlFor="from" className={labelClass}>
            Start date
          </label>
          <DateInput
            id="from"
            value={from}
            max={to}
            onChange={(date) => date && onChange({ from: date, to })}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="to" className={labelClass}>
            End date
          </label>
          <DateInput
            id="to"
            value={to}
            min={from}
            onChange={(date) => date && onChange({ from, to: date })}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {getReportPeriods().map(({ label, ...preset }) => {
          const isChosen = preset.from === from && preset.to === to;

          return (
            <button
              key={label}
              type="button"
              aria-pressed={isChosen}
              onClick={() => onChange(preset)}
              className={`rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                isChosen
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-border bg-surface hover:border-primary'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
