import { Link } from 'react-router-dom';

import CartItemRow from '../features/cart/CartItemRow';
import CartSkeleton from '../features/cart/CartSkeleton';
import { isAvailable } from '../features/cart/cartUi';
import ClearCart from '../features/cart/ClearCart';
import { useCart } from '../features/cart/useCart';
import StoreNotice from '../features/store/StoreNotice';
import { useStore } from '../features/store/useStore';
import PageLayout from '../styles/PageLayout';
import { cardClass, pageTitleClass, primaryButton } from '../styles/classes';
import EmptyState from '../ui/EmptyState';
import ErrorMessage from '../ui/ErrorMessage';
import PriceRow from '../ui/PriceRow';
import { formatAmount } from '../utils/currency';

export default function Cart() {
  const { cart, itemCount, isPending, error, refetch } = useCart();
  const { store } = useStore();
  const freeDeliveryAbove = store?.freeDeliveryAbove ?? null;
  const isDeliveryFree =
    store &&
    cart &&
    freeDeliveryAbove !== null &&
    cart.totalCartPrice > freeDeliveryAbove;
  const canCheckout = cart?.items.every(isAvailable);

  return (
    <PageLayout title="Cart">
      <h1 className={`${pageTitleClass} mb-6`}>Your cart</h1>

      {isPending ? (
        <CartSkeleton />
      ) : error || !cart ? (
        <ErrorMessage
          message={error?.message ?? 'Please try again'}
          onRetry={refetch}
        />
      ) : cart.items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          message="Add something to get started."
          linkTo="/products"
          linkLabel="See Our Products"
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_22rem]">
          <section className={`${cardClass} px-5`}>
            <div className="flex items-center justify-between gap-3 border-b border-border py-2">
              <p className="text-muted">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </p>
              <ClearCart />
            </div>
            <ul className="divide-y divide-border">
              {cart.items.map((item) => (
                <CartItemRow key={item.id} item={item} />
              ))}
            </ul>
          </section>

          <section className={`${cardClass} p-5 sm:p-6 lg:sticky lg:top-24`}>
            <dl className="space-y-2">
              <PriceRow
                strong
                label="Subtotal"
                value={formatAmount(cart.totalCartPrice)}
              />
              <PriceRow
                label="GST included"
                value={formatAmount(cart.cgstAmount + cart.sgstAmount)}
              />
            </dl>
            <p className="mt-3 text-sm text-muted">
              {isDeliveryFree
                ? `Pickup is free, and so is delivery up to ${store.maxDeliveryDistanceKm} km for this order.`
                : `Pickup is free. If you choose delivery, you will see the fee before you pay.`}
              {!isDeliveryFree &&
                freeDeliveryAbove !== null &&
                ` Delivery is free for orders above ${formatAmount(freeDeliveryAbove)}.`}
            </p>
            {store?.isPaused ? (
              <StoreNotice className="mt-5" />
            ) : canCheckout ? (
              <Link
                viewTransition
                to="/checkout"
                className={`${primaryButton} mt-5 w-full`}
              >
                Go to checkout
              </Link>
            ) : (
              <p className="mt-5 rounded-2xl border border-warning bg-warning/15 px-4 py-3 font-semibold">
                Remove the unavailable items to continue.
              </p>
            )}
          </section>
        </div>
      )}
    </PageLayout>
  );
}
