import api from './api';
import type {
  Address,
  AddressPayload,
  DeliveryFee,
  UpdateAddressPayload,
} from '../types/types';

export async function fetchAddresses(): Promise<Address[]> {
  const { data } = await api.get('/addresses');
  return data.data;
}

export async function createAddress(
  newAddress: AddressPayload,
): Promise<Address> {
  const { data } = await api.post('/addresses', newAddress);
  return data.data;
}

export async function updateAddress({
  addressId,
  newAddressData,
}: UpdateAddressPayload): Promise<Address> {
  const { data } = await api.patch(`/addresses/${addressId}`, newAddressData);
  return data.data;
}

export async function deleteAddress(addressId: string) {
  await api.delete(`/addresses/${addressId}`);
}

export async function fetchDeliveryFee(
  addressId: string,
): Promise<DeliveryFee> {
  const { data } = await api.get(`/addresses/${addressId}/deliveryFee`);
  return data.data;
}
