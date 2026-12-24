import type { SalesReport } from '../../../types/adminTypes';
import {
  addDays,
  formatDate,
  fromDateOnly,
  toDateOnly,
} from '../../../utils/dates';

const MAX_DAILY_POINTS = 62;

export type ChartPoint = {
  key: string;
  label: string;
  fullLabel: string;
  netSales: number;
  sales: number;
  refunds: number;
};

const dayFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
});
const monthFormat = new Intl.DateTimeFormat('en-IN', {
  month: 'short',
  year: '2-digit',
});
const fullMonthFormat = new Intl.DateTimeFormat('en-IN', {
  month: 'long',
  year: 'numeric',
});

export function getChartPoints({ from, to, days }: SalesReport) {
  const lastDate = fromDateOnly(to);
  const dates: Date[] = [];

  for (let date = fromDateOnly(from); date <= lastDate; date = addDays(date, 1))
    dates.push(date);

  const isDaily = dates.length <= MAX_DAILY_POINTS;
  const daysByDate = new Map(days.map((day) => [day.date, day]));
  const points = new Map<string, ChartPoint>();

  for (const date of dates) {
    const dateOnly = toDateOnly(date);
    const key = isDaily ? dateOnly : dateOnly.slice(0, 7);
    const day = daysByDate.get(dateOnly);
    const point = points.get(key) ?? {
      key,
      label: (isDaily ? dayFormat : monthFormat).format(date),
      fullLabel: isDaily ? formatDate(dateOnly) : fullMonthFormat.format(date),
      netSales: 0,
      sales: 0,
      refunds: 0,
    };

    points.set(key, {
      ...point,
      netSales: point.netSales + (day?.totalAmount ?? 0),
      sales: point.sales + (day?.sales ?? 0),
      refunds: point.refunds + (day?.refunds ?? 0),
    });
  }

  return { isDaily, points: [...points.values()] };
}

export function getTicks(points: ChartPoint[]): number[] {
  const values = points.map(({ netSales }) => netSales);
  const highest = Math.max(0, ...values);
  const lowest = Math.min(0, ...values);
  const roughStep = (highest - lowest) / 4 || 1;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const step =
    [1, 2, 5, 10].map((n) => n * magnitude).find((n) => n >= roughStep) ??
    roughStep;
  const firstTick = Math.floor(lowest / step);
  const lastTick = Math.max(Math.ceil(highest / step), firstTick + 1);

  return Array.from(
    { length: lastTick - firstTick + 1 },
    (_, i) => (firstTick + i) * step,
  );
}
