import { useState } from 'react';

import { secondaryButton } from '../../../styles/classes';
import type { AdminProductOption } from '../../../types/adminTypes';
import { formatAmount } from '../../../utils/currency';
import EditOptionRow from './EditOptionRow';
import { useUpdateProductOption } from './useUpdateProductOption';

type AdminSizeRowProps = {
  option: AdminProductOption;
  productName: string;
};

export default function AdminSizeRow({
  option,
  productName,
}: AdminSizeRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const { updateProductOption, isUpdating } = useUpdateProductOption();
  const { id, productId, label, price, tallyName, isActive } = option;

  if (isEditing)
    return (
      <EditOptionRow option={option} onClose={() => setIsEditing(false)} />
    );

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="font-bold wrap-break-word">{label}</p>
        {tallyName && <p className="text-sm text-muted">Tally: {tallyName}</p>}
        {!isActive && <p className="text-sm text-muted">Hidden</p>}
      </div>
      <p className="font-bold">
        {Number(price) ? formatAmount(price) : 'No price yet'}
      </p>
      <div className="flex w-full gap-2 sm:w-auto">
        <button
          type="button"
          disabled={isUpdating}
          onClick={() =>
            updateProductOption({
              productId,
              optionId: id,
              newOptionData: { isActive: !isActive },
            })
          }
          aria-label={`${isActive ? 'Hide' : 'Show'} ${productName}, ${label}`}
          className={secondaryButton}
        >
          {isActive ? 'Hide' : 'Show'}
        </button>
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          aria-label={`Edit ${productName}, ${label}`}
          className={secondaryButton}
        >
          Edit
        </button>
      </div>
    </li>
  );
}
