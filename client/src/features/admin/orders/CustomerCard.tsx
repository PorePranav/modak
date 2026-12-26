import { Link } from 'react-router-dom';

import { cardClass } from '../../../styles/classes';
import type { AdminOrder } from '../../../types/adminTypes';
import { formatDate } from '../../../utils/dates';
import { formatAddress } from '../../addresses/addressUi';
import WholesaleBadge from '../customers/WholesaleBadge';
import { isOverdue, sourceLabels } from './adminOrderUi';

type CustomerCardProps = {
  order: AdminOrder;
};

const linkClass = 'font-bold text-primary underline-offset-4 hover:underline';

function getMapUrl(address: NonNullable<AdminOrder['deliveryAddress']>) {
  const { latitude, longitude } = address;
  const query =
    latitude && longitude ? `${latitude},${longitude}` : formatAddress(address);

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export default function CustomerCard({ order }: CustomerCardProps) {
  const { user, customer, deliveryAddress, contactName, contactPhone } = order;

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">
        {order.fulfilmentType === 'PICKUP' ? 'Pickup' : 'Delivery'} on{' '}
        {formatDate(order.requestedDate)}
      </h2>
      {isOverdue(order) && <p className="font-bold text-danger">Overdue</p>}
      <p className="mt-3 font-bold wrap-break-word">
        {customer ? (
          <Link
            viewTransition
            to={`/admin/customers/${customer.id}`}
            className={linkClass}
          >
            {contactName}
          </Link>
        ) : (
          contactName
        )}{' '}
        <WholesaleBadge type={order.customerType} />
      </p>
      {customer?.gstin && <p>GSTIN: {customer.gstin}</p>}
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
          {deliveryAddress.distanceFromStore && (
            <p className="text-sm text-muted">
              {Number(deliveryAddress.distanceFromStore).toFixed(1)} km from the
              outlet
            </p>
          )}
          <a
            href={getMapUrl(deliveryAddress)}
            target="_blank"
            rel="noreferrer"
            className={`${linkClass} mt-1 inline-block`}
          >
            Open in Google Maps
          </a>
        </>
      )}
      {order.notes && (
        <p className="mt-4 rounded-2xl bg-warning/25 px-4 py-3 whitespace-pre-line wrap-break-word">
          {order.notes}
        </p>
      )}
      <p className="mt-4 border-t border-border pt-4 text-sm wrap-break-word text-muted">
        {user
          ? `Account: ${user.name ? `${user.name}, ` : ''}${user.email}`
          : `${sourceLabels[order.source]} order${
              order.takenBy ? `, taken by ${order.takenBy.name}` : ''
            }`}
      </p>
    </section>
  );
}
