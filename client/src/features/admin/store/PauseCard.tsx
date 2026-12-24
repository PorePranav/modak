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

type PauseCardProps = {
  store: AdminStore;
};

export default function PauseCard({ store }: PauseCardProps) {
  const { isPaused } = store;
  const { updateStore, isUpdating } = useUpdateStore();
  const [pauseMessage, setPauseMessage] = useState(store.pauseMessage ?? '');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateStore({ isPaused: true, pauseMessage });
  }

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">
        {isPaused ? 'New orders are paused' : 'You are taking orders'}
      </h2>
      <p className="mt-1 text-muted">
        {isPaused
          ? 'Customers can look around but cannot check out. Orders already placed are not affected.'
          : 'Pause to stop new orders. Orders already placed are not affected.'}
      </p>
      <div className="mt-4 space-y-1.5">
        <label htmlFor="pauseMessage" className={labelClass}>
          Message for customers (optional)
        </label>
        <textarea
          id="pauseMessage"
          rows={2}
          maxLength={200}
          placeholder="We are not taking new orders right now. Please check back soon."
          value={pauseMessage}
          onChange={(e) => setPauseMessage(e.target.value)}
          className={inputClass}
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        {isPaused && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => updateStore({ isPaused: false })}
            className={primaryButton}
          >
            Start taking orders
          </button>
        )}
        <button
          type="submit"
          disabled={isUpdating}
          className={isPaused ? secondaryButton : primaryButton}
        >
          {isPaused ? 'Save message' : 'Pause new orders'}
        </button>
      </div>
    </form>
  );
}
