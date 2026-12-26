import {
  BORZO_MOTORBIKE_ID,
  BORZO_TEST_API_URL,
  BORZO_TIMEOUT_MS,
  STORE_ADDRESS,
  STORE_LOCATION,
  STORE_NAME,
  STORE_PHONE,
} from '../config/store.config';
import AppError from './AppError';
import { formatAddress, getOrderNumber } from './orderUtils';
import { RiderBookingStatus } from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import { borzoResponseSchema } from '../validators/rider.validations';
import type { BorzoOrder } from '../validators/rider.validations';

type DeliveryOrder = Prisma.OrderGetPayload<{
  include: { deliveryAddress: true };
}>;

type RiderOptions = { weightKg: number; isInsured: boolean };

export class BorzoNoAnswerError extends AppError {
  constructor() {
    super('Borzo did not answer. Please try again in a few minutes', 502);
  }
}

const errorMessages: Record<string, string> = {
  invalid_auth_token: 'Borzo did not accept the API token on the server',
  required_auth_token: 'Borzo did not accept the API token on the server',
  insufficient_balance:
    'The Borzo balance is too low. Please add money to the Borzo account',
  insufficient_funds: 'The Borzo payment card was declined',
  order_is_duplicate:
    'Borzo already has the same booking from a short while ago. Please check the Borzo account',
  order_cannot_be_canceled:
    'Borzo can no longer cancel this rider. Please call Borzo or the rider',
  requests_limit_exceeded:
    'Too many requests to Borzo. Please try again in a minute',
  service_unavailable: 'Borzo is not available right now. Please try again',
};

const getApiUrl = () => process.env.BORZO_API_URL || BORZO_TEST_API_URL;

export const isBorzoTest = () => new URL(getApiUrl()).hostname.includes('test');

const throwBorzoError = (codes: string[], details: unknown): never => {
  console.error('Borzo refused a request', codes, JSON.stringify(details));

  const knownCode = codes.find((code) => errorMessages[code]);

  if (knownCode) throw new AppError(errorMessages[knownCode], 400);

  if (codes.includes('invalid_parameters'))
    throw new AppError(
      'Borzo did not accept the address or phone number of this order. Please check them',
      400,
    );

  throw new AppError('Borzo could not do this. Please try again', 502);
};

const callBorzo = async (path: string, body?: unknown) => {
  const token = process.env.BORZO_AUTH_TOKEN;

  if (!token) throw new AppError('Borzo is not set up on the server yet', 503);

  let json: unknown;

  try {
    const response = await fetch(`${getApiUrl()}/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: {
        'X-DV-Auth-Token': token,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(BORZO_TIMEOUT_MS),
    });

    json = await response.json();
  } catch (err) {
    console.error(`Borzo request ${path} failed`, err);

    throw new BorzoNoAnswerError();
  }

  const result = borzoResponseSchema.safeParse(json);

  if (!result.success) {
    console.error(`Unexpected Borzo answer for ${path}`, result.error.issues);

    throw new BorzoNoAnswerError();
  }

  if (!result.data.is_successful)
    throwBorzoError(result.data.errors ?? [], result.data.parameter_errors);

  return result.data;
};

const toIndianPhone = (phone: string) => `91${phone}`;

const getOrderRequest = (
  order: DeliveryOrder,
  { weightKg, isInsured }: RiderOptions,
) => {
  const { deliveryAddress } = order;

  if (!deliveryAddress)
    throw new AppError('This order has no delivery address', 400);

  const { latitude, longitude } = deliveryAddress;
  const address = formatAddress(deliveryAddress)!;

  return {
    matter: 'Sweets and snacks',
    vehicle_type_id: BORZO_MOTORBIKE_ID,
    total_weight_kg: weightKg,
    ...(isInsured && {
      insurance_amount: order.subtotal.sub(order.discountAmount).toFixed(2),
    }),
    points: [
      {
        address: STORE_ADDRESS,
        ...STORE_LOCATION,
        contact_person: {
          name: STORE_NAME,
          phone: toIndianPhone(STORE_PHONE),
        },
      },
      {
        address: (/\bpune\b/i.test(address)
          ? address
          : `${address}, Pune`
        ).slice(0, 350),
        ...(latitude &&
          longitude && {
            latitude: latitude.toNumber(),
            longitude: longitude.toNumber(),
          }),
        contact_person: {
          name: order.contactName,
          phone: toIndianPhone(order.contactPhone),
        },
        client_order_id: getOrderNumber(order.id),
      },
    ],
  };
};

export const getBorzoQuote = async (
  order: DeliveryOrder,
  options: RiderOptions,
) => {
  const {
    order: quote,
    warnings,
    parameter_warnings,
  } = await callBorzo('calculate-order', getOrderRequest(order, options));

  const hasProblem = warnings?.some(
    (warning) => warning === 'invalid_parameters' || errorMessages[warning],
  );

  if (hasProblem || !quote?.payment_amount)
    return throwBorzoError(warnings ?? [], parameter_warnings);

  const { latitude, longitude } = quote.points?.at(-1) ?? {};

  return {
    price: new Prisma.Decimal(quote.payment_amount),
    insuranceFee: new Prisma.Decimal(quote.insurance_fee_amount ?? 0),
    dropLocation: latitude && longitude ? { latitude, longitude } : null,
  };
};

export const createBorzoOrder = async (
  order: DeliveryOrder,
  options: RiderOptions,
) => {
  const { order: borzoOrder } = await callBorzo(
    'create-order',
    getOrderRequest(order, options),
  );

  if (!borzoOrder?.order_id) throw new BorzoNoAnswerError();

  return borzoOrder;
};

export const fetchBorzoOrder = async (partnerOrderId: string) => {
  const { orders } = await callBorzo(
    `orders?order_id=${encodeURIComponent(partnerOrderId)}`,
  );
  const borzoOrder = orders?.find(
    ({ order_id }) => String(order_id) === partnerOrderId,
  );

  if (!borzoOrder)
    throw new AppError('Borzo does not know this booking any more', 502);

  return borzoOrder;
};

export const cancelBorzoOrder = (partnerOrderId: string) =>
  callBorzo('cancel-order', { order_id: Number(partnerOrderId) });

const PICKED_UP_STATUSES = ['parcel_picked_up', 'courier_arrived'];

const getRiderStatus = ({
  status,
  courier,
  points,
}: BorzoOrder): RiderBookingStatus => {
  const deliveryStatus = points?.at(-1)?.delivery?.status ?? '';

  if (status === 'canceled') return RiderBookingStatus.CANCELLED;

  if (status === 'failed') return RiderBookingStatus.FAILED;

  if (status === 'completed')
    return /^(failed|canceled|return)/.test(deliveryStatus)
      ? RiderBookingStatus.FAILED
      : RiderBookingStatus.DELIVERED;

  if (
    PICKED_UP_STATUSES.includes(deliveryStatus) ||
    points?.[0]?.courier_visit_datetime
  )
    return RiderBookingStatus.PICKED_UP;

  return courier ? RiderBookingStatus.ASSIGNED : RiderBookingStatus.SEARCHING;
};

export const getBookingDetails = (borzoOrder: BorzoOrder) => {
  const { payment_amount, courier, points } = borzoOrder;
  const trackingUrl = points?.at(-1)?.tracking_url;

  return {
    status: getRiderStatus(borzoOrder),
    ...(payment_amount && { price: new Prisma.Decimal(payment_amount) }),
    ...(courier && {
      riderName:
        [courier.name, courier.surname].filter(Boolean).join(' ') || null,
      riderPhone: courier.phone ?? null,
    }),
    ...(trackingUrl?.startsWith('https://') && { trackingUrl }),
  };
};
