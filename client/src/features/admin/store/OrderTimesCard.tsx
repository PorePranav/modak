import { useState, type FormEvent } from 'react';

import {
  cardClass,
  inputClass,
  labelClass,
  primaryButton,
} from '../../../styles/classes';
import type { AdminStore } from '../../../types/adminTypes';
import { useUpdateStore } from './useUpdateStore';

type OrderTimesCardProps = {
  store: AdminStore;
};

export default function OrderTimesCard({ store }: OrderTimesCardProps) {
  const { updateStore, isUpdating } = useUpdateStore();
  const [minLeadDays, setMinLeadDays] = useState(String(store.minLeadDays));
  const [opensAt, setOpensAt] = useState(store.opensAt);
  const [closesAt, setClosesAt] = useState(store.closesAt);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateStore({ minLeadDays: Number(minLeadDays), opensAt, closesAt });
  }

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">Notice and shop hours</h2>
      <p className="mt-1 text-muted">
        Days of notice here apply to every product. If only some products need
        notice, keep this at 0 and set it on those products. Same-day orders
        stop when the shop closes.
      </p>
      <div className="mt-4 grid grid-cols-2 items-end gap-3 sm:grid-cols-3">
        <div className="col-span-2 space-y-1.5 sm:col-span-1">
          <label htmlFor="minLeadDays" className={labelClass}>
            Days of notice
          </label>
          <input
            type="number"
            id="minLeadDays"
            required
            min={0}
            max={60}
            step={1}
            value={minLeadDays}
            onChange={(e) => setMinLeadDays(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="opensAt" className={labelClass}>
            Opens at
          </label>
          <input
            type="time"
            id="opensAt"
            required
            value={opensAt}
            onChange={(e) => setOpensAt(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="closesAt" className={labelClass}>
            Closes at
          </label>
          <input
            type="time"
            id="closesAt"
            required
            value={closesAt}
            onChange={(e) => setClosesAt(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={isUpdating}
        className={`${primaryButton} mt-4`}
      >
        Save
      </button>
    </form>
  );
}
