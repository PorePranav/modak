import { labelClass } from '../../../styles/classes';
import type { PrepParams } from '../../../types/adminTypes';
import DateInput from '../../../ui/DateInput';
import ChipGroup from '../../../ui/ChipGroup';
import {
  addDays,
  fromDateOnly,
  getTodayInIndia,
  toDateOnly,
} from '../../../utils/dates';

type PrepFiltersProps = {
  params: PrepParams;
  onChange: (newParams: Partial<PrepParams>) => void;
};

const MAX_DAYS = 31;

const moveDate = (date: string, days: number) =>
  toDateOnly(addDays(fromDateOnly(date), days));

function getPresets() {
  const today = getTodayInIndia();
  const tomorrow = moveDate(today, 1);

  return [
    { label: 'Today', from: today, to: today },
    { label: 'Tomorrow', from: tomorrow, to: tomorrow },
    { label: 'Next 3 days', from: today, to: moveDate(today, 2) },
    { label: 'Next 7 days', from: today, to: moveDate(today, 6) },
  ].map((preset) => ({ ...preset, value: `${preset.from}_${preset.to}` }));
}

export default function PrepFilters({ params, onChange }: PrepFiltersProps) {
  const { from, to, show } = params;
  const presets = getPresets();
  const latestDate = moveDate(from, MAX_DAYS - 1);

  function changeFrom(newFrom: string) {
    if (!newFrom) return;

    const latestTo = moveDate(newFrom, MAX_DAYS - 1);
    const newTo = to < newFrom ? newFrom : to > latestTo ? latestTo : to;
    onChange({ from: newFrom, to: newTo });
  }

  return (
    <div className="mb-6 space-y-4 print:hidden">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <div className="grid w-full grid-cols-2 gap-3 sm:w-96">
          <div className="space-y-1.5">
            <label htmlFor="from" className={labelClass}>
              From
            </label>
            <DateInput id="from" value={from} onChange={changeFrom} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="to" className={labelClass}>
              To
            </label>
            <DateInput
              id="to"
              value={to}
              min={from}
              max={latestDate}
              onChange={(newTo) => {
                if (newTo >= from && newTo <= latestDate)
                  onChange({ to: newTo });
              }}
            />
          </div>
        </div>
        <ChipGroup
          label="Dates"
          value={`${from}_${to}`}
          options={presets}
          onChange={(value) => {
            const preset = presets.find((preset) => preset.value === value);
            if (preset) onChange({ from: preset.from, to: preset.to });
          }}
        />
      </div>
      <ChipGroup
        label="Orders to count"
        value={show}
        options={[
          { value: 'TO_MAKE', label: 'Still to make' },
          { value: 'ALL', label: 'All orders' },
        ]}
        onChange={(newShow) => onChange({ show: newShow })}
      />
    </div>
  );
}
