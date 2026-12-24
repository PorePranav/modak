import { HiOutlineArrowDownTray } from 'react-icons/hi2';
import { Link } from 'react-router-dom';

import { useDownload } from '../../../hooks/useDownload';
import { fetchInvoice } from '../../../services/apiAdmin';
import { cardClass, secondaryButton } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import { formatDateTime } from '../../../utils/dates';
import { invoiceFileName } from '../../orders/orderUi';

type InvoiceCardProps = {
  order: AdminOrder;
};

export default function InvoiceCard({ order }: InvoiceCardProps) {
  const { id, invoice, paymentStatus, taxableValue } = order;
  const { download, isDownloading } = useDownload();

  if (!paymentStatus) return null;

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">GST invoice</h2>
      {invoice ? (
        <p className="mt-1">
          <span className="font-bold">{invoice.number}</span>
          <span className="block text-sm text-muted">
            Issued on {formatDateTime(invoice.issuedAt)}
          </span>
        </p>
      ) : taxableValue ? (
        <p className="mt-1 text-muted">
          No invoice yet.{' '}
          <Link
            viewTransition
            to="/admin/store#invoice-details"
            className="font-bold text-primary underline-offset-4 hover:underline"
          >
            Go to invoice details
          </Link>{' '}
          to issue it.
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
