import ContactDetails from '../features/policies/ContactDetails';
import PolicyPage from '../features/policies/PolicyPage';
import PolicySection from '../features/policies/PolicySection';
import { STORE_EMAIL, STORE_PHONE } from '../utils/store';

export default function Refunds() {
  return (
    <PolicyPage title="Cancellation and refunds">
      <PolicySection title="After you place an order">
        <p>
          We make fresh food for each order. Once an order is placed, you cannot
          change it, cancel it or return it because you changed your mind, and
          we do not refund it. Please check the items, date and address before
          you pay.
        </p>
        <p>
          The same applies if you do not collect a pickup order on the date you
          chose, or if nobody is available to receive a delivery.
        </p>
      </PolicySection>

      <PolicySection title="Damaged, spoiled, wrong or missing items">
        <p>
          If an item arrives damaged or spoiled, is not what you ordered, or is
          missing, you can choose a replacement or a refund of its price.
        </p>
        <ul>
          <li>
            Call {STORE_PHONE} or email {STORE_EMAIL} within 24 hours of
            receiving the order.
          </li>
          <li>
            Give us the order number and a photo that shows the problem. Please
            keep the item until we reply.
          </li>
          <li>
            If the problem affects the whole order, we also refund the delivery
            fee.
          </li>
        </ul>
      </PolicySection>

      <PolicySection title="Late orders">
        <p>
          If your order is not delivered or ready on the date you chose, you can
          accept it on another date or refuse it for a full refund. This does
          not apply when the delay is caused by something outside our control,
          such as a flood or a road closure.
        </p>
      </PolicySection>

      <PolicySection title="If we cancel your order">
        <p>
          If we cannot make or deliver your order, we will tell you and refund
          the full amount, including the delivery fee.
        </p>
      </PolicySection>

      <PolicySection title="If a payment goes wrong">
        <p>
          If money left your account but the order does not show under My orders
          as confirmed, please do not pay again. Contact us with the payment
          details. If we received the money without a confirmed order, or you
          paid twice, we refund it in full.
        </p>
      </PolicySection>

      <PolicySection title="How refunds are paid">
        <p>
          Refunds go back to the card, UPI account or bank account you paid
          with, through Razorpay. After we start a refund, it usually takes 5 to
          10 working days to reach you, depending on your bank.
        </p>
      </PolicySection>

      <ContactDetails />
    </PolicyPage>
  );
}
