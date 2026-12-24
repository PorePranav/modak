import { HiOutlineArrowDownTray } from 'react-icons/hi2';

import { useDownload } from '../../hooks/useDownload';
import { fetchInvoice } from '../../services/apiOrders';
import { cardClass, secondaryButton } from '../../styles/classes';
import type { Invoice } from '../../types/types';
import { invoiceFileName } from './orderUi';

type InvoiceDownloadProps = {
  orderId: string;
  invoice: Invoice;
};

export default function InvoiceDownload({
  orderId,
  invoice,
}: InvoiceDownloadProps) {
  const { download, isDownloading } = useDownload();

  return (
    <section
      className={`${cardClass} flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6`}
    >
      <div>
        <h2 className="text-lg font-extrabold">GST invoice</h2>
        <p className="text-muted">{invoice.number}</p>
      </div>
      <button
        type="button"
        disabled={isDownloading}
        onClick={() =>
          download({
            fetchFile: () => fetchInvoice(orderId),
            fileName: invoiceFileName(invoice.number),
          })
        }
        className={secondaryButton}
      >
        <HiOutlineArrowDownTray className="h-5 w-5" aria-hidden="true" />
        {isDownloading ? 'Downloading...' : 'Download invoice'}
      </button>
    </section>
  );
}
