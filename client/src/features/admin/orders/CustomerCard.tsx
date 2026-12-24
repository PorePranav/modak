import { cardClass } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import { formatDate } from '../../../utils/dates';
import { formatAddress } from '../../addresses/addressUi';
import { isOverdue } from './adminOrderUi';

type CustomerCardProps = {
  order: AdminOrder;
};

const linkClass = 'font-bold text-primary underline-offset-4 hover:underline';

export default function CustomerCard({ order }: CustomerCardProps) {
  const { user, deliveryAddress, contactName, contactPhone } = order;

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">
        {order.fulfilmentType === 'PICKUP' ? 'Pickup' : 'Delivery'} on{' '}
        {formatDate(order.requestedDate)}
      </h2>
      {isOverdue(order) && <p className="font-bold text-danger">Overdue</p>}
      <p className="mt-3 font-bold wrap-break-word">{contactName}</p>
      <p>
        <a href={`tel:+91${contactPhone}`} className={linkClass}>
          {contactPhone}
        </a>
      </p>
      {deliveryAddress && (
        <>
          <p className="mt-3 wrap-break-word">
            {formatAddress(deliveryAddress)}
          </p>
          <p className="text-sm text-muted">
            {Number(deliveryAddress.distanceFromStore).toFixed(1)} km from the
            outlet
          </p>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${deliveryAddress.latitude},${deliveryAddress.longitude}`}
            target="_blank"
            rel="noreferrer"
            className={`${linkClass} mt-1 inline-block`}
          >
            Open in Google Maps
          </a>
        </>
      )}
      <p className="mt-4 border-t border-border pt-4 text-sm wrap-break-word text-muted">
        Account: {user.name}, {user.email}
      </p>
    </section>
  );
}
