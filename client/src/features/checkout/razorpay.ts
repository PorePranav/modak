import type { CreatedOrder, VerifyPaymentPayload } from '../../types/types';
import { LOGO_URL, STORE_NAME } from '../../utils/store';

const SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';
const RAZORPAY_KEY_ID: string | undefined = import.meta.env
  .VITE_APP_RAZORPAY_KEY_ID;

type RazorpayResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  image: string;
  prefill: RazorpayPrefill;
  theme: { color: string };
  handler: (response: RazorpayResponse) => void;
  modal: { ondismiss: () => void };
};

export type RazorpayPrefill = {
  name?: string;
  email?: string;
  contact?: string;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

export function loadRazorpay(): Promise<void> {
  if (!RAZORPAY_KEY_ID)
    return Promise.reject(new Error('Online payment is not set up yet'));

  if (window.Razorpay) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error('The payment page could not load. Check your internet'));
    };
    document.body.appendChild(script);
  });
}

export function openRazorpay(
  { razorpayOrderId, amount, currency }: CreatedOrder,
  prefill: RazorpayPrefill,
): Promise<VerifyPaymentPayload | null> {
  return new Promise((resolve) => {
    const razorpay = new window.Razorpay!({
      key: RAZORPAY_KEY_ID!,
      order_id: razorpayOrderId,
      amount,
      currency,
      name: STORE_NAME,
      image: `${window.location.origin}${LOGO_URL}`,
      prefill,
      theme: { color: '#c21e81' },
      handler: (response) =>
        resolve({
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        }),
      modal: { ondismiss: () => resolve(null) },
    });

    razorpay.open();
  });
}
