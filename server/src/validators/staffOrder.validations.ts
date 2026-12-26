import z from 'zod';

import {
  CustomerType,
  FulfilmentType,
  OrderSource,
  PaymentMethod,
} from '../generated/prisma/enums';
import { discountPercentSchema, phoneSchema } from './common.validations';
import { customerTypeSchema } from './customer.validations';

export const amount = (field: string) =>
  z
    .number(`${field} should be a number`)
    .min(0, `${field} cannot be negative`)
    .max(1000000, `${field} is too high`)
    .multipleOf(0.01, `${field} can have at most 2 decimal places`);

export const optionalText = (field: string, max: number) =>
  z
    .string(`${field} should be text`)
    .trim()
    .max(max, `${field} can be at most ${max} characters`)
    .transform((text) => text || null)
    .nullable()
    .default(null);

export const addressFields = {
  address: z
    .string('Address is required')
    .trim()
    .min(3, 'Address should be at least 3 characters')
    .max(300, 'Address can be at most 300 characters'),
  area: z
    .string('Area is required')
    .trim()
    .min(2, 'Area should be at least 2 characters')
    .max(50, 'Area can be at most 50 characters'),
  postalCode: z
    .string('PIN code should be text')
    .trim()
    .regex(/^(\d{6})?$/, 'PIN code should be 6 digits')
    .transform((postalCode) => postalCode || null)
    .nullable()
    .default(null),
};

const paymentFields = {
  amount: amount('Amount').positive('Amount should be more than Rs. 0'),
  method: z.enum(
    {
      CASH: PaymentMethod.CASH,
      UPI: PaymentMethod.UPI,
      BANK_TRANSFER: PaymentMethod.BANK_TRANSFER,
    },
    'Choose cash, UPI or bank transfer',
  ),
  reference: optionalText('Reference', 100),
};

const orderFields = {
  source: z.enum(
    {
      PHONE: OrderSource.PHONE,
      WHATSAPP: OrderSource.WHATSAPP,
      WALK_IN: OrderSource.WALK_IN,
    },
    'Choose phone, WhatsApp or walk-in',
  ),
  customerType: customerTypeSchema.default(CustomerType.RETAIL),
  customerId: z.string('Invalid customer').nullable().default(null),
  userId: z.string('Invalid website account').nullable().default(null),
  contactName: z
    .string('Customer name is required')
    .trim()
    .min(2, 'Customer name should be at least 2 characters')
    .max(200, 'Customer name can be at most 200 characters'),
  contactPhone: phoneSchema,
  requestedDate: z.iso.date('Date must be in YYYY-MM-DD format'),
  discountAmount: amount('Discount').default(0),
  notes: optionalText('Notes', 500),
  items: z
    .array(
      z.object({
        productOptionId: z.string('Choose a product').min(1),
        quantity: z
          .number('Quantity should be a number')
          .int('Quantity should be a whole number')
          .min(1, 'Quantity should be at least 1')
          .max(999, 'Quantity can be at most 999'),
        discountPercent: discountPercentSchema.nullable().default(null),
      }),
      'Add at least one product',
    )
    .min(1, 'Add at least one product')
    .max(50, 'An order can have at most 50 products')
    .refine(
      (items) =>
        new Set(items.map(({ productOptionId }) => productOptionId)).size ===
        items.length,
      'Each product size can be in the order only once',
    ),
};

const fulfilmentFields = {
  [FulfilmentType.PICKUP]: {
    fulfilmentType: z.literal(FulfilmentType.PICKUP),
  },
  [FulfilmentType.DELIVERY]: {
    fulfilmentType: z.literal(FulfilmentType.DELIVERY),
    deliveryCharge: amount('Delivery charge'),
    ...addressFields,
  },
};

const createExtraFields = {
  requestId: z.uuid('Invalid request id'),
  payment: z.object(paymentFields).nullable().default(null),
};

const editExtraFields = {
  updatedAt: z.iso.datetime('Invalid order version'),
};

const FULFILMENT_MESSAGE = 'Fulfilment type must be PICKUP or DELIVERY';

export const createStaffOrderSchema = z.discriminatedUnion(
  'fulfilmentType',
  [
    z.object({
      ...orderFields,
      ...createExtraFields,
      ...fulfilmentFields.PICKUP,
    }),
    z.object({
      ...orderFields,
      ...createExtraFields,
      ...fulfilmentFields.DELIVERY,
    }),
  ],
  FULFILMENT_MESSAGE,
);

export const updateStaffOrderSchema = z.discriminatedUnion(
  'fulfilmentType',
  [
    z.object({
      ...orderFields,
      ...editExtraFields,
      ...fulfilmentFields.PICKUP,
    }),
    z.object({
      ...orderFields,
      ...editExtraFields,
      ...fulfilmentFields.DELIVERY,
    }),
  ],
  FULFILMENT_MESSAGE,
);

export const cancelOrderSchema = z.object({
  reason: z
    .string('Reason is required')
    .trim()
    .min(3, 'Reason should be at least 3 characters')
    .max(200, 'Reason can be at most 200 characters'),
  refundAmount: amount('Refund').nullable().default(null),
});

export type CancelOrderInput = z.infer<typeof cancelOrderSchema>;

export const addPaymentSchema = z.object({
  ...paymentFields,
  type: z.enum(['RECEIVED', 'RETURNED'], 'Type must be RECEIVED or RETURNED'),
  paidOn: z.iso.date('Payment date must be in YYYY-MM-DD format'),
});

export const addRefundSchema = z.object({
  amount: paymentFields.amount,
  reference: z
    .string('Razorpay refund ID is required')
    .trim()
    .regex(
      /^rfnd_[A-Za-z\d]+$/,
      'Enter the Razorpay refund ID. It starts with rfnd_',
    ),
  reason: cancelOrderSchema.shape.reason,
  paidOn: addPaymentSchema.shape.paidOn,
});

export const sendRefundSchema = z.object({
  amount: paymentFields.amount,
  reason: cancelOrderSchema.shape.reason,
  requestId: createExtraFields.requestId,
});

export type SendRefundInput = z.infer<typeof sendRefundSchema>;
export type AddRefundInput = z.infer<typeof addRefundSchema>;
export type CreateStaffOrderInput = z.infer<typeof createStaffOrderSchema>;
export type UpdateStaffOrderInput = z.infer<typeof updateStaffOrderSchema>;
export type AddPaymentInput = z.infer<typeof addPaymentSchema>;
