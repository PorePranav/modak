import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';

import { useAddresses } from '../features/addresses/useAddresses';
import { useUser } from '../features/authentication/useUser';
import { getMinLeadDays, isAvailable } from '../features/cart/cartUi';
import { useCart } from '../features/cart/useCart';
import CheckoutSection from '../features/checkout/CheckoutSection';
import CheckoutSkeleton from '../features/checkout/CheckoutSkeleton';
import DateSection from '../features/checkout/DateSection';
import DeliverySection from '../features/checkout/DeliverySection';
import PickupSection, {
  type PickupContact,
} from '../features/checkout/PickupSection';
import { useDeliveryFee } from '../features/checkout/useDeliveryFee';
import { usePlaceOrder } from '../features/checkout/usePlaceOrder';
import PolicyLink from '../features/policies/PolicyLink';
import StoreNotice from '../features/store/StoreNotice';
import {
  getEarliestOpenDate,
  isClosedOn,
  isPastCutoff,
} from '../features/store/storeDates';
import { useStore } from '../features/store/useStore';
import PageLayout from '../styles/PageLayout';
import { cardClass, pageTitleClass, primaryButton } from '../styles/classes';
import type { CreateOrderPayload, FulfilmentType } from '../types/types';
import ChoiceCard from '../ui/ChoiceCard';
import EmptyState from '../ui/EmptyState';
import ErrorMessage from '../ui/ErrorMessage';
import PriceRow from '../ui/PriceRow';
import { formatAmount } from '../utils/currency';

export default function Checkout() {
  const { user } = useUser();
  const { cart, isPending, error, refetch } = useCart();
  const { placeOrder, isPlacing, wasNotPaid, earlierPayment } = usePlaceOrder();
  const { store } = useStore();
  const isPaused = store?.isPaused ?? false;

  const [fulfilmentType, setFulfilmentType] =
    useState<FulfilmentType>('PICKUP');
  const [chosenDate, setChosenDate] = useState('');
  const minLeadDays = store && cart ? getMinLeadDays(cart.items, store) : 0;
  const earliestDate = store ? getEarliestOpenDate(store, minLeadDays) : '';
  const isDateOpen =
    store && chosenDate >= earliestDate && !isClosedOn(store, chosenDate);
  const nextOpenDate =
    store && !chosenDate && minLeadDays === 0 && isPastCutoff(store)
      ? earliestDate
      : '';
  const requestedDate = isDateOpen ? chosenDate : nextOpenDate;
  const [savedContact, setContact] = useState<PickupContact>();
  const contact = savedContact ?? {
    contactName: user?.name ?? '',
    contactPhone: '',
  };

  const [selectedAddressId, setSelectedAddressId] = useState<string>();

  const isPickup = fulfilmentType === 'PICKUP';
  const {
    addresses,
    isPending: isLoadingAddresses,
    error: addressesError,
  } = useAddresses(!isPickup);
  const address =
    addresses.find(({ id }) => id === selectedAddressId) ?? addresses[0];
  const {
    deliveryFee,
    isLoading: isLoadingFee,
    error: feeError,
  } = useDeliveryFee(isPickup ? undefined : address?.id, cart?.totalCartPrice);

  if (earlierPayment)
    return (
      <PageLayout title="Checkout">
        <EmptyState
          title="Please do not pay again yet"
          message={earlierPayment}
          linkTo="/orders"
          linkLabel="See my orders"
        />
      </PageLayout>
    );

  if (isPending)
    return (
      <PageLayout title="Checkout">
        <h1 className={`${pageTitleClass} mb-6`}>Checkout</h1>
        <CheckoutSkeleton />
      </PageLayout>
    );

  if (error || !cart)
    return (
      <PageLayout title="Checkout">
        <ErrorMessage
          message={error?.message ?? 'Please try again'}
          onRetry={refetch}
        />
      </PageLayout>
    );

  if (cart.items.length === 0 || !cart.items.every(isAvailable))
    return (
      <PageLayout title="Checkout">
        <EmptyState
          title={
            cart.items.length === 0
              ? 'Your cart is empty'
              : 'Some items are no longer available'
          }
          message={
            cart.items.length === 0
              ? 'Add something before you check out.'
              : 'Remove them from your cart, then check out.'
          }
          linkTo={cart.items.length === 0 ? '/products' : '/cart'}
          linkLabel={
            cart.items.length === 0 ? 'See our products' : 'Go to cart'
          }
        />
      </PageLayout>
    );

  const deliveryCharge = isPickup ? 0 : deliveryFee?.deliveryCharge;
  const total =
    deliveryCharge === undefined
      ? undefined
      : cart.totalCartPrice + deliveryCharge;

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!requestedDate) {
      toast.error(`Choose a ${isPickup ? 'pickup' : 'delivery'} date`);
      document.getElementById('date')?.scrollIntoView();
      return;
    }

    if (!isPickup && !address) {
      toast.error('Add a delivery address');
      return;
    }

    const newOrder: CreateOrderPayload = isPickup
      ? { fulfilmentType: 'PICKUP', requestedDate, ...contact }
      : { fulfilmentType: 'DELIVERY', requestedDate, addressId: address.id };

    placeOrder({
      newOrder,
      prefill: {
        name: isPickup ? contact.contactName : address.fullName,
        email: user?.email,
        contact: isPickup ? contact.contactPhone : address.phoneNumber,
      },
    });
  }

  return (
    <PageLayout title="Checkout">
      <h1 className={`${pageTitleClass} mb-6`}>Checkout</h1>
      <StoreNotice className="mb-6" />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <form id="checkout" onSubmit={handleSubmit} className="space-y-4">
          <CheckoutSection title="Pickup or delivery?">
            <div className="grid gap-3 sm:grid-cols-2">
              <ChoiceCard
                name="fulfilmentType"
                title="Pickup"
                checked={isPickup}
                onSelect={() => setFulfilmentType('PICKUP')}
              >
                Free, from our Pune outlet
              </ChoiceCard>
              <ChoiceCard
                name="fulfilmentType"
                title="Delivery"
                checked={!isPickup}
                onSelect={() => setFulfilmentType('DELIVERY')}
              >
                {store &&
                  `Up to ${store.maxDeliveryDistanceKm} km, fee by distance`}
                {store &&
                  store.freeDeliveryAbove !== null &&
                  `. Free above ${formatAmount(store.freeDeliveryAbove)}`}
              </ChoiceCard>
            </div>
          </CheckoutSection>

          {isPickup && (
            <PickupSection contact={contact} onChange={setContact} />
          )}
          <DateSection
            items={cart.items}
            fulfilmentType={fulfilmentType}
            requestedDate={requestedDate}
            onChange={setChosenDate}
          />
        </form>

        {!isPickup && (
          <div className="lg:col-start-1">
            <DeliverySection
              addresses={addresses}
              isPending={isLoadingAddresses}
              error={addressesError}
              addressId={address?.id}
              onChange={setSelectedAddressId}
            />
          </div>
        )}

        <section
          className={`${cardClass} p-5 sm:p-6 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1`}
        >
          <h2 className="text-lg font-extrabold">Your order</h2>
          <dl className="mt-4 space-y-2">
            {cart.items.map(({ id, quantity, productOption }) => (
              <PriceRow
                key={id}
                label={`${quantity} × ${productOption.product.name} (${productOption.label})`}
                value={formatAmount(Number(productOption.price) * quantity)}
              />
            ))}
          </dl>
          <dl className="mt-4 space-y-2 border-t border-border pt-4">
            <PriceRow
              label="Subtotal"
              value={formatAmount(cart.totalCartPrice)}
            />
            <PriceRow
              label={
                deliveryFee && !isPickup
                  ? `Delivery (${deliveryFee.distanceFromStore.toFixed(1)} km)`
                  : isPickup
                    ? 'Pickup'
                    : 'Delivery'
              }
              value={
                isPickup
                  ? 'Free'
                  : deliveryCharge !== undefined
                    ? deliveryCharge === 0
                      ? 'Free'
                      : formatAmount(deliveryCharge)
                    : isLoadingFee
                      ? 'Checking...'
                      : 'Choose an address'
              }
            />
            <PriceRow
              strong
              label="Total"
              value={total !== undefined ? formatAmount(total) : '...'}
            />
          </dl>
          <p className="mt-2 text-sm text-muted">All prices GST inclusive.</p>

          {feeError && !isPickup && (
            <p
              role="alert"
              className="mt-4 rounded-2xl border border-warning bg-warning/15 px-4 py-3 text-sm font-semibold"
            >
              {feeError.message}
            </p>
          )}

          {wasNotPaid && !isPlacing && (
            <p
              role="alert"
              className="mt-4 rounded-2xl border border-warning bg-warning/15 px-4 py-3 text-sm font-semibold"
            >
              The payment was not completed, so the order is not placed. Your
              cart is saved. If money left your account, check My orders before
              you pay again.
            </p>
          )}

          <p className="mt-4 text-sm font-semibold">
            Orders cannot be changed or cancelled once placed. Refunds are only
            for damaged, wrong, missing or late items.
          </p>
          <p className="mt-2 text-sm text-muted">
            By paying, you agree to our{' '}
            <PolicyLink to="/terms" newTab>
              terms
            </PolicyLink>{' '}
            and{' '}
            <PolicyLink to="/refunds" newTab>
              refund policy
            </PolicyLink>
            .
          </p>
          <button
            type="submit"
            form="checkout"
            disabled={isPlacing || isPaused || total === undefined}
            className={`${primaryButton} mt-3 w-full`}
          >
            {isPlacing
              ? 'Opening payment...'
              : isPaused
                ? 'Orders are paused'
                : total !== undefined
                  ? `Pay ${formatAmount(total)}`
                  : 'Pay'}
          </button>
        </section>
      </div>
    </PageLayout>
  );
}
