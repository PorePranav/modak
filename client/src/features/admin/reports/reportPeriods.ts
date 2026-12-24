import type { ReportPeriod } from '../../../types/adminTypes';
import {
  fromDateOnly,
  getTodayInIndia,
  toDateOnly,
} from '../../../utils/dates';

export function getReportPeriods(): (ReportPeriod & { label: string })[] {
  const today = getTodayInIndia();
  const date = fromDateOnly(today);
  const year = date.getFullYear();
  const month = date.getMonth();
  const financialYear = month >= 3 ? year : year - 1;

  return [
    { label: 'Today', from: today, to: today },
    {
      label: 'This month',
      from: toDateOnly(new Date(year, month, 1)),
      to: today,
    },
    {
      label: 'Last month',
      from: toDateOnly(new Date(year, month - 1, 1)),
      to: toDateOnly(new Date(year, month, 0)),
    },
    {
      label: 'This financial year',
      from: toDateOnly(new Date(financialYear, 3, 1)),
      to: today,
    },
  ];
}
