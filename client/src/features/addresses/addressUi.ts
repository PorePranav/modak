import type { OrderAddress } from '../../types/types';

export function formatAddress({
  fullAddress,
  flatNumber,
  buildingName,
  roadName,
  area,
  postalCode,
}: OrderAddress) {
  return [
    fullAddress,
    flatNumber,
    buildingName,
    roadName,
    [area, postalCode].filter(Boolean).join(' '),
  ]
    .map((part) => part?.replace(/[\s,]+$/, ''))
    .filter(Boolean)
    .join(', ');
}
