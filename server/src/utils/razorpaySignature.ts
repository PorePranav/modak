import { Request } from 'express';
import { createHmac, timingSafeEqual } from 'node:crypto';

export const isValidSignature = (
  payload: string | Buffer,
  signature: string,
  secret?: string,
): boolean => {
  if (!secret) return false;

  const expected = createHmac('sha256', secret).update(payload).digest();
  const received = Buffer.from(signature, 'hex');

  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
};

export const isValidRazorpaySignature = (req: Request): boolean => {
  const signature = req.headers['x-razorpay-signature'];

  if (!req.rawBody || typeof signature !== 'string') return false;

  return isValidSignature(
    req.rawBody,
    signature,
    process.env.RAZORPAY_WEBHOOK_SECRET,
  );
};
