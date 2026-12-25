import { useState } from 'react';
import { Link } from 'react-router-dom';

import useDebounce from '../../../hooks/useDebounce';
import { inputClass } from '../../../styles/classes';
import type { Customer, CustomerDetails } from '../../../types/adminTypes';
import { useCustomers } from '../customers/useCustomers';

type WholesaleCustomerPickerProps = {
  customer: CustomerDetails | null;
  isLocked: boolean;
  initialSearch: string;
  onChoose: (customer: Customer) => void;
  onClear: () => void;
};

const MAX_MATCHES = 8;

const linkClass = 'font-bold text-primary underline-offset-4 hover:underline';

export default function WholesaleCustomerPicker({
  customer,
  isLocked,
  initialSearch,
  onChoose,
  onClear,
}: WholesaleCustomerPickerProps) {
  const [lookup, setLookup] = useState(initialSearch);
  const search = useDebounce(lookup.trim());
  const { customers, isPending, error } = useCustomers(
    { page: 1, limit: MAX_MATCHES, search, type: 'WHOLESALE' },
    !customer,
  );

  if (customer)
    return (
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3 rounded-2xl bg-background px-4 py-3">
        <div className="min-w-0">
          <p className="font-bold wrap-break-word">{customer.name}</p>
          <p className="text-sm text-muted">
            {[customer.phone, customer.gstin && `GSTIN ${customer.gstin}`]
              .filter(Boolean)
              .join(', ')}
          </p>
          <p>{Number(customer.discountPercent)}% discount</p>
          {customer.notes && (
            <p className="wrap-break-word">Note: {customer.notes}</p>
          )}
        </div>
        {!isLocked && (
          <button
            type="button"
            onClick={() => {
              setLookup('');
              onClear();
            }}
            className={linkClass}
          >
            Change customer
          </button>
        )}
      </div>
    );

  return (
    <div className="mt-4">
      <input
        type="search"
        aria-label="Search wholesale customers"
        placeholder="Search by business name, mobile number or area"
        maxLength={100}
        autoComplete="off"
        value={lookup}
        onChange={(e) => setLookup(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        className={inputClass}
      />
      <ul className="mt-3 divide-y divide-border rounded-2xl border border-border">
        {customers.length === 0 ? (
          <li className="px-4 py-3 text-muted">
            {error
              ? error.message
              : isPending
                ? 'Loading customers...'
                : 'No wholesale customer found'}
          </li>
        ) : (
          customers.map((match) => (
            <li key={match.id}>
              <button
                type="button"
                onClick={() => onChoose(match)}
                className="w-full px-4 py-3 text-left transition-colors hover:bg-background"
              >
                <span className="block font-bold wrap-break-word">
                  {match.name}
                </span>
                <span className="block text-sm text-muted">
                  {[
                    match.phone,
                    match.area,
                    `${Number(match.discountPercent)}% discount`,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </span>
              </button>
            </li>
          ))
        )}
      </ul>
      <p className="mt-3 text-sm text-muted">
        Not in the list?{' '}
        <Link
          viewTransition
          to="/admin/customers/new?type=WHOLESALE"
          className={linkClass}
        >
          Add the wholesale customer first
        </Link>
      </p>
    </div>
  );
}
