import { useState } from 'react';
import { HiOutlineCheckCircle } from 'react-icons/hi2';
import { useParams } from 'react-router-dom';

import LocationPicker from '../features/location/LocationPicker';
import { useLocationStatus } from '../features/location/useLocationStatus';
import PolicyLink from '../features/policies/PolicyLink';
import { cardClass, secondaryButton } from '../styles/classes';
import PageLayout from '../styles/PageLayout';
import ErrorMessage from '../ui/ErrorMessage';
import Skeleton from '../ui/Skeleton';
import { STORE_PHONE } from '../utils/store';

export default function ConfirmLocation() {
  const { code = '' } = useParams();
  const { isPending, error, refetch } = useLocationStatus(code);
  const [isConfirmed, setIsConfirmed] = useState(false);

  return (
    <PageLayout title="Confirm your delivery location">
      <meta name="robots" content="noindex" />
      <div className="mx-auto max-w-xl">
        {isConfirmed ? (
          <section
            aria-live="polite"
            className={`${cardClass} p-5 text-center sm:p-8`}
          >
            <HiOutlineCheckCircle
              className="mx-auto h-14 w-14 text-primary"
              aria-hidden="true"
            />
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight">
              Your location is confirmed
            </h1>
            <p className="mt-2 text-muted">
              Thank you. We will deliver your order there. You can close this
              page.
            </p>
          </section>
        ) : isPending ? (
          <Skeleton className="h-96 rounded-3xl" />
        ) : error?.status === 404 ? (
          <section className={`${cardClass} p-5 text-center sm:p-8`}>
            <h1 className="text-2xl font-extrabold tracking-tight">
              This link no longer works
            </h1>
            <p className="mt-2 text-muted">
              It was already used or has expired. To give us a new location,
              please call us.
            </p>
            <a
              href={`tel:+91${STORE_PHONE}`}
              className={`${secondaryButton} mt-5`}
            >
              Call {STORE_PHONE}
            </a>
          </section>
        ) : error ? (
          <ErrorMessage message={error.message} onRetry={refetch} />
        ) : (
          <section className={`${cardClass} p-5 sm:p-8`}>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Where should we deliver?
            </h1>
            <p className="mt-2 mb-5 text-muted">
              Mark the exact place, so the rider can find you easily.
            </p>
            <LocationPicker
              code={code}
              onConfirmed={() => setIsConfirmed(true)}
            />
            <p className="mt-4 text-sm text-muted">
              We use this only to deliver your orders. See our{' '}
              <PolicyLink to="/privacy" />.
            </p>
          </section>
        )}
      </div>
    </PageLayout>
  );
}
