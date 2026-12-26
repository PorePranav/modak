import type { SavedAddress } from '../../../types/adminTypes';
import type { OrderFormValues } from './orderFormValues';

export const toAddressValues = ({
  flatNumber,
  buildingName,
  roadName,
  area,
  postalCode,
}: SavedAddress) => ({
  address: [flatNumber, buildingName, roadName].join(', '),
  area,
  postalCode,
});

export function findChosenAddress(
  savedAddresses: SavedAddress[],
  values: OrderFormValues,
) {
  return savedAddresses.find((savedAddress) => {
    const { address, area, postalCode } = toAddressValues(savedAddress);

    return (
      address === values.address &&
      area === values.area &&
      postalCode === values.postalCode
    );
  });
}
