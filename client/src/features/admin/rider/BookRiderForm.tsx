import { useState, type FormEvent } from 'react';

import {
  labelClass,
  primaryButton,
  secondaryButton,
} from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import ChipGroup from '../../../ui/ChipGroup';
import PriceRow from '../../../ui/PriceRow';
import { formatAmount } from '../../../utils/currency';
import { formatAddress } from '../../addresses/addressUi';
import { hasPin } from '../location/locationUi';
import { getMapSearchUrl } from '../orders/adminOrderUi';
import { weightOptions } from './riderUi';
import { useBookRider } from './useBookRider';
import { useRiderQuote } from './useRiderQuote';

type BookRiderFormProps = {
  order: AdminOrder;
  onCloseModal?: () => void;
};

export default function BookRiderForm({
  order,
  onCloseModal,
}: BookRiderFormProps) {
  const [weight, setWeight] = useState('5');
  const [isInsured, setIsInsured] = useState(false);
  const options = { weightKg: Number(weight), isInsured };
  const { quote, isFetching, error, refetch } = useRiderQuote({
    orderId: order.id,
    ...options,
  });
  const { bookRider, isBooking } = useBookRider();
  const isPinned = hasPin(order);
  const balanceDue = Number(order.balanceDue);
  const insuredAmount = Number(order.subtotal) - Number(order.discountAmount);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!quote) return;

    bookRider(
      {
        orderId: order.id,
        newBooking: { ...options, price: Number(quote.price) },
      },
      { onSuccess: onCloseModal },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2 pr-10">
        <h2 className="text-2xl font-extrabold tracking-tight">Book rider</h2>
        <p>
          A Borzo rider comes to the shop now and takes the order to{' '}
          {order.contactName}.
        </p>
        {order.deliveryAddress && (
          <p className="text-muted wrap-break-word">
            {formatAddress(order.deliveryAddress)}
          </p>
        )}
        {!isPinned && (
          <p
            role="alert"
            className="rounded-2xl border border-warning bg-warning/15 px-4 py-3 font-semibold"
          >
            No pin location was given for this order. Borzo will use only the
            written address, so the rider may go to the wrong place. You can
            still book.
          </p>
        )}
        {balanceDue > 0 && (
          <p className="font-bold text-danger">
            {formatAmount(balanceDue)} is still due. The rider does not collect
            it.
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <p className={labelClass}>Weight</p>
        <ChipGroup
          label="Weight"
          options={weightOptions}
          value={weight}
          onChange={setWeight}
        />
      </div>

      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isInsured}
          onChange={(e) => setIsInsured(e.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 accent-primary"
        />
        <span>Insure for {formatAmount(insuredAmount)} (extra fee)</span>
      </label>

      <div aria-live="polite" className="border-t border-border pt-4">
        {isFetching ? (
          <p className="text-muted">Checking the price...</p>
        ) : error || !quote ? (
          <div className="space-y-3">
            <p className="font-bold text-danger">
              {error?.message ?? 'Could not get the price'}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className={secondaryButton}
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {quote.isTest && (
              <p className="font-bold text-danger">
                This is Borzo's test system. No rider will come.
              </p>
            )}
            <dl className="space-y-2">
              <PriceRow
                label="Delivery fee on this order"
                value={formatAmount(order.deliveryCharge)}
              />
              {Number(quote.insuranceFee) > 0 && (
                <PriceRow
                  label="Insurance, included below"
                  value={formatAmount(quote.insuranceFee)}
                />
              )}
              <PriceRow
                label="Borzo price"
                value={formatAmount(quote.price)}
                strong
              />
            </dl>
            {quote.dropLocation && !isPinned && (
              <p>
                Borzo found this place from the written address.{' '}
                <a
                  href={getMapSearchUrl(
                    `${quote.dropLocation.latitude},${quote.dropLocation.longitude}`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-primary underline-offset-4 hover:underline"
                >
                  Check it on the map
                </a>{' '}
                before booking.
              </p>
            )}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isBooking || isFetching || !quote || Boolean(error)}
        className={`${primaryButton} w-full`}
      >
        {isBooking ? 'Booking...' : 'Book rider'}
      </button>
    </form>
  );
}
