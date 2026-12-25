import { inputClass, labelClass } from '../../../styles/classes';
import type { Address } from '../../../types/types';
import ChoiceCard from '../../../ui/ChoiceCard';
import { useSavedAddresses } from '../customers/useSavedAddresses';
import type { ChangeOrderForm, OrderFormValues } from './orderFormValues';

type DeliveryAddressFieldsProps = {
  values: OrderFormValues;
  onChange: ChangeOrderForm;
};

const toAddressValues = ({
  flatNumber,
  buildingName,
  roadName,
  area,
  postalCode,
}: Address) => ({
  address: [flatNumber, buildingName, roadName].join(', '),
  area,
  postalCode,
});

export default function DeliveryAddressFields({
  values,
  onChange,
}: DeliveryAddressFieldsProps) {
  const { savedAddresses } = useSavedAddresses(values.contactPhone);
  const chosenId = savedAddresses.find((savedAddress) => {
    const { address, area, postalCode } = toAddressValues(savedAddress);

    return (
      address === values.address &&
      area === values.area &&
      postalCode === values.postalCode
    );
  })?.id;

  return (
    <>
      {savedAddresses.length > 0 && (
        <fieldset className="space-y-3 sm:col-span-2">
          <legend className={`${labelClass} mb-1.5`}>
            Addresses saved on the website
          </legend>
          {savedAddresses.map((savedAddress) => {
            const addressValues = toAddressValues(savedAddress);

            return (
              <ChoiceCard
                key={savedAddress.id}
                name="savedAddress"
                title={savedAddress.fullName}
                checked={savedAddress.id === chosenId}
                onSelect={() => onChange(addressValues)}
              >
                {addressValues.address}, {addressValues.area}{' '}
                {addressValues.postalCode}
                <br />
                {savedAddress.phoneNumber},{' '}
                {Number(savedAddress.distanceFromStore).toFixed(1)} km from the
                shop
              </ChoiceCard>
            );
          })}
          <ChoiceCard
            name="savedAddress"
            title="Another address"
            checked={!chosenId}
            onSelect={() => onChange({ address: '', area: '', postalCode: '' })}
          />
        </fieldset>
      )}
      {!chosenId && (
        <>
          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="address" className={labelClass}>
              Address
            </label>
            <textarea
              id="address"
              required
              rows={2}
              minLength={3}
              maxLength={300}
              value={values.address}
              onChange={(e) => onChange({ address: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="area" className={labelClass}>
              Area
            </label>
            <input
              type="text"
              id="area"
              required
              minLength={2}
              maxLength={50}
              placeholder="Kothrud"
              value={values.area}
              onChange={(e) => onChange({ area: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="postalCode" className={labelClass}>
              PIN code (optional)
            </label>
            <input
              type="text"
              id="postalCode"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              title="6-digit PIN code"
              value={values.postalCode}
              onChange={(e) => onChange({ postalCode: e.target.value })}
              className={inputClass}
            />
          </div>
        </>
      )}
    </>
  );
}
