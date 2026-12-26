import ContactDetails from '../features/policies/ContactDetails';
import PolicyLink from '../features/policies/PolicyLink';
import PolicyPage from '../features/policies/PolicyPage';
import PolicySection from '../features/policies/PolicySection';
import { STORE_NAME } from '../utils/store';

export default function Terms() {
  return (
    <PolicyPage title="Terms and conditions">
      <PolicySection title="About these terms">
        <p>
          These terms apply when you use this website or order from it. The
          website is run by {STORE_NAME} (“we” or “us”). By creating an account
          or placing an order, you agree to these terms.
        </p>
      </PolicySection>

      <PolicySection title="Your account">
        <ul>
          <li>You must be 18 or older to create an account and order.</li>
          <li>Give correct details, and keep them up to date.</li>
          <li>
            We log you in with a code sent to your email. Never share that code.
            Tell us if you think someone else has used your account.
          </li>
        </ul>
      </PolicySection>

      <PolicySection title="Products and prices">
        <ul>
          <li>Prices are in Indian rupees and include GST.</li>
          <li>
            Any delivery fee is shown separately at checkout, before you pay.
          </li>
          <li>
            Prices and products can change. The price you see when you pay is the
            price of that order.
          </li>
          <li>
            Our food is freshly made, so its look can differ a little from the
            photos.
          </li>
        </ul>
      </PolicySection>

      <PolicySection title="Allergies">
        <p>
          Our products may contain milk, nuts, wheat, sesame and other
          allergens. If you have an allergy, please ask us before you order.
        </p>
      </PolicySection>

      <PolicySection title="Orders and payment">
        <ul>
          <li>
            Orders on this website are paid in full online, through Razorpay.
          </li>
          <li>
            Your order is placed when we receive the payment and the website
            shows it as confirmed.
          </li>
          <li>
            We may stop taking orders for a time or for certain dates. This does
            not affect orders that are already confirmed.
          </li>
          <li>
            If we cannot fulfil a confirmed order, we will tell you and refund
            it in full.
          </li>
        </ul>
      </PolicySection>

      <PolicySection title="Changes, cancellations and refunds">
        <p>
          You cannot change or cancel an order once it is placed. If something
          is damaged, wrong, missing or late, our{' '}
          <PolicyLink to="/refunds" /> page explains what you can ask for.
        </p>
      </PolicySection>

      <PolicySection title="Delivery and pickup">
        <p>
          The delivery area, fees and dates are on our{' '}
          <PolicyLink to="/delivery" /> page.
        </p>
      </PolicySection>

      <PolicySection title="Using the website">
        <p>
          Please do not misuse the website, try to break into it, or place false
          orders. We may close an account that does. The name, logo, photos and
          text on this website belong to us or are used with permission, and may
          not be copied for business use without our consent.
        </p>
      </PolicySection>

      <PolicySection title="Our responsibility">
        <p>
          We are responsible for the food we sell and for delivering what you
          ordered. We are not responsible for delays or losses caused by events
          outside our control. Nothing in these terms takes away the rights you
          have under Indian consumer law.
        </p>
      </PolicySection>

      <PolicySection title="Privacy">
        <p>
          Our <PolicyLink to="/privacy" /> explains how we use your personal
          details.
        </p>
      </PolicySection>

      <PolicySection title="Law and changes to these terms">
        <p>
          Indian law applies to these terms, and the courts in Pune have
          jurisdiction. You can still use any consumer forum the law allows.
        </p>
        <p>
          We may update these terms. The terms on this page on the day you order
          apply to that order.
        </p>
      </PolicySection>

      <ContactDetails />
    </PolicyPage>
  );
}
