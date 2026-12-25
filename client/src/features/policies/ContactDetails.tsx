import {
  GRIEVANCE_OFFICER_NAME,
  STORE_ADDRESS,
  STORE_EMAIL,
  STORE_NAME,
  STORE_PHONE,
} from '../../utils/store';
import { useStore } from '../store/useStore';
import PolicySection from './PolicySection';

const linkClass =
  'font-semibold text-primary underline-offset-4 hover:underline';

export default function ContactDetails() {
  const { store } = useStore();

  return (
    <PolicySection title="Contact and complaints">
      <p>
        {GRIEVANCE_OFFICER_NAME
          ? `Our grievance officer is ${GRIEVANCE_OFFICER_NAME}.`
          : 'Write to or call our grievance officer.'}{' '}
        We acknowledge every complaint within 48 hours and resolve it within one
        month of receiving it.
      </p>
      <address className="space-y-1 not-italic">
        <p className="font-bold">{STORE_NAME}</p>
        {store?.legalName && <p>Legal name: {store.legalName}</p>}
        <p>{STORE_ADDRESS}</p>
        {store?.registeredAddress && (
          <p>Registered address: {store.registeredAddress}</p>
        )}
        <p>
          Phone:{' '}
          <a href={`tel:+91${STORE_PHONE}`} className={linkClass}>
            {STORE_PHONE}
          </a>
        </p>
        <p>
          Email:{' '}
          <a href={`mailto:${STORE_EMAIL}`} className={linkClass}>
            {STORE_EMAIL}
          </a>
        </p>
        {store?.fssaiNumber && <p>FSSAI Lic. No. {store.fssaiNumber}</p>}
      </address>
    </PolicySection>
  );
}
