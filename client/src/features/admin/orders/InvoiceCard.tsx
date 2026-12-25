import { HiOutlineArrowDownTray } from 'react-icons/hi2';
import { Link } from 'react-router-dom';

import { useDownload } from '../../../hooks/useDownload';
import { fetchInvoice } from '../../../services/apiAdmin';
import { cardClass, secondaryButton } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import { formatDateTime } from '../../../utils/dates';
import { useUser } from '../../authentication/useUser';
import { invoiceFileName } from '../../orders/orderUi';
import { isStaffOrder } from './adminOrderUi';

type InvoiceCardProps = {
  order: AdminOrder;
};

export default function InvoiceCard({ order }: InvoiceCardProps) {
  const { id, invoice, status, paymentStatus, taxableValue } = order;
  const { user } = useUser();
  const { download, isDownloading } = useDownload();

  const isStaff = isStaffOrder(order);

  if (!invoice && (isStaff ? status === 'CANCELLED' : !paymentStatus))
    return null;

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">GST invoice</h2>
      {invoice ? (
        <p className="mt-1">
          <span className="font-bold">{invoice.number}</span>
          <span className="block text-sm text-muted">
            Issued on {formatDateTime(invoice.issuedAt)}
          </span>
          {invoice.cancelledAt && (
            <span className="block font-bold text-danger">
              Cancelled on {formatDateTime(invoice.cancelledAt)}
            </span>
          )}
        </p>
      ) : taxableValue ? (
        <p className="mt-1 text-muted">
          No invoice yet.{' '}
          {user?.role === 'ADMIN' ? (
            <>
              <Link
                viewTransition
                to="/admin/store#invoice-details"
                className="font-bold text-primary underline-offset-4 hover:underline"
              >
                Go to invoice details
              </Link>{' '}
              to issue it.
            </>
          ) : (
            'An admin has to fill in the invoice details first.'
          )}
        </p>
      ) : (
        <p className="mt-1 text-muted">
          This order was placed before GST was saved on orders, so it has no
          invoice.
        </p>
      )}
      {(invoice || taxableValue) && (
        <button
          type="button"
          disabled={isDownloading}
          onClick={() =>
            download({
              fetchFile: () => fetchInvoice(id),
              fileName: invoice
                ? invoiceFileName(invoice.number)
                : 'draft-invoice.pdf',
            })
          }
          className={`${secondaryButton} mt-4`}
        >
          <HiOutlineArrowDownTray className="h-5 w-5" aria-hidden="true" />
          {isDownloading
            ? 'Downloading...'
            : invoice
              ? 'Download invoice'
              : 'Download draft'}
        </button>
      )}
    </section>
  );
}
