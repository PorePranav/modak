import { useState, type ChangeEvent, type FormEvent } from 'react';

import { inputClass, labelClass, primaryButton } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import { useSaveShipment } from './useSaveShipment';

type ShipmentFormProps = {
  order: AdminOrder;
  onCloseModal?: () => void;
};

export default function ShipmentForm({
  order,
  onCloseModal,
}: ShipmentFormProps) {
  const { saveShipment, isSaving } = useSaveShipment();
  const shipment = order.manualShipment;
  const [formData, setFormData] = useState({
    partnerName: shipment?.partnerName ?? '',
    reference: shipment?.reference ?? '',
    trackingUrl: shipment?.trackingUrl ?? '',
    cost: shipment?.cost ?? '',
  });

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    saveShipment(
      {
        orderId: order.id,
        shipment: {
          ...formData,
          cost: formData.cost === '' ? null : Number(formData.cost),
        },
      },
      { onSuccess: onCloseModal },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2 pr-10">
        <h2 className="text-2xl font-extrabold tracking-tight">
          Shipment details
        </h2>
        <p className="text-muted">
          For a delivery arranged outside this app. The customer sees the
          partner, the booking number and the tracking link.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="partnerName" className={labelClass}>
            Delivery partner
          </label>
          <input
            type="text"
            id="partnerName"
            name="partnerName"
            required
            minLength={2}
            maxLength={50}
            placeholder="Porter or a courier"
            value={formData.partnerName}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="shipmentReference" className={labelClass}>
            Booking or tracking number
          </label>
          <input
            type="text"
            id="shipmentReference"
            name="reference"
            required
            maxLength={100}
            autoComplete="off"
            value={formData.reference}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="trackingUrl" className={labelClass}>
            Tracking link (optional)
          </label>
          <input
            type="url"
            id="trackingUrl"
            name="trackingUrl"
            pattern="https?://.+"
            maxLength={500}
            title="It starts with https://"
            placeholder="https://..."
            value={formData.trackingUrl}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="shipmentCost" className={labelClass}>
            Actual shipment cost in ₹ (optional)
          </label>
          <input
            type="number"
            id="shipmentCost"
            name="cost"
            min={0}
            max={1000000}
            step={0.01}
            value={formData.cost}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={isSaving}
        className={`${primaryButton} w-full`}
      >
        {isSaving ? 'Saving...' : 'Save shipment details'}
      </button>
    </form>
  );
}
