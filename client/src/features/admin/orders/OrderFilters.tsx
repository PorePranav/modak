import {
  inputClass,
  labelClass,
  secondaryButton,
} from '../../../styles/classes';
import DateInput from '../../../ui/DateInput';
import LiveSearch from '../../../ui/LiveSearch';
import { statusLabels } from '../../orders/orderUi';
import { customerTypeLabels } from '../customers/customerUi';
import { sourceLabels } from './adminOrderUi';

export type OrderFilterValues = {
  search: string;
  status: string;
  fulfilmentType: string;
  date: string;
  source: string;
  customerType: string;
  payment: string;
};

type OrderFiltersProps = {
  filters: OrderFilterValues;
  onChange: (filters: Partial<OrderFilterValues>) => void;
  onSearch: (search: string) => void;
  onClear: () => void;
};

export default function OrderFilters({
  filters,
  onChange,
  onSearch,
  onClear,
}: OrderFiltersProps) {
  const {
    search,
    status,
    fulfilmentType,
    date,
    source,
    customerType,
    payment,
  } = filters;
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="mb-6 space-y-3">
      <LiveSearch
        search={search}
        onSearch={onSearch}
        label="Search orders"
        placeholder="Order number, name or phone"
      />

      <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-3">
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
            <option value="">All orders</option>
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
          <DateInput
            id="date"
            value={date}
            onChange={(date) => onChange({ date })}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="source" className={labelClass}>
            Order from
          </label>
          <select
            id="source"
            value={source}
            onChange={(e) => onChange({ source: e.target.value })}
            className={inputClass}
          >
            <option value="">Everywhere</option>
            <option value="STAFF">Added by staff</option>
            {Object.entries(sourceLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="customerType" className={labelClass}>
            Customers
          </label>
          <select
            id="customerType"
            value={customerType}
            onChange={(e) => onChange({ customerType: e.target.value })}
            className={inputClass}
          >
            <option value="">Retail and wholesale</option>
            {Object.entries(customerTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="payment" className={labelClass}>
            Payment
          </label>
          <select
            id="payment"
            value={payment}
            onChange={(e) => onChange({ payment: e.target.value })}
            className={inputClass}
          >
            <option value="">All</option>
            <option value="DUE">Payment due</option>
            <option value="RETURN">Money to return</option>
          </select>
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
