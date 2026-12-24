import { getStoreSettings } from './storeUtils';
import { getTodayInIndia } from './utilFunctions';
import { OrderStatus } from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import type { StoreSettings } from '../generated/prisma/client';

export const awaitingInvoiceWhere = {
  paymentStatus: true,
  status: { not: OrderStatus.REFUNDED },
  taxableValue: { not: null },
  invoice: null,
} satisfies Prisma.OrderWhereInput;

type InvoiceSettings = Pick<
  StoreSettings,
  'legalName' | 'registeredAddress' | 'gstin' | 'fssaiNumber' | 'invoicePrefix'
>;

export const getInvoiceDetails = ({
  legalName,
  registeredAddress,
  gstin,
  fssaiNumber,
  invoicePrefix,
}: InvoiceSettings) =>
  legalName && registeredAddress && gstin && fssaiNumber && invoicePrefix
    ? {
        invoicePrefix,
        seller: { legalName, address: registeredAddress, gstin, fssaiNumber },
      }
    : null;

export const getInvoiceNumber = (
  prefix: string,
  issuedAt: Date,
  sequence: number,
) => {
  const date = getTodayInIndia(issuedAt).slice(2).split('-').reverse().join('');

  return `${prefix}-${date}-${String(sequence).padStart(4, '0')}`;
};

export const issueInvoice = async (
  tx: Prisma.TransactionClient,
  order: { id: string; taxableValue: Prisma.Decimal | null },
  issuedAt: Date,
) => {
  const invoiceDetails = getInvoiceDetails(await getStoreSettings(tx));

  if (!invoiceDetails || !order.taxableValue) return;

  const { invoicePrefix, seller } = invoiceDetails;
  const date = new Date(getTodayInIndia(issuedAt));

  const { lastSequence: sequence } = await tx.dailyInvoiceCounter.upsert({
    where: { date },
    create: { date, lastSequence: 1 },
    update: { lastSequence: { increment: 1 } },
  });

  await tx.invoice.create({
    data: {
      ...seller,
      orderId: order.id,
      number: getInvoiceNumber(invoicePrefix, issuedAt, sequence),
      issuedAt,
    },
  });
};
