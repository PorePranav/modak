import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';
import {
  HiOutlineBuildingStorefront,
  HiOutlineClock,
  HiOutlineMapPin,
  HiOutlinePhone,
  HiOutlineTruck,
  HiOutlineUser,
} from 'react-icons/hi2';

import { cardClass, primaryButton } from '../../styles/classes';
import type { Order } from '../../types/types';
import { formatDate } from '../../utils/dates';
import { STORE_ADDRESS, STORE_MAP_URL } from '../../utils/store';
import { formatAddress } from '../addresses/addressUi';
import StoreHours from '../store/StoreHours';

type DetailRowProps = {
  icon: IconType;
  children: ReactNode;
};

function DetailRow({ icon: Icon, children }: DetailRowProps) {
  return (
    <div className="flex gap-3">
      <Icon
        className="mt-0.5 h-5 w-5 shrink-0 text-primary"
        aria-hidden="true"
      />
      <div className="min-w-0 wrap-break-word">{children}</div>
    </div>
  );
}

type OrderFulfilmentCardProps = {
  order: Order;
};

export default function OrderFulfilmentCard({
  order,
}: OrderFulfilmentCardProps) {
  const isPickup = order.fulfilmentType === 'PICKUP';
  const { manualShipment } = order;
  const trackingUrl =
    manualShipment?.trackingUrl ?? order.riderBookings[0]?.trackingUrl;
  const HeadingIcon = isPickup ? HiOutlineBuildingStorefront : HiOutlineTruck;

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent/40 text-primary">
          <HeadingIcon className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="text-lg leading-snug font-extrabold">
          {isPickup ? 'Pickup' : 'Delivery'} on{' '}
          <span className="inline-block">
            {formatDate(order.requestedDate)}
          </span>
        </h2>
      </div>

      <div className="mt-5 space-y-3">
        <DetailRow icon={HiOutlineUser}>
          <p className="font-bold">{order.contactName}</p>
        </DetailRow>
        <DetailRow icon={HiOutlinePhone}>
          <p className="tabular-nums">{order.contactPhone}</p>
        </DetailRow>
        {order.deliveryAddress && (
          <DetailRow icon={HiOutlineMapPin}>
            <p>{formatAddress(order.deliveryAddress)}</p>
          </DetailRow>
        )}
        {manualShipment && (
          <DetailRow icon={HiOutlineTruck}>
            <p>Delivery by {manualShipment.partnerName}</p>
            {manualShipment.reference && (
              <p className="text-muted">Number: {manualShipment.reference}</p>
            )}
          </DetailRow>
        )}
        {isPickup && (
          <>
            <DetailRow icon={HiOutlineMapPin}>
              <p>{STORE_ADDRESS}</p>
              <a
                href={STORE_MAP_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block font-bold text-primary underline-offset-4 hover:underline"
              >
                See the outlet on Google Maps
              </a>
            </DetailRow>
            <DetailRow icon={HiOutlineClock}>
              <p className="min-h-6">
                <StoreHours />
              </p>
            </DetailRow>
          </>
        )}
      </div>

      {trackingUrl && (
        <a
          href={trackingUrl}
          target="_blank"
          rel="noreferrer"
          className={`${primaryButton} mt-5 w-full`}
        >
          Track your delivery
        </a>
      )}
    </section>
  );
}
