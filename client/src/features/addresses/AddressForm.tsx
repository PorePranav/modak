import {
  lazy,
  Suspense,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import toast from 'react-hot-toast';
import { HiOutlineMapPin } from 'react-icons/hi2';

import {
  inputClass,
  labelClass,
  primaryButton,
  secondaryButton,
} from '../../styles/classes';
import type { Address, Coordinates } from '../../types/types';
import Skeleton from '../../ui/Skeleton';
import { straightLineDistance } from '../../utils/distance';
import { STORE_LOCATION } from '../../utils/store';
import { useUser } from '../authentication/useUser';
import { useStore } from '../store/useStore';
import { useCreateAddress } from './useCreateAddress';
import { useUpdateAddress } from './useUpdateAddress';

const AddressMap = lazy(() => import('./AddressMap'));

type AddressFormProps = {
  address?: Address;
  onSaved?: (address: Address) => void;
  onCloseModal?: () => void;
};

const fields = [
  {
    id: 'fullName',
    label: 'Full name',
    autoComplete: 'name',
    minLength: 2,
    maxLength: 200,
  },
  {
    id: 'phoneNumber',
    label: 'Mobile number',
    autoComplete: 'tel-national',
    type: 'tel',
    inputMode: 'numeric',
    pattern: '[6-9][0-9]{9}',
    title: 'Enter a 10-digit mobile number',
    maxLength: 10,
  },
  { id: 'flatNumber', label: 'Flat or house number', maxLength: 50 },
  { id: 'buildingName', label: 'Building or society', maxLength: 50 },
  { id: 'roadName', label: 'Road', maxLength: 100 },
  { id: 'area', label: 'Area', maxLength: 50 },
  {
    id: 'postalCode',
    label: 'PIN code',
    autoComplete: 'postal-code',
    inputMode: 'numeric',
    pattern: '[0-9]{6}',
    title: 'Enter a 6-digit PIN code',
    maxLength: 6,
  },
] as const;

type FormState = Record<(typeof fields)[number]['id'], string>;

function initialState(address: Address | undefined, name: string): FormState {
  return {
    fullName: address?.fullName ?? name,
    phoneNumber: address?.phoneNumber ?? '',
    flatNumber: address?.flatNumber ?? '',
    buildingName: address?.buildingName ?? '',
    roadName: address?.roadName ?? '',
    area: address?.area ?? '',
    postalCode: address?.postalCode ?? '',
  };
}

export default function AddressForm({
  address,
  onSaved,
  onCloseModal,
}: AddressFormProps) {
  const { user } = useUser();
  const { store } = useStore();
  const maxDistanceKm = store?.maxDeliveryDistanceKm;
  const { createAddress, isCreating } = useCreateAddress();
  const { updateAddress, isUpdating } = useUpdateAddress();
  const isWorking = isCreating || isUpdating;

  const [formData, setFormData] = useState<FormState>(() =>
    initialState(address, user?.name ?? ''),
  );
  const [location, setLocation] = useState<Coordinates | null>(
    address
      ? {
          latitude: Number(address.latitude),
          longitude: Number(address.longitude),
        }
      : null,
  );
  const [isLocating, setIsLocating] = useState(false);

  const isTooFar =
    location !== null &&
    maxDistanceKm !== undefined &&
    straightLineDistance(STORE_LOCATION, location) > maxDistanceKm;

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { id, value } = e.target;

    setFormData((prev) => ({ ...prev, [id]: value }));
  }

  function handleLocate() {
    if (!navigator.geolocation) {
      toast.error('Your browser cannot share your location. Tap the map');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation({
          latitude: coords.latitude,
          longitude: coords.longitude,
        });
        setIsLocating(false);
      },
      () => {
        toast.error('We could not get your location. Tap the map instead');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!location) {
      toast.error('Mark your location on the map');
      return;
    }

    if (isTooFar) {
      toast.error(`We deliver up to ${maxDistanceKm} km only`);
      return;
    }

    const payload = { ...formData, ...location };
    const onSuccess = (savedAddress: Address) => {
      onSaved?.(savedAddress);
      onCloseModal?.();
    };

    if (address)
      updateAddress(
        { addressId: address.id, newAddressData: payload },
        { onSuccess },
      );
    else createAddress(payload, { onSuccess });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h2 className="pr-12 text-2xl font-extrabold tracking-tight">
        {address ? 'Edit address' : 'Add an address'}
      </h2>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className={labelClass}>Tap the map to mark your building</p>
          <button
            type="button"
            onClick={handleLocate}
            disabled={isLocating}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary underline-offset-4 hover:underline disabled:opacity-60"
          >
            <HiOutlineMapPin className="h-5 w-5" aria-hidden="true" />
            {isLocating ? 'Finding you...' : 'Use my location'}
          </button>
        </div>

        <Suspense fallback={<Skeleton className="h-64 rounded-2xl sm:h-72" />}>
          <AddressMap
            location={location}
            maxDistanceKm={maxDistanceKm}
            onChange={setLocation}
          />
        </Suspense>

        {isTooFar ? (
          <p
            role="alert"
            className="rounded-2xl border border-warning bg-warning/15 px-4 py-3 text-sm font-semibold"
          >
            This spot is more than {maxDistanceKm} km from our outlet, so we
            cannot deliver here. You can still order for pickup.
          </p>
        ) : (
          <p className="text-sm text-muted">
            {maxDistanceKm &&
              `We deliver up to ${maxDistanceKm} km by road from our outlet. `}
            We check the exact distance when you save.
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(({ id, label, ...inputProps }) => (
          <div key={id} className="space-y-1.5">
            <label htmlFor={id} className={labelClass}>
              {label}
            </label>
            <input
              type="text"
              id={id}
              required
              value={formData[id]}
              onChange={handleChange}
              className={inputClass}
              {...inputProps}
            />
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCloseModal}
          disabled={isWorking}
          className={secondaryButton}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isWorking || isTooFar}
          className={primaryButton}
        >
          {isWorking ? 'Saving...' : 'Save address'}
        </button>
      </div>
    </form>
  );
}
