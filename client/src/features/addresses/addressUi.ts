import type { OrderAddress } from '../../types/types';

export function formatAddress({
  flatNumber,
  buildingName,
  roadName,
  area,
  postalCode,
}: OrderAddress) {
  return `${flatNumber}, ${buildingName}, ${roadName}, ${area} ${postalCode}`;
}
