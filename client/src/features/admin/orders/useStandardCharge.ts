import { useSavedAddresses } from '../customers/useSavedAddresses';
import { useStore } from '../../store/useStore';
import { getOrderTotals, type OrderFormValues } from './orderFormValues';
import { findChosenAddress } from './savedAddressValues';

export function useStandardCharge(values: OrderFormValues) {
  const { savedAddresses } = useSavedAddresses(values.contactPhone);
  const { store } = useStore();
  const chosenAddress = findChosenAddress(savedAddresses, values);

  if (!store || !chosenAddress || chosenAddress.distanceFromStore === null)
    return null;

  const { deliveryFee, distanceFromStore } = chosenAddress;
  const { freeDeliveryAbove, maxDeliveryDistanceKm } = store;
  const isFree =
    deliveryFee !== null &&
    freeDeliveryAbove !== null &&
    getOrderTotals(values).subtotal > freeDeliveryAbove;

  return {
    charge: isFree ? 0 : deliveryFee,
    distance: distanceFromStore,
    maxDistance: maxDeliveryDistanceKm,
    freeAbove: isFree ? freeDeliveryAbove : null,
  };
}

export function useFilledCharge(values: OrderFormValues): OrderFormValues {
  const standardCharge = useStandardCharge(values);

  if (values.isChargeTyped) return values;

  return { ...values, deliveryCharge: String(standardCharge?.charge ?? '') };
}
