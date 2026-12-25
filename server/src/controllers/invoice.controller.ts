import { Request, Response, NextFunction } from 'express';

import { INVOICE_BATCH_SIZE } from '../config/store.config';
import AppError from '../utils/AppError';
import catchAsync from '../utils/catchAsync';
import {
  awaitingInvoiceWhere,
  getInvoiceBuyer,
  getInvoiceDetails,
  issueInvoice,
} from '../utils/invoiceUtils';
import { ACTIVE_STATUSES } from '../utils/orderUtils';
import { createInvoicePdf } from '../utils/invoicePdf';
import { isUniqueConstraintError } from '../utils/prismaErrors';
import { getStoreSettings } from '../utils/storeUtils';
import type { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';

const invoiceOrderInclude = {
  orderItems: true,
  deliveryAddress: true,
  invoice: true,
  customer: true,
} satisfies Prisma.OrderInclude;

const sendPdf = (res: Response, fileName: string, pdf: Buffer) => {
  res.attachment(fileName).set('Cache-Control', 'private, no-store').send(pdf);
};

const getFileName = (invoiceNumber: string) =>
  `invoice-${invoiceNumber.replace(/\//g, '-')}.pdf`;

export const getMyInvoice = catchAsync(
  async (
    req: Request<{ orderId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const order = await prisma.order.findFirst({
      where: { id: req.params.orderId, userId: req.user!.id },
      include: invoiceOrderInclude,
    });

    if (!order?.invoice)
      return next(new AppError('There is no invoice for this order yet', 404));

    const { invoice } = order;

    sendPdf(
      res,
      getFileName(invoice.number),
      await createInvoicePdf({
        order,
        buyer: invoice,
        seller: invoice,
        issued: invoice,
      }),
    );
  },
);

export const getInvoiceAdmin = catchAsync(
  async (
    req: Request<{ orderId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { orderId } = req.params;

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: invoiceOrderInclude,
    });

    if (!order)
      return next(new AppError(`Order with id ${orderId} not found`, 404));

    const { invoice } = order;

    if (invoice)
      return sendPdf(
        res,
        getFileName(invoice.number),
        await createInvoicePdf({
          order,
          buyer: invoice,
          seller: invoice,
          issued: invoice,
        }),
      );

    if (!ACTIVE_STATUSES.includes(order.status) || !order.taxableValue)
      return next(
        new AppError(
          'Only confirmed orders with a GST breakup can have an invoice',
          400,
        ),
      );

    const { legalName, registeredAddress, gstin, fssaiNumber } =
      await getStoreSettings();

    sendPdf(
      res,
      'draft-invoice.pdf',
      await createInvoicePdf({
        order,
        buyer: getInvoiceBuyer(order.customer),
        seller: { legalName, address: registeredAddress, gstin, fssaiNumber },
        issued: null,
      }),
    );
  },
);

export const issueMissingInvoices = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    if (!getInvoiceDetails(await getStoreSettings()))
      return next(
        new AppError('Fill in and save all the invoice details first', 400),
      );

    const orders = await prisma.order.findMany({
      where: awaitingInvoiceWhere,
      select: {
        id: true,
        taxableValue: true,
        customerType: true,
        customerId: true,
      },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      take: INVOICE_BATCH_SIZE,
    });

    let issued = 0;

    for (const order of orders) {
      try {
        await prisma.$transaction((tx) => issueInvoice(tx, order, new Date()));
        issued += 1;
      } catch (err) {
        if (!isUniqueConstraintError(err)) throw err;
      }
    }

    res.status(200).json({
      status: 'success',
      data: {
        issued,
        remaining: await prisma.order.count({ where: awaitingInvoiceWhere }),
      },
    });
  },
);
