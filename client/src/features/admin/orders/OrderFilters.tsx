import type { FormEvent } from 'react';

import {
  inputClass,
  labelClass,
  secondaryButton,
} from '../../../styles/classes';
import { statusLabels } from '../../orders/orderUi';

export type OrderFilterValues = {
  search: string;
  status: string;
  fulfilmentType: string;
  date: string;
};

type OrderFiltersProps = {
  filters: OrderFilterValues;
  onChange: (filters: Partial<OrderFilterValues>) => void;
  onClear: () => void;
};

export default function OrderFilters({
  filters,
  onChange,
  onClear,
}: OrderFiltersProps) {
  const { search, status, fulfilmentType, date } = filters;
  const hasFilters = Object.values(filters).some(Boolean);

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = new FormData(e.currentTarget).get('search');
    onChange({ search: String(value ?? '').trim() });
  }

  return (
    <div className="mb-6 space-y-3">
      <form
        role="search"
        key={search}
        onSubmit={handleSearch}
        className="flex gap-3"
      >
        <input
          type="search"
          name="search"
          aria-label="Search orders"
          placeholder="Order number, name or phone"
          maxLength={100}
          defaultValue={search}
          className={inputClass}
        />
        <button type="submit" className={secondaryButton}>
          Search
        </button>
      </form>

      <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-4">
        <div className="space-y-1.5">
          <label htmlFor="status" className={labelClass}>
            Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => onChange({ status: e.target.value })}
            className={inputClass}
          >
            <option value="">
              {search ? 'All orders' : 'All paid orders'}
            </option>
            <option value="OPEN">To finish</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="fulfilmentType" className={labelClass}>
            Type
          </label>
          <select
            id="fulfilmentType"
            value={fulfilmentType}
            onChange={(e) => onChange({ fulfilmentType: e.target.value })}
            className={inputClass}
          >
            <option value="">Pickup and delivery</option>
            <option value="PICKUP">Pickup</option>
            <option value="DELIVERY">Delivery</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="date" className={labelClass}>
            Pickup or delivery date
          </label>
          <input
            type="date"
            id="date"
            value={date}
            onChange={(e) => onChange({ date: e.target.value })}
            className={inputClass}
          />
        </div>
        {hasFilters && (
          <button type="button" onClick={onClear} className={secondaryButton}>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
