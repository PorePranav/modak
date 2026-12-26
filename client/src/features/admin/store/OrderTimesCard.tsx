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
  const [sameDayCutoff, setSameDayCutoff] = useState(store.sameDayCutoff ?? '');
  const [sameDayPrepMinutes, setSameDayPrepMinutes] = useState(
    String(store.sameDayPrepMinutes),
  );
  const [isClosedOnSundays, setIsClosedOnSundays] = useState(
    store.isClosedOnSundays,
  );

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateStore({
      minLeadDays: Number(minLeadDays),
      opensAt,
      closesAt,
      sameDayCutoff: sameDayCutoff || null,
      sameDayPrepMinutes: Number(sameDayPrepMinutes),
      isClosedOnSundays,
    });
  }

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">Notice and shop hours</h2>
      <p className="mt-1 text-muted">
        Days of notice here apply to every product. If only some products need
        notice, keep this at 0 and set it on those products.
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
      <div className="mt-4 space-y-1.5">
        <label htmlFor="sameDayCutoff" className={`${labelClass} block`}>
          Same-day cutoff time (optional)
        </label>
        <input
          type="time"
          id="sameDayCutoff"
          max={closesAt}
          value={sameDayCutoff}
          onChange={(e) => setSameDayCutoff(e.target.value)}
          aria-describedby="sameDayCutoffHelp"
          className={`${inputClass} sm:max-w-60`}
        />
        <p id="sameDayCutoffHelp" className="text-sm text-muted">
          Website orders after this time are for the next open day, for pickup
          and delivery. If you leave it empty, same-day orders stop when the
          shop closes.
        </p>
      </div>
      <div className="mt-4 space-y-1.5">
        <label htmlFor="sameDayPrepMinutes" className={`${labelClass} block`}>
          Same-day preparation time (minutes)
        </label>
        <input
          type="number"
          id="sameDayPrepMinutes"
          required
          min={0}
          max={720}
          step={1}
          value={sameDayPrepMinutes}
          onChange={(e) => setSameDayPrepMinutes(e.target.value)}
          aria-describedby="sameDayPrepMinutesHelp"
          className={`${inputClass} sm:max-w-60`}
        />
        <p id="sameDayPrepMinutesHelp" className="text-sm text-muted">
          Customers see this at checkout as the least time a same-day order
          needs before it is packed and ready. Keep it at 0 to show no note.
        </p>
      </div>
      <label className="mt-4 flex items-start gap-3">
        <input
          type="checkbox"
          checked={isClosedOnSundays}
          onChange={(e) => setIsClosedOnSundays(e.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 accent-primary"
        />
        <span>
          <span className="font-bold">Closed on Sundays</span>
          <span className="block text-sm text-muted">
            Customers cannot choose a Sunday for pickup or delivery. Admins and
            Operators can still add orders for a Sunday.
          </span>
        </span>
      </label>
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
