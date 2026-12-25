import { STORE_NAME, STORE_STATE } from '../config/store.config';
import { getGstLines } from './gstUtils';
import { formatAddress, getOrderNumber, isStaffOrder } from './orderUtils';
import {
  createPdf,
  formatDate,
  formatMoney,
  MUTED_COLOR,
  PAGE_MARGIN,
  PAGE_WIDTH,
} from './pdfUtils';
import type { Prisma } from '../generated/prisma/client';

const DRAFT_COLOR = '#b3261e';

const columns = [
  { label: 'Item', width: 137, align: 'left' },
  { label: 'HSN', width: 48, align: 'left' },
  { label: 'Qty', width: 38, align: 'right' },
  { label: 'Price with GST', width: 55, align: 'right' },
  { label: 'Taxable value', width: 60, align: 'right' },
  { label: 'CGST', width: 57, align: 'right' },
  { label: 'SGST', width: 57, align: 'right' },
  { label: 'Total', width: 63.28, align: 'right' },
] as const;

export type InvoiceSeller = {
  legalName: string | null;
  address: string | null;
  gstin: string | null;
  fssaiNumber: string | null;
};

type InvoiceOrder = Prisma.OrderGetPayload<{
  include: { orderItems: true; deliveryAddress: true };
}>;

type InvoiceBuyer = {
  buyerName: string | null;
  buyerAddress: string | null;
  buyerGstin: string | null;
};

type InvoiceDocument = {
  order: InvoiceOrder;
  buyer: InvoiceBuyer | null;
  seller: InvoiceSeller;
  issued: { number: string; issuedAt: Date; cancelledAt: Date | null } | null;
};

export const createInvoicePdf = ({
  order,
  buyer,
  seller,
  issued,
}: InvoiceDocument): Promise<Buffer> => {
  const { doc, write, drawLine, startPageIfNeeded, drawTable, finish } =
    createPdf(
      issued
        ? { Title: `Invoice ${issued.number}`, CreationDate: issued.issuedAt }
        : { Title: 'Draft invoice' },
    );

  const halfWidth = PAGE_WIDTH / 2 - 10;
  const rightColumn = PAGE_MARGIN + PAGE_WIDTH / 2 + 10;
  const placeholder = (label: string) => `[${label} not added yet]`;

  if (!issued) {
    write('DRAFT. This is a preview and not a valid tax invoice.', {
      bold: true,
      size: 11,
      color: DRAFT_COLOR,
    });
    doc.moveDown(0.5);
  }

  if (issued?.cancelledAt) {
    write(`CANCELLED on ${formatDate(issued.cancelledAt)}.`, {
      bold: true,
      size: 11,
      color: DRAFT_COLOR,
    });
    doc.moveDown(0.5);
  }

  const headerTop = doc.y;
  write(STORE_NAME, { bold: true, size: 16, width: halfWidth });
  write(seller.legalName || placeholder('Legal name'), {
    bold: true,
    width: halfWidth,
  });
  write(seller.address || placeholder('Registered address'), {
    width: halfWidth,
  });
  write(`GSTIN: ${seller.gstin || placeholder('GSTIN')}`, { width: halfWidth });
  write(
    `FSSAI Lic. No.: ${seller.fssaiNumber || placeholder('FSSAI number')}`,
    { width: halfWidth },
  );
  const sellerBottom = doc.y;

  const right = {
    x: rightColumn,
    width: halfWidth,
    align: 'right' as const,
  };
  write('Tax Invoice', { ...right, y: headerTop, bold: true, size: 16 });
  write(
    `Invoice no.: ${issued ? issued.number : '[given when the invoice is issued]'}`,
    { ...right, bold: true },
  );
  write(
    `Invoice date: ${issued ? formatDate(issued.issuedAt) : '[given when the invoice is issued]'}`,
    right,
  );
  write(`Order no.: ${getOrderNumber(order.id)}`, right);
  write(`Order date: ${formatDate(order.createdAt)}`, right);

  doc.y = Math.max(sellerBottom, doc.y) + 12;
  drawLine(doc.y);
  doc.y += 10;

  const customerTop = doc.y;
  write('Bill to', { color: MUTED_COLOR, width: halfWidth });
  write(buyer?.buyerName || order.contactName, {
    bold: true,
    width: halfWidth,
  });
  if (buyer?.buyerGstin)
    write(`GSTIN: ${buyer.buyerGstin}`, { width: halfWidth });
  write(`Phone: ${order.contactPhone}`, { width: halfWidth });
  const deliveryAddress = formatAddress(
    order.deliveryAddress,
    STORE_STATE.name,
  );
  const billingAddress = buyer?.buyerAddress || deliveryAddress;
  if (billingAddress) write(billingAddress, { width: halfWidth });
  if (deliveryAddress && deliveryAddress !== billingAddress) {
    doc.y += 4;
    write('Deliver to', { color: MUTED_COLOR, width: halfWidth });
    write(deliveryAddress, { width: halfWidth });
  }
  const customerBottom = doc.y;

  write(`Place of supply: ${STORE_STATE.name} (${STORE_STATE.code})`, {
    ...right,
    y: customerTop,
  });
  write(
    `${deliveryAddress ? 'Delivery' : 'Pickup from outlet'} on ${formatDate(order.requestedDate)}`,
    right,
  );
  write('Tax payable on reverse charge: No', right);

  doc.y = Math.max(customerBottom, doc.y) + 14;

  drawTable(
    columns,
    getGstLines(order).map((line) => {
      const halfRate = `${line.gstRate.div(2).toString()}%`;

      return [
        line.discount.gt(0)
          ? `${line.description}\nDiscount ${line.discountPercent ? `${line.discountPercent}%, ` : ''}₹${formatMoney(line.discount)}`
          : line.description,
        line.hsnCode,
        `${line.quantity} Nos`,
        formatMoney(line.unitPrice),
        formatMoney(line.taxableValue),
        `${formatMoney(line.halfGst)}\n${halfRate}`,
        `${formatMoney(line.halfGst)}\n${halfRate}`,
        formatMoney(line.total),
      ];
    }),
  );

  startPageIfNeeded(140);
  doc.y += 10;

  const totals = [
    ['Taxable value', order.taxableValue],
    ['CGST', order.cgstAmount],
    ['SGST', order.sgstAmount],
    ...(order.roundOff.isZero()
      ? []
      : ([['Round off', order.roundOff]] as const)),
    ['Total', order.totalAmount],
  ] as const;

  for (const [label, amount] of totals) {
    const isTotal = label === 'Total';
    const { y } = doc;
    const style = { y, bold: isTotal, size: isTotal ? 12 : 9.5 };

    write(label, { ...style, x: rightColumn, width: halfWidth / 2 });
    write(amount ? `₹${formatMoney(amount)}` : '', {
      ...style,
      x: rightColumn + halfWidth / 2,
      width: halfWidth / 2,
      align: 'right',
    });
    doc.y += 2;
  }

  doc.y += 8;
  if (!isStaffOrder(order))
    write('Paid online through Razorpay.', { color: MUTED_COLOR });
  write('This is a computer generated invoice.', { color: MUTED_COLOR });

  return finish();
};
