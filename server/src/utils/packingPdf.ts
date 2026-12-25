import PDFDocument from 'pdfkit';

import { STORE_NAME } from '../config/store.config';
import { formatAddress, getBalanceDue, getOrderNumber } from './orderUtils';
import {
  BOLD_FONT,
  collectPdf,
  formatDate,
  formatMoney,
  MUTED_COLOR,
  REGULAR_FONT,
  TEXT_COLOR,
} from './pdfUtils';
import { CustomerType, FulfilmentType } from '../generated/prisma/enums';
import type { Prisma } from '../generated/prisma/client';

type PackingOrder = Prisma.OrderGetPayload<{
  include: { orderItems: true; deliveryAddress: true };
}>;

type TextStyle = {
  size?: number;
  bold?: boolean;
  color?: string;
};

const mm = (millimetres: number) => (millimetres * 72) / 25.4;

const STICKER = {
  columns: 2,
  rows: 5,
  width: mm(99),
  height: mm(57),
  marginX: mm(6),
  marginY: mm(6),
  padding: mm(5),
} as const;

const SLIP_MARGIN = 28;
const SENDER_SIZE = 7.5;

const setStyle = (
  doc: PDFKit.PDFDocument,
  { size = 10, bold = false, color = TEXT_COLOR }: TextStyle,
) =>
  doc
    .font(bold ? BOLD_FONT : REGULAR_FONT)
    .fontSize(size)
    .fillColor(color);

const getCollectText = (order: PackingOrder) => {
  const balanceDue = getBalanceDue(order);

  if (balanceDue.lte(0)) return 'Paid';

  return order.customerType === CustomerType.WHOLESALE
    ? `Balance due ₹${formatMoney(balanceDue)}`
    : `Collect ₹${formatMoney(balanceDue)}`;
};

const getDateText = ({ fulfilmentType, requestedDate }: PackingOrder) =>
  `${fulfilmentType === FulfilmentType.PICKUP ? 'Pickup' : 'Delivery'} on ${formatDate(requestedDate)}`;

const drawSticker = (
  doc: PDFKit.PDFDocument,
  order: PackingOrder,
  storeAddress: string | null,
  left: number,
  top: number,
) => {
  const x = left + STICKER.padding;
  const width = STICKER.width - STICKER.padding * 2;
  const bottom = top + STICKER.height - STICKER.padding;
  const sender = `From: ${[STORE_NAME, storeAddress].filter(Boolean).join(', ')}`;
  const senderHeight = Math.min(
    setStyle(doc, { size: SENDER_SIZE }).heightOfString(sender, { width }),
    doc.heightOfString('A\nA', { width }),
  );
  const senderTop = bottom - senderHeight + 4;
  const footerTop = senderTop - 34;

  doc
    .rect(left, top, STICKER.width, STICKER.height)
    .lineWidth(0.5)
    .strokeColor('#cccccc')
    .stroke();

  setStyle(doc, { size: 13, bold: true }).text(
    order.contactName,
    x,
    top + STICKER.padding - 4,
    { width, height: 20, ellipsis: true, lineBreak: true },
  );
  doc.y = top + STICKER.padding + 16;
  setStyle(doc, { size: 11, bold: true }).text(order.contactPhone, x, doc.y, {
    width,
  });

  const address = formatAddress(order.deliveryAddress) ?? 'Pickup from outlet';
  let size = 10;

  while (
    size > 6 &&
    setStyle(doc, { size }).heightOfString(address, { width }) >
      footerTop - doc.y
  )
    size -= 0.5;

  doc.text(address, x, doc.y, {
    width,
    height: footerTop - doc.y,
    ellipsis: true,
  });

  setStyle(doc, { size: 9 }).text(getDateText(order), x, footerTop, { width });
  setStyle(doc, { size: 9, color: MUTED_COLOR }).text(
    getOrderNumber(order.id),
    x,
    footerTop + 14,
    { width },
  );
  setStyle(doc, { size: 11, bold: true }).text(
    getCollectText(order),
    x,
    footerTop + 11,
    { width, align: 'right' },
  );

  doc
    .moveTo(x, senderTop - 3)
    .lineTo(x + width, senderTop - 3)
    .strokeColor('#cccccc')
    .stroke();
  setStyle(doc, { size: SENDER_SIZE }).text(sender, x, senderTop, {
    width,
    height: senderHeight,
    ellipsis: true,
  });
};

export const createStickersPdf = (
  orders: PackingOrder[],
  storeAddress: string | null,
): Promise<Buffer> => {
  const doc = new PDFDocument({
    size: 'A4',
    margin: 0,
    font: REGULAR_FONT,
    info: { Author: STORE_NAME, Title: 'Address stickers' },
  });
  const finished = collectPdf(doc);
  const perPage = STICKER.columns * STICKER.rows;

  orders.forEach((order, index) => {
    const position = index % perPage;

    if (index > 0 && position === 0) doc.addPage();

    drawSticker(
      doc,
      order,
      storeAddress,
      STICKER.marginX + (position % STICKER.columns) * STICKER.width,
      STICKER.marginY + Math.floor(position / STICKER.columns) * STICKER.height,
    );
  });

  doc.end();

  return finished;
};

export const createPackingSlipsPdf = (
  orders: PackingOrder[],
): Promise<Buffer> => {
  const doc = new PDFDocument({
    size: 'A5',
    margin: SLIP_MARGIN,
    font: REGULAR_FONT,
    info: { Author: STORE_NAME, Title: 'Packing slips' },
  });
  const finished = collectPdf(doc);
  const width = doc.page.width - SLIP_MARGIN * 2;

  const write = (text: string, style: TextStyle = {}) =>
    setStyle(doc, style).text(text, SLIP_MARGIN, doc.y, { width });

  const drawLine = () => {
    doc.y += 6;
    doc
      .moveTo(SLIP_MARGIN, doc.y)
      .lineTo(SLIP_MARGIN + width, doc.y)
      .lineWidth(0.75)
      .strokeColor('#cccccc')
      .stroke();
    doc.y += 6;
  };

  orders.forEach((order, index) => {
    if (index > 0) doc.addPage();

    const address = formatAddress(order.deliveryAddress);

    write(STORE_NAME, { size: 14, bold: true });
    doc.y += 4;
    write(`Packing slip, order ${getOrderNumber(order.id)}`, { bold: true });
    write(getDateText(order));
    drawLine();
    write(order.contactName, { size: 12, bold: true });
    write(order.contactPhone);
    if (address) write(address);
    drawLine();

    for (const item of order.orderItems) {
      const text = `${item.productName} (${item.optionLabel})`;
      const textWidth = width - 70;
      const height = setStyle(doc, { size: 11 }).heightOfString(text, {
        width: textWidth,
      });

      if (doc.y + height > doc.page.height - SLIP_MARGIN) doc.addPage();

      const top = doc.y;

      doc
        .rect(SLIP_MARGIN, top + 3, 11, 11)
        .lineWidth(0.75)
        .strokeColor(TEXT_COLOR)
        .stroke();
      setStyle(doc, { size: 11, bold: true }).text(
        `${item.quantity} ×`,
        SLIP_MARGIN + 18,
        top,
        { width: 46 },
      );
      setStyle(doc, { size: 11 }).text(text, SLIP_MARGIN + 66, top, {
        width: textWidth,
      });
      doc.y = top + height + 4;
    }

    drawLine();
    write(
      `Packs: ${order.orderItems.reduce((total, { quantity }) => total + quantity, 0)}`,
      { bold: true },
    );
    write(`Order total: ₹${formatMoney(order.totalAmount)}`);
    write(getCollectText(order), { size: 12, bold: true });
    if (order.notes) {
      doc.y += 4;
      write(`Notes: ${order.notes}`);
    }
  });

  doc.end();

  return finished;
};
