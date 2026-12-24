import { cardClass } from '../../../styles/classes';
import type { AdminPayment } from '../../../types/adminTypes';
import { formatAmount } from '../../../utils/currency';
import { formatDateTime } from '../../../utils/dates';

type PaymentsCardProps = {
  payments: AdminPayment[];
};

export default function PaymentsCard({ payments }: PaymentsCardProps) {
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">Payment</h2>
      {payments.length === 0 ? (
        <p className="mt-3 text-muted">No payment received yet.</p>
      ) : (
        <ul className="mt-3 space-y-4">
          {payments.map((payment) => (
            <li key={payment.id}>
              <p className="flex justify-between gap-4 font-bold">
                {payment.status === 'SUCCESS' ? 'Paid' : 'Failed attempt'}
                <span className="tabular-nums">
                  {formatAmount(payment.amount)}
                </span>
              </p>
              <p className="text-sm text-muted">
                {formatDateTime(payment.paymentTime)}
              </p>
              <p className="text-sm break-all text-muted">
                Razorpay ID: {payment.razorpayPaymentId}
              </p>
            </li>
          ))}
        </ul>
      )}
      <a
        href="https://dashboard.razorpay.com/"
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-block font-bold text-primary underline-offset-4 hover:underline"
      >
        Open the Razorpay dashboard
      </a>
    </section>
  );
}
