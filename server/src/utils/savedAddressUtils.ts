import { CustomerType, FulfilmentType } from '../generated/prisma/enums';
import type { Prisma } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';

type WrittenAddress = {
  fullAddress: string;
  area: string;
  postalCode: string | null;
};

type SavedAddress = WrittenAddress & {
  id: string | null;
  linkExpiresAt: Date | null;
  latitude: Prisma.Decimal | null;
  longitude: Prisma.Decimal | null;
  distanceFromStore: Prisma.Decimal | null;
  locationConfirmedAt: Date | null;
};

const getWebsiteAddresses = (db: Prisma.TransactionClient, phone: string) =>
  db.address.findMany({
    where: {
      OR: [
        { phoneNumber: phone },
        {
          user: {
            orders: {
              some: {
                contactPhone: phone,
                fulfilmentType: FulfilmentType.PICKUP,
                confirmedAt: { not: null },
              },
            },
          },
        },
      ],
    },
    orderBy: { id: 'desc' },
  });

const getStaffOrderAddresses = (db: Prisma.TransactionClient, phone: string) =>
  db.orderAddress.findMany({
    where: { fullAddress: { not: null }, order: { contactPhone: phone } },
    orderBy: { order: { createdAt: 'desc' } },
  });

const isSameAddress = (first: WrittenAddress, second: WrittenAddress) =>
  first.fullAddress === second.fullAddress &&
  first.area === second.area &&
  first.postalCode === second.postalCode;

export const getSavedAddresses = async (
  db: Prisma.TransactionClient,
  phone: string,
) => {
  const customerAddresses = (
    await db.customerAddress.findMany({
      where: { phone },
      orderBy: { createdAt: 'desc' },
    })
  ).map((address) => ({ ...address, postalCode: address.postalCode || null }));
  const orderAddresses = await getStaffOrderAddresses(db, phone);
  const websiteAddresses = await getWebsiteAddresses(db, phone);
  const customer = await db.customer.findUnique({ where: { phone } });

  const located = [
    ...[...customerAddresses, ...orderAddresses]
      .filter(({ latitude, locationConfirmedAt }) =>
        Boolean(latitude && locationConfirmedAt),
      )
      .sort(
        (first, second) =>
          Number(second.locationConfirmedAt) -
          Number(first.locationConfirmedAt),
      )
      .map((address) => ({
        ...address,
        fullAddress: address.fullAddress ?? '',
      })),
    ...websiteAddresses.map((address) => ({
      fullAddress: [address.flatNumber, address.buildingName, address.roadName]
        .join(', ')
        .trim(),
      area: address.area.trim(),
      postalCode: address.postalCode,
      latitude: address.latitude,
      longitude: address.longitude,
      distanceFromStore: address.distanceFromStore,
      locationConfirmedAt: null,
    })),
  ];

  const written: WrittenAddress[] = [
    ...customerAddresses,
    ...orderAddresses.map(({ fullAddress, area, postalCode }) => ({
      fullAddress: fullAddress ?? '',
      area,
      postalCode,
    })),
    ...located,
    ...(customer?.address && customer.area
      ? [
          {
            fullAddress: customer.address,
            area: customer.area,
            postalCode: customer.postalCode,
          },
        ]
      : []),
  ];

  return written
    .filter(
      (address, index) =>
        written.findIndex((other) => isSameAddress(address, other)) === index,
    )
    .map(({ fullAddress, area, postalCode }): SavedAddress => {
      const address = { fullAddress, area, postalCode };
      const location = located.find((other) => isSameAddress(address, other));
      const customerAddress = customerAddresses.find((other) =>
        isSameAddress(address, other),
      );

      return {
        ...address,
        id: customerAddress?.id ?? null,
        linkExpiresAt: customerAddress?.linkExpiresAt ?? null,
        latitude: location?.latitude ?? null,
        longitude: location?.longitude ?? null,
        distanceFromStore: location?.distanceFromStore ?? null,
        locationConfirmedAt: location?.locationConfirmedAt ?? null,
      };
    });
};

export const findSavedLocation = async (
  db: Prisma.TransactionClient,
  phone: string,
  writtenAddress: WrittenAddress,
) => {
  const savedAddresses = await getSavedAddresses(db, phone);

  return savedAddresses.find(
    (address) => address.latitude && isSameAddress(address, writtenAddress),
  );
};

const updateCustomerRecord = async (
  tx: Prisma.TransactionClient,
  phone: string,
  { fullAddress, area, postalCode }: WrittenAddress,
  replaced: WrittenAddress | null,
) => {
  const customer = await tx.customer.findUnique({ where: { phone } });

  if (!customer || customer.type === CustomerType.WHOLESALE) return;

  const isReplaced =
    replaced !== null &&
    customer.address === replaced.fullAddress &&
    (customer.area ?? '') === replaced.area &&
    customer.postalCode === replaced.postalCode;

  if (customer.address && !isReplaced) return;

  await tx.customer.update({
    where: { phone },
    data: { address: fullAddress, area, postalCode },
  });
};

export const saveCustomerAddress = (
  phone: string,
  address: WrittenAddress,
  replaced: WrittenAddress | null,
) =>
  prisma.$transaction(async (tx) => {
    const toKey = ({ fullAddress, area, postalCode }: WrittenAddress) => ({
      phone,
      fullAddress,
      area,
      postalCode: postalCode ?? '',
    });
    const savedAddress = await tx.customerAddress.upsert({
      where: { phone_fullAddress_area_postalCode: toKey(address) },
      create: toKey(address),
      update: {},
    });

    if (replaced && !isSameAddress(replaced, address))
      await tx.customerAddress.deleteMany({ where: toKey(replaced) });

    await updateCustomerRecord(tx, phone, address, replaced);

    return savedAddress;
  });
