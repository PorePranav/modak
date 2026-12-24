import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useLocation, useParams } from 'react-router-dom';

import OrderError from '../features/orders/OrderError';
import OrderSkeleton from '../features/orders/OrderSkeleton';
import OrderSummary from '../features/orders/OrderSummary';
import { orderNumber } from '../features/orders/orderUi';
import { useOrder } from '../features/orders/useOrder';
import PageLayout from '../styles/PageLayout';
import {
  pageTitleClass,
  primaryButton,
  secondaryButton,
} from '../styles/classes';
import type { Order } from '../types/types';

function getOutcome({ paymentStatus, status }: Order) {
  if (paymentStatus)
    return {
      title: 'Your order is confirmed',
      message: 'Thank you. We will have it ready for your date.',
    };

  if (status === 'PENDING')
    return {
      title: 'We are confirming your payment',
      message:
        'This usually takes a few seconds. Please do not pay again. If you leave this page, the order shows in My orders once it is confirmed.',
    };

  return {
    title: 'This order was not paid',
    message:
      'We did not receive a payment, so the order was cancelled. Your cart is still saved.',
  };
}

export default function OrderConfirmation() {
  const { orderId = '' } = useParams();
  const queryClient = useQueryClient();
  const location = useLocation();
  const { message } = (location.state ?? {}) as { message?: string };
  const { order, isPending, error, refetch } = useOrder(orderId, true);
  const isPaid = order?.paymentStatus;

  useEffect(() => {
    if (isPaid) queryClient.invalidateQueries({ queryKey: ['cart'] });
  }, [isPaid, queryClient]);

  if (isPending)
    return (
      <PageLayout title="Your order">
        <OrderSkeleton hasBanner />
      </PageLayout>
    );

  if (error || !order)
    return (
      <PageLayout title="Your order">
        <OrderError error={error} onRetry={refetch} />
      </PageLayout>
    );

  const outcome = getOutcome(order);

  return (
    <PageLayout title="Your order">
      <div className="mb-6 rounded-3xl bg-base px-6 py-8 sm:px-10 sm:py-10">
        <p className="font-bold">Order {orderNumber(order.id)}</p>
        <h1 className={`${pageTitleClass} mt-1`} aria-live="polite">
          {outcome.title}
        </h1>
        <p className="mt-2 max-w-xl">{outcome.message}</p>
        {message && !isPaid && (
          <p role="alert" className="mt-3 max-w-xl font-bold">
            {message}
          </p>
        )}
      </div>

      <OrderSummary order={order} />

      <div className="mt-6 flex flex-wrap gap-3">
        {isPaid ? (
          <Link
            viewTransition
            to={`/orders/${order.id}`}
            className={primaryButton}
          >
            Track this order
          </Link>
        ) : order.status === 'CANCELLED' ? (
          <Link viewTransition to="/cart" className={primaryButton}>
            Back to cart
          </Link>
        ) : (
          <Link viewTransition to="/orders" className={primaryButton}>
            My orders
          </Link>
        )}
        <Link viewTransition to="/" className={secondaryButton}>
          Back to home
        </Link>
      </div>
    </PageLayout>
  );
}
