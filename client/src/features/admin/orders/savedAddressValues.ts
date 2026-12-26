import type { SavedAddress, WrittenAddress } from '../../../types/adminTypes';

export const toWrittenAddress = ({
  address,
  area,
  postalCode,
}: WrittenAddress): WrittenAddress => ({ address, area, postalCode });

export function findChosenAddress(
  savedAddresses: SavedAddress[],
  { address, area, postalCode }: WrittenAddress,
) {
  return savedAddresses.find(
    (savedAddress) =>
      savedAddress.address === address &&
      savedAddress.area === area &&
      savedAddress.postalCode === postalCode,
  );
}

export function getPinText({
  hasPin,
  isWaitingForPin,
  distanceFromStore,
}: SavedAddress) {
  const waiting = isWaitingForPin ? 'Waiting for the customer' : '';

  if (!hasPin) return waiting || 'No pin location yet';

  return [
    distanceFromStore === null
      ? 'Pin saved, distance not known'
      : `Pin saved, ${distanceFromStore.toFixed(1)} km from the shop`,
    waiting && 'waiting for a new pin',
  ]
    .filter(Boolean)
    .join(', ');
}
