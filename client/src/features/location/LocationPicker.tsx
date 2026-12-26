import { lazy, Suspense, useState } from 'react';
import toast from 'react-hot-toast';
import { HiOutlineMapPin } from 'react-icons/hi2';

import { useCurrentLocation } from '../../hooks/useCurrentLocation';
import { primaryButton, secondaryButton } from '../../styles/classes';
import type { Coordinates } from '../../types/types';
import Skeleton from '../../ui/Skeleton';
import { straightLineDistance } from '../../utils/distance';
import { STORE_LOCATION } from '../../utils/store';
import { useStore } from '../store/useStore';
import { useConfirmLocation } from './useConfirmLocation';

const AddressMap = lazy(() => import('../addresses/AddressMap'));

type LocationPickerProps = {
  code: string;
  onConfirmed: () => void;
};

export default function LocationPicker({
  code,
  onConfirmed,
}: LocationPickerProps) {
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [mapKey, setMapKey] = useState(0);
  const { locate, isLocating } = useCurrentLocation((currentLocation) => {
    setLocation(currentLocation);
    setMapKey((key) => key + 1);
  });
  const { confirmLocation, isConfirming } = useConfirmLocation();
  const { store } = useStore();
  const maxDistanceKm = store?.maxDeliveryDistanceKm;
  const isFar =
    location !== null &&
    maxDistanceKm !== undefined &&
    straightLineDistance(STORE_LOCATION, location) > maxDistanceKm;

  function handleConfirm() {
    if (!location) {
      toast.error('Mark the place on the map first');
      return;
    }

    confirmLocation({ code, location }, { onSuccess: onConfirmed });
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={locate}
        disabled={isLocating || isConfirming}
        className={`${secondaryButton} w-full`}
      >
        <HiOutlineMapPin className="h-5 w-5" aria-hidden="true" />
        {isLocating ? 'Finding you...' : 'Use my current location'}
      </button>
      <p className="text-sm text-muted">
        Not at the delivery address now? Tap that place on the map instead. You
        can drag the pin to the exact building.
      </p>
      <Suspense fallback={<Skeleton className="h-64 rounded-2xl sm:h-72" />}>
        <AddressMap key={mapKey} location={location} onChange={setLocation} />
      </Suspense>
      {isFar && (
        <p
          role="alert"
          className="rounded-2xl border border-warning bg-warning/15 px-4 py-3 text-sm font-semibold"
        >
          This place is far from our outlet in Pune. Please check that the pin
          is where the order should be delivered.
        </p>
      )}
      <button
        type="button"
        onClick={handleConfirm}
        disabled={!location || isConfirming}
        className={`${primaryButton} w-full`}
      >
        {isConfirming ? 'Saving...' : 'Confirm this location'}
      </button>
    </div>
  );
}
