import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';

import {
  cardClass,
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
} from '../../../styles/classes';
import type { AdminStore, CustomerType } from '../../../types/adminTypes';
import { getFinancialYear } from '../../../utils/dates';
import { customerTypeLabels } from '../customers/customerUi';
import { useIssueInvoices } from './useIssueInvoices';
import { useUpdateStore } from './useUpdateStore';

type InvoiceDetailsCardProps = {
  store: AdminStore;
};

const SECTION_ID = 'invoice-details';

const fields = [
  {
    id: 'legalName',
    label: 'Registered legal name',
    placeholder: 'As on the GST certificate',
    maxLength: 100,
  },
  {
    id: 'gstin',
    label: 'GSTIN',
    placeholder: '15 characters, starting with 27',
    maxLength: 15,
  },
  {
    id: 'fssaiNumber',
    label: 'FSSAI licence number',
    placeholder: '14 digits',
    maxLength: 14,
    inputMode: 'numeric',
  },
] as const;

const invoiceSeries = [
  { type: 'RETAIL', prefixField: 'invoicePrefix' },
  { type: 'WHOLESALE', prefixField: 'wholesalePrefix' },
] as const;

export default function InvoiceDetailsCard({ store }: InvoiceDetailsCardProps) {
  const { canIssueInvoices, ordersAwaitingInvoice } = store;
  const { updateStore, isUpdating } = useUpdateStore();
  const { issueInvoices, isIssuing } = useIssueInvoices();
  const { hash } = useLocation();
  const formRef = useRef<HTMLFormElement>(null);

  const [formData, setFormData] = useState({
    legalName: store.legalName ?? '',
    registeredAddress: store.registeredAddress ?? '',
    gstin: store.gstin ?? '',
    fssaiNumber: store.fssaiNumber ?? '',
    invoicePrefix: store.invoicePrefix || 'R',
    wholesalePrefix: store.wholesalePrefix,
  });

  const [nextNumbers, setNextNumbers] = useState<
    Partial<Record<CustomerType, string>>
  >({});

  useEffect(() => {
    if (hash === `#${SECTION_ID}`) formRef.current?.scrollIntoView();
  }, [hash]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateStore(
      {
        ...formData,
        nextInvoiceNumbers: Object.fromEntries(
          Object.entries(nextNumbers).map(([type, number]) => [
            type,
            Number(number),
          ]),
        ),
      },
      { onSuccess: () => setNextNumbers({}) },
    );
  }

  return (
    <form
      ref={formRef}
      id={SECTION_ID}
      onSubmit={handleSubmit}
      className={`${cardClass} scroll-mt-20 p-5 sm:p-6`}
    >
      <h2 className="text-lg font-extrabold">Invoice details</h2>
      <p className="mt-1 text-muted">
        These are printed on every GST invoice. Changes apply to new invoices
        only. The FSSAI number is also shown at the bottom of the website.
      </p>

      {!canIssueInvoices && (
        <p
          role="status"
          className="mt-4 rounded-2xl border border-warning bg-warning/15 px-4 py-3 text-sm font-semibold"
        >
          Invoices are not being issued yet. Fill in all the details to start.
        </p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {fields.map(({ id, label, ...inputProps }) => (
          <div key={id} className="space-y-1.5">
            <label htmlFor={id} className={labelClass}>
              {label}
            </label>
            <input
              type="text"
              id={id}
              value={formData[id]}
              onChange={(e) =>
                setFormData({ ...formData, [id]: e.target.value })
              }
              className={inputClass}
              {...inputProps}
            />
          </div>
        ))}
        <div className="space-y-1.5 sm:col-span-2">
          <label htmlFor="registeredAddress" className={labelClass}>
            Registered address
          </label>
          <textarea
            id="registeredAddress"
            rows={2}
            maxLength={250}
            placeholder="As on the GST certificate, with PIN code"
            value={formData.registeredAddress}
            onChange={(e) =>
              setFormData({ ...formData, registeredAddress: e.target.value })
            }
            className={inputClass}
          />
        </div>
      </div>
      <h3 className="mt-6 font-extrabold">Invoice numbers</h3>
      <p className="mt-1 text-sm text-muted">
        Retail and wholesale invoices are numbered separately. The numbers start
        again from 0001 every 1 April. To continue from older bills, set the
        next number to one more than the last bill.
      </p>
      <div className="mt-3 space-y-4">
        {invoiceSeries.map(({ type, prefixField }) => {
          const label = customerTypeLabels[type];
          const nextNumber =
            nextNumbers[type] ?? String(store.nextInvoiceNumbers[type]);

          return (
            <div key={type} className="grid grid-cols-2 gap-x-4 gap-y-1">
              <div className="space-y-1.5">
                <label htmlFor={prefixField} className={labelClass}>
                  {label} prefix
                </label>
                <input
                  type="text"
                  id={prefixField}
                  required
                  pattern="[A-Za-z0-9]{1,4}"
                  maxLength={4}
                  title="1 to 4 letters or numbers"
                  value={formData[prefixField]}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      [prefixField]: e.target.value.toUpperCase(),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor={`${prefixField}-next`} className={labelClass}>
                  Next number
                </label>
                <input
                  type="number"
                  id={`${prefixField}-next`}
                  required
                  min={1}
                  max={999999}
                  step={1}
                  value={nextNumber}
                  onChange={(e) =>
                    setNextNumbers({ ...nextNumbers, [type]: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <p className="col-span-2 text-sm text-muted">
                Next {label.toLowerCase()} invoice: {formData[prefixField]}/
                {getFinancialYear()}/{nextNumber.padStart(4, '0')}
              </p>
            </div>
          );
        })}
      </div>
      <button
        type="submit"
        disabled={isUpdating}
        className={`${primaryButton} mt-4`}
      >
        Save
      </button>

      {canIssueInvoices && ordersAwaitingInvoice > 0 && (
        <div className="mt-6 border-t border-border pt-5">
          <p className="font-bold">
            {ordersAwaitingInvoice === 1
              ? '1 order has no invoice'
              : `${ordersAwaitingInvoice} orders have no invoice`}
          </p>
          <p className="mt-1 text-muted">
            They were placed before invoices were being issued. They get the
            next invoice numbers, oldest order first, dated today. This cannot
            be undone.
          </p>
          <button
            type="button"
            disabled={isIssuing || isUpdating}
            onClick={() => issueInvoices()}
            className={`${secondaryButton} mt-3`}
          >
            {isIssuing ? 'Issuing...' : 'Issue invoices'}
          </button>
        </div>
      )}
    </form>
  );
}
