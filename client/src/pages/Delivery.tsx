import ContactDetails from '../features/policies/ContactDetails';
import DeliveryFees from '../features/policies/DeliveryFees';
import PolicyLink from '../features/policies/PolicyLink';
import PolicyPage from '../features/policies/PolicyPage';
import PolicySection from '../features/policies/PolicySection';
import { getSameDayCutoff } from '../features/store/storeDates';
import StoreHours from '../features/store/StoreHours';
import { useStore } from '../features/store/useStore';
import { formatDuration, formatTime } from '../utils/dates';
import { STORE_ADDRESS, STORE_MAP_URL, STORE_PHONE } from '../utils/store';

export default function Delivery() {
  const { store } = useStore();

  return (
    <PolicyPage title="Delivery and pickup">
      <PolicySection title="Pickup">
        <p>
          Pickup is free, from our outlet at {STORE_ADDRESS}. <StoreHours />
        </p>
        <p>
          <a
            href={STORE_MAP_URL}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Find the outlet on Google Maps
          </a>
        </p>
        <p>
          Please collect your order on the date you chose, during these hours.
          If you are running late, call us on {STORE_PHONE}.
        </p>
      </PolicySection>

      <PolicySection title="Delivery area and fees">
        <DeliveryFees />
      </PolicySection>

      <PolicySection title="Dates">
        <p>
          You choose the pickup or delivery date at checkout. The calendar shows
          the earliest date for the items in your cart. Some items are made to
          order and need a few days of notice.
        </p>
        {store && (
          <p>
            Orders for the same day close at{' '}
            {formatTime(getSameDayCutoff(store))}. After that, the earliest date
            is the next day we are open.
            {store.sameDayPrepMinutes > 0 &&
              ` Same-day orders need at least ${formatDuration(store.sameDayPrepMinutes)} before they are ready for pickup or sent out.`}
            {store.isClosedOnSundays &&
              ' We are closed on Sundays, so there is no pickup or delivery on a Sunday.'}
          </p>
        )}
        <p>
          We may close some dates, for example on holidays. Those dates cannot
          be chosen at checkout.
        </p>
        <p>
          We deliver on the date you chose, but we cannot promise an exact time.
          You can follow your order under My orders.
        </p>
      </PolicySection>

      <PolicySection title="Receiving your order">
        <ul>
          <li>
            Check that the address, map pin and mobile number are right before
            you pay. They cannot be changed after the order is placed.
          </li>
          <li>
            Please make sure someone is there to receive the order, and keep
            your phone reachable.
          </li>
          <li>
            If nobody can receive it, we will call the mobile number on the
            order to agree what to do next.
          </li>
        </ul>
      </PolicySection>

      <PolicySection title="Late, damaged or missing items">
        <p>
          Our <PolicyLink to="/refunds" /> page explains what we do if something
          goes wrong.
        </p>
      </PolicySection>

      <ContactDetails />
    </PolicyPage>
  );
}
