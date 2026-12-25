import type {
  CustomerDetails,
  CustomerPayload,
  CustomerType,
} from '../../../types/adminTypes';

export type CustomerFormValues = {
  type: CustomerType;
  name: string;
  phone: string;
  gstin: string;
  address: string;
  area: string;
  postalCode: string;
  notes: string;
  discount: string;
};

export function getEmptyCustomer(type: CustomerType): CustomerFormValues {
  return {
    type,
    name: '',
    phone: '',
    gstin: '',
    address: '',
    area: '',
    postalCode: '',
    notes: '',
    discount: '',
  };
}

export function toCustomerForm(customer: CustomerDetails): CustomerFormValues {
  return {
    type: customer.type,
    name: customer.name,
    phone: customer.phone,
    gstin: customer.gstin ?? '',
    address: customer.address ?? '',
    area: customer.area ?? '',
    postalCode: customer.postalCode ?? '',
    notes: customer.notes ?? '',
    discount: customer.discountPercent,
  };
}

export function toCustomerPayload(values: CustomerFormValues): CustomerPayload {
  return {
    type: values.type,
    name: values.name,
    gstin: values.gstin,
    address: values.address,
    area: values.area,
    postalCode: values.postalCode,
    notes: values.notes,
    discountPercent: Number(values.discount),
  };
}
