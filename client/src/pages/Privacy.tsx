import ContactDetails from '../features/policies/ContactDetails';
import PolicyPage from '../features/policies/PolicyPage';
import PolicySection from '../features/policies/PolicySection';
import { STORE_NAME } from '../utils/store';

export default function Privacy() {
  return (
    <PolicyPage title="Privacy policy">
      <PolicySection title="About this policy">
        <p>
          This policy explains what personal details {STORE_NAME} collects, why,
          and what you can ask us to do with them.
        </p>
      </PolicySection>

      <PolicySection title="What we collect and why">
        <ul>
          <li>
            <strong>Account:</strong> your name, and your email, to log you in
            with a code we send to it. We do not use or store passwords.
          </li>
          <li>
            <strong>Delivery addresses:</strong> the name, mobile number,
            address and map location you save, to work out the delivery fee and
            deliver your order.
          </li>
          <li>
            <strong>Location you confirm by link:</strong> if our staff send you
            a link to mark your delivery location, the place you mark on the
            map. We use it to deliver that order and later orders to the same
            address.
          </li>
          <li>
            <strong>Pickup contact:</strong> the name and mobile number of the
            person collecting the order.
          </li>
          <li>
            <strong>Orders:</strong> what you ordered, the date, the amount and
            the invoice, to prepare your order and keep our accounts. If you
            order by phone, WhatsApp or at the outlet, our staff save the same
            details.
          </li>
          <li>
            <strong>Payments:</strong> the payment reference, amount and status
            from Razorpay. We never see or store your card, UPI or bank login
            details.
          </li>
          <li>
            <strong>Technical details:</strong> your IP address, to keep the
            website secure and stop repeated login attempts.
          </li>
        </ul>
        <p>
          We do not sell your details, and we do not use them for advertising.
        </p>
      </PolicySection>

      <PolicySection title="Cookies">
        <p>
          We use one cookie, to keep you logged in. It is removed when you log
          out. We do not use advertising or tracking cookies. Razorpay may use
          its own cookies in its payment window.
        </p>
      </PolicySection>

      <PolicySection title="Who we share details with">
        <ul>
          <li>
            <strong>Razorpay</strong> gets your name, email, mobile number and
            order amount to take the payment.
          </li>
          <li>
            <strong>Our email service, Resend,</strong> gets your email address
            to send you login codes.
          </li>
          <li>
            <strong>Map services</strong> based on OpenStreetMap show the
            address map and measure the road distance. They receive your IP
            address when the map loads, and the map location of your address,
            but not your name or number.
          </li>
          <li>
            <strong>Our delivery partners, such as Borzo,</strong> get the name,
            mobile number, address and map location for a delivery when we send
            it through them.
          </li>
          <li>
            <strong>Hosting and database companies</strong> store the website
            and its data for us.
          </li>
          <li>
            <strong>Government authorities</strong>, when the law requires it.
          </li>
        </ul>
        <p>Some of these companies may keep data outside India.</p>
      </PolicySection>

      <PolicySection title="How long we keep details">
        <p>
          We keep your account and saved addresses until you delete them or ask
          us to. We keep orders, payments and invoices for as long as tax law
          requires, even if your account is deleted.
        </p>
      </PolicySection>

      <PolicySection title="Your choices and rights">
        <p>
          You can change or delete your saved addresses on the website. Contact
          us to:
        </p>
        <ul>
          <li>get a copy of the details we hold about you</li>
          <li>correct or update them</li>
          <li>delete your account and details</li>
          <li>withdraw your consent to our using them</li>
          <li>
            name someone to use these rights for you if you die or cannot act
          </li>
        </ul>
        <p>
          We may first check that the request comes from you. If you are not
          satisfied with our answer, you can complain to the Data Protection
          Board of India.
        </p>
      </PolicySection>

      <PolicySection title="Children">
        <p>
          Accounts are only for people aged 18 or older. We do not knowingly
          collect details from children.
        </p>
      </PolicySection>

      <PolicySection title="Changes to this policy">
        <p>
          If we change this policy, we will update this page and the date at the
          top.
        </p>
      </PolicySection>

      <ContactDetails />
    </PolicyPage>
  );
}
