import { useState, type KeyboardEvent } from 'react';

import { formatAmount } from '../../../utils/currency';
import { getTicks, type ChartPoint } from './chartPoints';

type SalesChartProps = {
  points: ChartPoint[];
  label: string;
};

const MAX_LABELS = 6;

const compactAmount = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
});

const countLabel = (count: number, noun: string) =>
  `${count} ${noun}${count === 1 ? '' : 's'}`;

export default function SalesChart({ points, label }: SalesChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const ticks = getTicks(points);
  const lowest = ticks[0];
  const highest = ticks[ticks.length - 1];
  const toPercent = (value: number) =>
    ((value - lowest) / (highest - lowest)) * 100;
  const labelStep = Math.ceil(points.length / MAX_LABELS);
  const activePoint = activeIndex === null ? undefined : points[activeIndex];
  const activeCenter =
    activeIndex === null ? 0 : ((activeIndex + 0.5) / points.length) * 100;

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];

    if (!step) return;

    e.preventDefault();
    setActiveIndex((index) =>
      Math.min(points.length - 1, Math.max(0, (index ?? 0) + step)),
    );
  }

  return (
    <div className="mt-5 grid grid-cols-[auto_1fr] gap-x-3">
      <div
        aria-hidden="true"
        className="relative h-56 w-12 text-right text-xs text-muted tabular-nums"
      >
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute right-0 translate-y-1/2"
            style={{ bottom: `${toPercent(tick)}%` }}
          >
            {compactAmount.format(tick)}
          </span>
        ))}
      </div>
      <div
        role="group"
        tabIndex={0}
        aria-label={`${label}. Use the left and right arrow keys to read each bar.`}
        onKeyDown={handleKeyDown}
        onFocus={() => setActiveIndex((index) => index ?? points.length - 1)}
        onBlur={() => setActiveIndex(null)}
        onPointerLeave={() => setActiveIndex(null)}
        className="relative h-56 rounded-lg outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary"
      >
        {ticks.map((tick) => (
          <div
            key={tick}
            className={`absolute inset-x-0 border-t ${
              tick === 0 ? 'border-muted' : 'border-border'
            }`}
            style={{ bottom: `${toPercent(tick)}%` }}
          />
        ))}
        <div className="absolute inset-0 flex">
          {points.map(({ key, netSales }, index) => (
            <div
              key={key}
              onPointerEnter={() => setActiveIndex(index)}
              onPointerDown={() => setActiveIndex(index)}
              className="relative h-full min-w-0 flex-1 px-px"
            >
              {netSales !== 0 && (
                <div
                  className={`absolute inset-x-px mx-auto max-w-6 bg-primary transition-opacity ${
                    netSales > 0 ? 'rounded-t-sm' : 'rounded-b-sm'
                  } ${activeIndex !== null && activeIndex !== index ? 'opacity-50' : ''}`}
                  style={{
                    bottom: `${toPercent(Math.min(0, netSales))}%`,
                    height: `${toPercent(Math.max(0, netSales)) - toPercent(Math.min(0, netSales))}%`,
                  }}
                />
              )}
            </div>
          ))}
        </div>
        {activePoint && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 z-10 rounded-xl border border-border bg-elevated px-3 py-2 text-sm whitespace-nowrap shadow-md"
            style={{
              left: `${activeCenter}%`,
              transform: `translateX(-${activeCenter}%)`,
            }}
          >
            <p className="font-extrabold tabular-nums">
              {formatAmount(activePoint.netSales)}
            </p>
            <p className="text-muted">{activePoint.fullLabel}</p>
            <p className="text-muted">
              {countLabel(activePoint.sales, 'order')}
              {activePoint.refunds > 0 &&
                `, ${countLabel(activePoint.refunds, 'refund')}`}
            </p>
          </div>
        )}
      </div>
      <div
        aria-hidden="true"
        className="col-start-2 mt-2 flex h-4 text-xs text-muted"
      >
        {points.map(({ key, label: pointLabel }, index) => (
          <span key={key} className="relative min-w-0 flex-1">
            {index % labelStep === 0 && (
              <span
                className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap ${index % (labelStep * 2) === 0 ? '' : 'max-[360px]:hidden'}`}
              >
                {pointLabel}
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
