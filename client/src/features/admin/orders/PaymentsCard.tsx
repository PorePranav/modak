import {
  cardClass,
  primaryButton,
  secondaryButton,
} from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import BalanceLabel from '../../../ui/BalanceLabel';
import Modal from '../../../ui/Modal';
import { useUser } from '../../authentication/useUser';
import AddPaymentForm from './AddPaymentForm';
import AddRefundForm from './AddRefundForm';
import { isStaffOrder } from './adminOrderUi';
import PaymentRow from './PaymentRow';
import RefundDue from './RefundDue';
import SendRefundForm from './SendRefundForm';

type PaymentsCardProps = {
  order: AdminOrder;
};

export default function PaymentsCard({ order }: PaymentsCardProps) {
  const { user } = useUser();
  const { id, payments } = order;
  const isAdmin = user?.role === 'ADMIN';
  const isStaff = isStaffOrder(order);
  const isCompleted =
    order.status === 'DELIVERED' || order.status === 'PICKED_UP';
  const balanceDue = Number(order.balanceDue);

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-extrabold">Payment</h2>
        <BalanceLabel balance={balanceDue} />
      </div>
      {payments.length === 0 ? (
        <p className="mt-3 text-muted">No payment received yet.</p>
      ) : (
        <ul className="mt-3 space-y-4">
          {payments.map((payment) => (
            <PaymentRow
              key={payment.id}
              orderId={id}
              payment={payment}
              canRemove={
                isStaff &&
                !order.isReadOnly &&
                (isAdmin || Number(payment.amount) > 0)
              }
            />
          ))}
        </ul>
      )}
      {order.isRefundedInFull && (
        <p
          role="alert"
          className="mt-4 rounded-2xl border border-danger bg-danger/10 p-4 font-bold"
        >
          This customer already has the full amount back. Stop the delivery, or
          check with an admin.
        </p>
      )}
      <RefundDue order={order} canSend={isAdmin || !isCompleted} />
      {!isStaff && isAdmin && (
        <a
          href="https://dashboard.razorpay.com/"
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-block font-bold text-primary underline-offset-4 hover:underline"
        >
          Open the Razorpay dashboard
        </a>
      )}
      {Number(order.refundableAmount) > 0 && (
        <Modal>
          {Number(order.refundDue) === 0 && (
            <Modal.Open opens="sendRefund">
              <button type="button" className={`${primaryButton} mt-4 w-full`}>
                Send refund
              </button>
            </Modal.Open>
          )}
          <Modal.Open opens="refund">
            <button type="button" className={`${secondaryButton} mt-3 w-full`}>
              Record a refund sent from Razorpay
            </button>
          </Modal.Open>
          <Modal.Window
            name="sendRefund"
            label="Send refund"
            closeOnOutsideClick={false}
          >
            <SendRefundForm order={order} />
          </Modal.Window>
          <Modal.Window
            name="refund"
            label="Record refund"
            closeOnOutsideClick={false}
          >
            <AddRefundForm order={order} />
          </Modal.Window>
        </Modal>
      )}
      {balanceDue < 0 && !isAdmin && (
        <p className="mt-4 text-muted">
          An admin has to return this money and record it here.
        </p>
      )}
      {(balanceDue > 0 || (balanceDue < 0 && isAdmin)) && (
        <Modal>
          <Modal.Open opens="payment">
            <button type="button" className={`${primaryButton} mt-4 w-full`}>
              {balanceDue > 0 ? 'Record payment' : 'Record money returned'}
            </button>
          </Modal.Open>
          <Modal.Window
            name="payment"
            label="Record payment"
            closeOnOutsideClick={false}
          >
            <AddPaymentForm order={order} />
          </Modal.Window>
        </Modal>
      )}
    </section>
  );
}
