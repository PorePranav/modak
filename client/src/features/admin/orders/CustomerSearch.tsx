import { useState } from 'react';
import { HiOutlinePlus } from 'react-icons/hi2';

import { inputClass, secondaryButton } from '../../../styles/classes';
import type { CustomerMatch, CustomerType } from '../../../types/adminTypes';
import { useCustomerMatches } from '../customers/useCustomerMatches';
import CustomerMatches from './CustomerMatches';

type CustomerSearchProps = {
  type?: CustomerType;
  onChoose: (match: CustomerMatch) => void;
  onAddNew: (lookup: string) => void;
};

export default function CustomerSearch({
  type,
  onChoose,
  onAddNew,
}: CustomerSearchProps) {
  const [lookup, setLookup] = useState('');
  const { matches, canSearch, isPending, error } = useCustomerMatches(
    lookup,
    type,
  );

  return (
    <div className="mt-4 space-y-3">
      <input
        type="search"
        aria-label="Search customers"
        placeholder="Search by name, mobile number or email"
        maxLength={100}
        autoComplete="off"
        value={lookup}
        onChange={(e) => setLookup(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        className={inputClass}
      />
      {matches.length > 0 ? (
        <CustomerMatches matches={matches} onChoose={onChoose} />
      ) : (
        canSearch && (
          <p className="text-muted">
            {error
              ? error.message
              : isPending
                ? 'Searching...'
                : 'No customer found'}
          </p>
        )
      )}
      <button
        type="button"
        onClick={() => onAddNew(lookup.trim())}
        className={secondaryButton}
      >
        <HiOutlinePlus className="h-5 w-5" aria-hidden="true" />
        Add new customer
      </button>
    </div>
  );
}
