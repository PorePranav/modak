import type { AdminOrder } from '../../../types/adminTypes';
import type { Store } from '../../../types/types';
import { formatAmount } from '../../../utils/currency';

export function hasPin({
  deliveryAddress,
}: Pick<AdminOrder, 'deliveryAddress'>) {
  return Boolean(deliveryAddress?.latitude && deliveryAddress.longitude);
}

export function getUsualFeeText(
  { deliveryFeeTiers, deliveryFeePerKm, maxDeliveryDistanceKm }: Store,
  distance: number,
) {
  if (distance > maxDeliveryDistanceKm)
    return `This is over the ${maxDeliveryDistanceKm} km delivery limit`;

  const tier = deliveryFeeTiers.find(({ upToKm }) => distance <= upToKm);
  const fee = tier ? tier.fee : Math.ceil(distance) * deliveryFeePerKm;

  return `The usual fee for this distance is ${formatAmount(fee)}`;
}

export function getLocationMessage(code: string) {
  return `Namaste from Gokhale Bandhu! Please confirm your delivery location here: ${window.location.origin}/location/${code}`;
}

export function isLocalWebsite() {
  return ['localhost', '127.0.0.1'].includes(window.location.hostname);
}
