import { Link, useSearchParams } from 'react-router-dom';

import type { ProductCategory } from '../../types/types';
import { categoryLabels } from './categories';
import { priceRanges } from './priceRanges';

type FilterOption = {
  value: string;
  label: string;
  count?: number;
};

type FilterGroupProps = {
  title: string;
  param: string;
  options: FilterOption[];
  selected?: string;
  onSelect: () => void;
};

function FilterGroup({
  title,
  param,
  options,
  selected = '',
  onSelect,
}: FilterGroupProps) {
  const [searchParams] = useSearchParams();

  function getLink(value: string) {
    const params = new URLSearchParams(searchParams);
    params.delete('page');

    if (value) params.set(param, value);
    else params.delete(param);

    return { search: params.toString() };
  }

  return (
    <nav aria-label={title}>
      <h3 className="hidden px-3 pb-1 text-sm font-bold text-muted lg:block">
        {title}
      </h3>
      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:p-0">
        {options.map(({ value, label, count }) => {
          const isSelected = value === selected;

          return (
            <li key={value} className="shrink-0">
              <Link
                to={getLink(value)}
                preventScrollReset
                onClick={onSelect}
                aria-current={isSelected ? 'true' : undefined}
                className={`flex items-center justify-between gap-2 rounded-full border px-4 py-1.5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:rounded-xl lg:border-transparent lg:px-3 lg:py-2 ${
                  isSelected
                    ? 'border-primary bg-primary text-on-primary'
                    : 'border-border bg-surface hover:border-primary hover:text-primary lg:bg-transparent lg:hover:border-transparent lg:hover:bg-background'
                }`}
              >
                {label}
                {count !== undefined && (
                  <span
                    className={`text-sm tabular-nums ${isSelected ? '' : 'text-muted'}`}
                  >
                    {count}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

type ProductFiltersProps = {
  total: number;
  categoryCounts: { category: ProductCategory; count: number }[];
  category?: ProductCategory;
  priceRangeId?: string;
  onSelect: () => void;
};

export default function ProductFilters({
  total,
  categoryCounts,
  category,
  priceRangeId,
  onSelect,
}: ProductFiltersProps) {
  return (
    <div className="space-y-2 lg:space-y-6">
      <FilterGroup
        title="Type"
        param="category"
        selected={category}
        onSelect={onSelect}
        options={[
          { value: '', label: 'All', count: total },
          ...categoryCounts.map(({ category, count }) => ({
            value: category,
            label: categoryLabels[category],
            count,
          })),
        ]}
      />
      <FilterGroup
        title="Starting price"
        param="price"
        selected={priceRangeId}
        onSelect={onSelect}
        options={[
          { value: '', label: 'Any price' },
          ...priceRanges.map(({ id, label }) => ({ value: id, label })),
        ]}
      />
    </div>
  );
}
