import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

import type { ApiError } from '../../services/api';
import { fetchOrder } from '../../services/apiOrders';
import { createOrder, verifyPayment } from '../../services/apiPayments';
import type { CreateOrderPayload } from '../../types/types';
import { loadRazorpay, openRazorpay, type RazorpayPrefill } from './razorpay';

type PlaceOrderPayload = {
  newOrder: CreateOrderPayload;
  prefill: RazorpayPrefill;
};

type PlaceOrderResult = {
  orderId: string;
  isPaid: boolean;
  message?: string;
};

async function placeOrderAndPay({
  newOrder,
  prefill,
}: PlaceOrderPayload): Promise<PlaceOrderResult> {
  await loadRazorpay();

  const createdOrder = await createOrder(newOrder);
  const { orderId } = createdOrder;
  const payment = await openRazorpay(createdOrder, prefill);

  if (!payment) {
    const order = await fetchOrder(orderId).catch(() => null);
    return { orderId, isPaid: order?.paymentStatus ?? false };
  }

  try {
    await verifyPayment(payment);
    return { orderId, isPaid: true };
  } catch (err) {
    return { orderId, isPaid: true, message: (err as Error).message };
  }
}

export function usePlaceOrder() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    mutate: placeOrder,
    isPending: isPlacing,
    data,
    error,
  } = useMutation<PlaceOrderResult, ApiError, PlaceOrderPayload>({
    mutationFn: placeOrderAndPay,
    onSuccess: ({ orderId, isPaid, message }) => {
      if (!isPaid) return;

      queryClient.invalidateQueries({ queryKey: ['orders'] });
      navigate(`/orders/${orderId}/confirmation`, {
        replace: true,
        viewTransition: true,
        state: { message },
      });
    },
    onError: (error) => {
      if (error.status === 409)
        queryClient.invalidateQueries({ queryKey: ['orders'] });
      else toast.error(error.message || 'Could not place the order');

      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['store'] });
      queryClient.invalidateQueries({ queryKey: ['delivery-fee'] });
    },
  });

  return {
    placeOrder,
    isPlacing,
    wasNotPaid: data?.isPaid === false,
    earlierPayment: error?.status === 409 ? error.message : undefined,
  };
}
