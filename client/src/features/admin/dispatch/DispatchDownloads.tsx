import { HiOutlineArrowDownTray } from 'react-icons/hi2';

import { useDownload } from '../../../hooks/useDownload';
import { fetchDispatchFile } from '../../../services/apiAdmin';
import { secondaryButton } from '../../../styles/classes';
import type { AdminOrder, DispatchFile } from '../../../types/adminTypes';
import { orderNumber } from '../../orders/orderUi';

type DispatchDownloadsProps = {
  orders: Pick<AdminOrder, 'id' | 'fulfilmentType'>[];
};

const files: {
  file: DispatchFile;
  name: string;
  one: string;
  many: string;
}[] = [
  {
    file: 'packingSlips',
    name: 'packing-slip',
    one: 'Packing slip',
    many: 'Packing slips',
  },
  {
    file: 'stickers',
    name: 'address-sticker',
    one: 'Address sticker',
    many: 'Address stickers',
  },
];

export default function DispatchDownloads({ orders }: DispatchDownloadsProps) {
  const { download, isDownloading } = useDownload();
  const deliveryOrders = orders.filter(
    ({ fulfilmentType }) => fulfilmentType === 'DELIVERY',
  );

  return files.map(({ file, name, one, many }) => {
    const fileOrders = file === 'stickers' ? deliveryOrders : orders;
    const orderIds = fileOrders.map(({ id }) => id);
    const isOneOrder = orderIds.length === 1;

    if (orders.length > 0 && orderIds.length === 0) return null;

    return (
      <button
        key={file}
        type="button"
        disabled={isDownloading || orderIds.length === 0}
        onClick={() =>
          download({
            fetchFile: () => fetchDispatchFile(file, orderIds),
            fileName: isOneOrder
              ? `${name}-${orderNumber(orderIds[0]).slice(1)}.pdf`
              : `${name}s.pdf`,
          })
        }
        className={secondaryButton}
      >
        <HiOutlineArrowDownTray className="h-5 w-5" aria-hidden="true" />
        {isOneOrder ? one : many}
      </button>
    );
  });
}
