import type { Store } from '../../types/types';
import { formatAmount } from '../../utils/currency';

export function getDeliveryFeeRows({
  deliveryFeeTiers,
  deliveryFeePerKm,
  maxDeliveryDistanceKm,
}: Store) {
  const rows = deliveryFeeTiers
    .map(({ upToKm, fee }, index) => ({
      fromKm: index === 0 ? 0 : deliveryFeeTiers[index - 1].upToKm,
      toKm: Math.min(upToKm, maxDeliveryDistanceKm),
      fee: fee === 0 ? 'Free' : formatAmount(fee),
    }))
    .filter(({ fromKm }) => fromKm < maxDeliveryDistanceKm);

  const lastKm = rows.at(-1)?.toKm ?? 0;

  if (lastKm < maxDeliveryDistanceKm)
    rows.push({
      fromKm: lastKm,
      toKm: maxDeliveryDistanceKm,
      fee:
        deliveryFeePerKm === 0
          ? 'Free'
          : `${formatAmount(deliveryFeePerKm)} per km of the full distance, rounded up`,
    });

  return rows.map(({ fromKm, toKm, fee }) => ({
    distance:
      fromKm === 0
        ? `Up to ${toKm} km`
        : `Over ${fromKm} km, up to ${toKm} km`,
    fee,
  }));
}
