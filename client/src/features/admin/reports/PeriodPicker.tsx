import { inputClass, labelClass } from '../../../styles/classes';
import type { ReportPeriod } from '../../../types/adminTypes';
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
          <input
            type="date"
            id="from"
            value={from}
            max={to}
            onChange={(e) =>
              e.target.value && onChange({ from: e.target.value, to })
            }
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="to" className={labelClass}>
            End date
          </label>
          <input
            type="date"
            id="to"
            value={to}
            min={from}
            onChange={(e) =>
              e.target.value && onChange({ from, to: e.target.value })
            }
            className={inputClass}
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
