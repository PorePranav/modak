import { DEFAULT_INVOICE_PREFIX, STORE_STATE } from '../config/store.config';
import AppError from './AppError';
import { activeOrderWhere, customerTypeLabels } from './orderUtils';
import { getStoreSettings } from './storeUtils';
import { getTodayInIndia } from './utilFunctions';
import { CustomerType } from '../generated/prisma/enums';
import { Prisma } from '../generated/prisma/client';
import type {
  Customer,
  Order,
  StoreSettings,
} from '../generated/prisma/client';

export const awaitingInvoiceWhere = {
  ...activeOrderWhere,
  taxableValue: { not: null },
  invoice: null,
} satisfies Prisma.OrderWhereInput;

type InvoiceSettings = Pick<
  StoreSettings,
  | 'legalName'
  | 'registeredAddress'
  | 'gstin'
  | 'fssaiNumber'
  | 'invoicePrefix'
  | 'wholesalePrefix'
>;

export const getInvoiceDetails = ({
  legalName,
  registeredAddress,
  gstin,
  fssaiNumber,
  invoicePrefix,
  wholesalePrefix,
}: InvoiceSettings) =>
  legalName && registeredAddress && gstin && fssaiNumber
    ? {
        prefixes: {
          [CustomerType.RETAIL]: invoicePrefix || DEFAULT_INVOICE_PREFIX,
          [CustomerType.WHOLESALE]: wholesalePrefix,
        },
        seller: { legalName, address: registeredAddress, gstin, fssaiNumber },
      }
    : null;

export const getFinancialYear = (date: Date) => {
  const [year, month] = getTodayInIndia(date).split('-').map(Number);
  const startYear = month >= 4 ? year : year - 1;

  return [startYear, startYear + 1]
    .map((financialYear) => String(financialYear).slice(-2))
    .join('');
};

export const getInvoiceNumber = (
  prefix: string,
  financialYear: string,
  sequence: number,
) => `${prefix}/${financialYear}/${String(sequence).padStart(4, '0')}`;

export const getNextInvoiceNumbers = async (
  tx: Prisma.TransactionClient,
  date = new Date(),
) => {
  const counters = await tx.invoiceCounter.findMany({
    where: { financialYear: getFinancialYear(date) },
  });
  const getNext = (series: CustomerType) =>
    (counters.find((counter) => counter.series === series)?.lastSequence ?? 0) +
    1;

  return {
    [CustomerType.RETAIL]: getNext(CustomerType.RETAIL),
    [CustomerType.WHOLESALE]: getNext(CustomerType.WHOLESALE),
  };
};

export const setNextInvoiceNumber = async (
  tx: Prisma.TransactionClient,
  series: CustomerType,
  nextNumber: number,
) => {
  const financialYear = getFinancialYear(new Date());
  const where = { series_financialYear: { series, financialYear } };

  await tx.invoiceCounter.upsert({
    where,
    create: { series, financialYear, lastSequence: 0 },
    update: { lastSequence: { increment: 0 } },
  });

  const { _max } = await tx.invoice.aggregate({
    where: { series, financialYear },
    _max: { sequence: true },
  });
  const lastIssued = _max.sequence ?? 0;

  if (nextNumber <= lastIssued)
    throw new AppError(
      `The next ${customerTypeLabels[series].toLowerCase()} invoice number should be at least ${lastIssued + 1}, because ${lastIssued} is already used`,
      400,
    );

  await tx.invoiceCounter.update({
    where,
    data: { lastSequence: nextNumber - 1 },
  });
};

export const getInvoiceBuyer = (
  customer: Pick<
    Customer,
    'name' | 'address' | 'area' | 'postalCode' | 'gstin'
  > | null,
) =>
  customer && {
    buyerName: customer.name,
    buyerAddress: [
      customer.address,
      customer.area,
      [STORE_STATE.name, customer.postalCode].filter(Boolean).join(' '),
    ]
      .filter(Boolean)
      .join(', '),
    buyerGstin: customer.gstin,
  };

export const issueInvoice = async (
  tx: Prisma.TransactionClient,
  order: Pick<Order, 'id' | 'taxableValue' | 'customerType' | 'customerId'>,
  issuedAt: Date,
) => {
  const invoiceDetails = getInvoiceDetails(await getStoreSettings(tx));

  if (!invoiceDetails || !order.taxableValue) return;

  const { prefixes, seller } = invoiceDetails;
  const series = order.customerType;
  const financialYear = getFinancialYear(issuedAt);
  const customer = order.customerId
    ? await tx.customer.findUnique({ where: { id: order.customerId } })
    : null;

  const { lastSequence: sequence } = await tx.invoiceCounter.upsert({
    where: { series_financialYear: { series, financialYear } },
    create: { series, financialYear, lastSequence: 1 },
    update: { lastSequence: { increment: 1 } },
  });

  await tx.invoice.create({
    data: {
      ...seller,
      ...getInvoiceBuyer(customer),
      orderId: order.id,
      series,
      financialYear,
      sequence,
      number: getInvoiceNumber(prefixes[series], financialYear, sequence),
      issuedAt,
    },
  });
};

export const updateInvoiceBuyer = async (
  tx: Prisma.TransactionClient,
  orderId: string,
  customerId: string | null,
) => {
  if (!customerId) return;

  const customer = await tx.customer.findUniqueOrThrow({
    where: { id: customerId },
  });

  await tx.invoice.updateMany({
    where: { orderId },
    data: { ...getInvoiceBuyer(customer) },
  });
};
