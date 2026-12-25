import { useCallback, useState } from 'react';
import { HiChevronDown, HiOutlineArrowDownTray } from 'react-icons/hi2';

import { useDownload } from '../../../hooks/useDownload';
import useOutsideClick from '../../../hooks/useOutsideClick';
import { fetchSalesReportFile } from '../../../services/apiAdmin';
import { primaryButton } from '../../../styles/classes';
import type { ReportFormat, ReportParams } from '../../../types/adminTypes';

type ExportMenuProps = {
  params: ReportParams;
  disabled: boolean;
};

const formats: { format: ReportFormat; label: string }[] = [
  { format: 'pdf', label: 'PDF' },
  { format: 'csv', label: 'CSV' },
];

export default function ExportMenu({ params, disabled }: ExportMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { download, isDownloading } = useDownload();
  const close = useCallback(() => setIsOpen(false), []);
  const ref = useOutsideClick<HTMLDivElement>(close);

  const { from, to, customerType } = params;
  const prefix = customerType ? `${customerType.toLowerCase()}-` : '';

  function handleExport(format: ReportFormat) {
    close();
    download({
      fetchFile: () => fetchSalesReportFile(params, format),
      fileName: `${prefix}sales-${from}-to-${to}.${format}`,
    });
  }

  return (
    <div
      ref={ref}
      onKeyDown={(e) => e.key === 'Escape' && close()}
      className="relative"
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="export-formats"
        disabled={disabled || isDownloading}
        onClick={() => setIsOpen((open) => !open)}
        className={primaryButton}
      >
        <HiOutlineArrowDownTray className="h-5 w-5" aria-hidden="true" />
        {isDownloading ? 'Exporting...' : 'Export'}
        <HiChevronDown
          className={`h-5 w-5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      {isOpen && (
        <ul
          id="export-formats"
          className="absolute inset-x-0 z-20 mt-2 overflow-hidden rounded-2xl border border-border bg-elevated py-2 shadow-lg"
        >
          {formats.map(({ format, label }) => (
            <li key={format}>
              <button
                type="button"
                onClick={() => handleExport(format)}
                className="w-full px-4 py-2.5 text-left font-bold transition-colors hover:bg-background focus-visible:bg-background"
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
