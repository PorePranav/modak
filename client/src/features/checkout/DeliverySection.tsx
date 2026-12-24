import type { Address } from '../../types/types';
import Skeleton, { SkeletonGroup } from '../../ui/Skeleton';
import CreateAddress from '../addresses/CreateAddress';
import { formatAddress } from '../addresses/addressUi';
import CheckoutSection from './CheckoutSection';
import ChoiceCard from '../../ui/ChoiceCard';

type DeliverySectionProps = {
  addresses: Address[];
  isPending: boolean;
  error: Error | null;
  addressId?: string;
  onChange: (addressId: string) => void;
};

export default function DeliverySection({
  addresses,
  isPending,
  error,
  addressId,
  onChange,
}: DeliverySectionProps) {
  return (
    <CheckoutSection title="Where should we deliver?">
      {isPending ? (
        <SkeletonGroup className="space-y-3">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-12 w-44 rounded-2xl" />
        </SkeletonGroup>
      ) : error ? (
        <p role="alert">Your addresses could not load. {error.message}</p>
      ) : (
        <div className="space-y-3">
          {addresses.length === 0 && (
            <p className="text-muted">You have not saved an address yet.</p>
          )}
          {addresses.map((address) => (
            <ChoiceCard
              key={address.id}
              name="addressId"
              title={address.fullName}
              checked={address.id === addressId}
              onSelect={() => onChange(address.id)}
            >
              {formatAddress(address)}
              <br />
              {address.phoneNumber}
            </ChoiceCard>
          ))}
          <CreateAddress onSaved={({ id }) => onChange(id)} />
        </div>
      )}
    </CheckoutSection>
  );
}
