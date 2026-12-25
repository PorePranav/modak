import { useState, type FormEvent } from 'react';

import {
  cardClass,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
} from '../../../styles/classes';
import type { AdminStore } from '../../../types/adminTypes';
import { useUpdateStore } from './useUpdateStore';

type DeliveryFeesCardProps = {
  store: AdminStore;
};

const MAX_TIERS = 15;

export default function DeliveryFeesCard({ store }: DeliveryFeesCardProps) {
  const { updateStore, isUpdating } = useUpdateStore();
  const [tiers, setTiers] = useState(() =>
    store.deliveryFeeTiers.map(({ upToKm, fee }, id) => ({
      id,
      upToKm: String(upToKm),
      fee: String(fee),
    })),
  );
  const [feePerKm, setFeePerKm] = useState(String(store.deliveryFeePerKm));
  const [maxDistance, setMaxDistance] = useState(
    String(store.maxDeliveryDistanceKm),
  );
  const [freeAbove, setFreeAbove] = useState(
    String(store.freeDeliveryAbove ?? ''),
  );
  const lastTierKm = Number(tiers.at(-1)?.upToKm);

  function changeTier(id: number, change: { upToKm?: string; fee?: string }) {
    setTiers(
      tiers.map((tier) => (tier.id === id ? { ...tier, ...change } : tier)),
    );
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateStore({
      deliveryFeeTiers: tiers.map(({ upToKm, fee }) => ({
        upToKm: Number(upToKm),
        fee: Number(fee),
      })),
      deliveryFeePerKm: Number(feePerKm),
      maxDeliveryDistanceKm: Number(maxDistance),
      freeDeliveryAbove: freeAbove === '' ? null : Number(freeAbove),
    });
  }

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">Delivery fees</h2>
      <p className="mt-1 text-muted">
        Fees are in whole rupees and include GST. Orders already placed keep the
        fee they were charged.
      </p>

      <div className="mt-4 max-w-md space-y-1.5">
        <label htmlFor="maxDistance" className={labelClass}>
          Deliver up to (km by road)
        </label>
        <input
          type="number"
          id="maxDistance"
          required
          min={1}
          max={100}
          step={1}
          value={maxDistance}
          onChange={(e) => setMaxDistance(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="mt-5 max-w-md space-y-1.5">
        <label htmlFor="freeAbove" className={labelClass}>
          Free delivery for orders above (₹)
        </label>
        <input
          type="number"
          id="freeAbove"
          min={0}
          max={100000}
          step={1}
          value={freeAbove}
          onChange={(e) => setFreeAbove(e.target.value)}
          className={inputClass}
        />
        <p className="text-sm text-muted">
          Counts the items only. Leave this empty to always charge a fee.
        </p>
      </div>

      <div className="mt-5 max-w-md">
        <div className="grid grid-cols-[1fr_1fr_auto] gap-3">
          <p className={labelClass}>Up to (km)</p>
          <p className={labelClass}>Fee (₹)</p>
          <span className="invisible px-3" aria-hidden="true">
            Remove
          </span>
        </div>
        <ul className="mt-1.5 space-y-3">
          {tiers.map(({ id, upToKm, fee }, index) => (
            <li
              key={id}
              className="grid grid-cols-[1fr_1fr_auto] items-center gap-3"
            >
              <input
                type="number"
                aria-label={`Fee ${index + 1}, up to km`}
                required
                min={index === 0 ? 1 : Number(tiers[index - 1].upToKm) + 1}
                max={100}
                step={1}
                value={upToKm}
                onChange={(e) => changeTier(id, { upToKm: e.target.value })}
                className={inputClass}
              />
              <input
                type="number"
                aria-label={`Fee ${index + 1}, rupees`}
                required
                min={0}
                max={10000}
                step={1}
                value={fee}
                onChange={(e) => changeTier(id, { fee: e.target.value })}
                className={inputClass}
              />
              <button
                type="button"
                disabled={tiers.length === 1}
                aria-label={`Remove fee ${index + 1}`}
                onClick={() => setTiers(tiers.filter((tier) => tier.id !== id))}
                className="rounded-xl px-3 py-2 font-bold text-primary underline-offset-4 hover:underline disabled:opacity-60"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
        {tiers.length < MAX_TIERS && (
          <button
            type="button"
            onClick={() =>
              setTiers([
                ...tiers,
                {
                  id: Math.max(...tiers.map(({ id }) => id)) + 1,
                  upToKm: '',
                  fee: '',
                },
              ])
            }
            className={`${secondaryButton} mt-3`}
          >
            Add a distance
          </button>
        )}
      </div>

      <div className="mt-5 max-w-md space-y-1.5">
        <label htmlFor="feePerKm" className={labelClass}>
          {lastTierKm > 0
            ? `Beyond ${lastTierKm} km, fee per km (₹)`
            : 'Beyond the last distance, fee per km (₹)'}
        </label>
        <input
          type="number"
          id="feePerKm"
          required
          min={0}
          max={1000}
          step={1}
          value={feePerKm}
          onChange={(e) => setFeePerKm(e.target.value)}
          className={inputClass}
        />
        <p className="text-sm text-muted">
          {lastTierKm > 0 &&
            `Charged for the whole distance: ${lastTierKm + 1} km costs ₹${(lastTierKm + 1) * Number(feePerKm)}.`}
        </p>
      </div>

      <button
        type="submit"
        disabled={isUpdating}
        className={`${primaryButton} mt-5`}
      >
        Save
      </button>
    </form>
  );
}
