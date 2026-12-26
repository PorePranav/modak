import { formatMoney } from './pdfUtils';
import { Prisma } from '../generated/prisma/client';

type Shipment = {
  partnerName: string;
  reference: string | null;
  trackingUrl: string | null;
  cost: Prisma.Decimal | number | null;
};

const getShipmentFields = (shipment: Shipment | null) =>
  [
    ['Partner', shipment?.partnerName],
    ['Booking or tracking number', shipment?.reference],
    ['Tracking link', shipment?.trackingUrl],
    [
      'Cost',
      shipment &&
        shipment.cost !== null &&
        `₹${formatMoney(new Prisma.Decimal(shipment.cost))}`,
    ],
  ].map(([label, value]) => ({ label, value: value || null }));

export const describeShipmentChanges = (
  oldShipment: Shipment | null,
  newShipment: Shipment,
) => {
  const oldFields = getShipmentFields(oldShipment);

  return getShipmentFields(newShipment).flatMap(({ label, value }, index) => {
    const oldValue = oldFields[index].value;

    if (value === oldValue) return [];

    return oldShipment
      ? `${label}: ${oldValue ?? 'none'} to ${value ?? 'none'}`
      : `${label}: ${value}`;
  });
};
