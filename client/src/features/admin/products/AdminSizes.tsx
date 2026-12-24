import { useState } from 'react';

import { secondaryButton } from '../../../styles/classes';
import type { AdminProduct } from '../../../types/adminTypes';
import AddOptionForm from './AddOptionForm';
import AdminSizeRow from './AdminSizeRow';

type AdminSizesProps = {
  product: AdminProduct;
};

export default function AdminSizes({ product }: AdminSizesProps) {
  const [isAdding, setIsAdding] = useState(false);
  const { id, name, options } = product;

  return (
    <div className="pb-4">
      <ul aria-label={`Sizes of ${name}`} className="divide-y divide-border">
        {options.map((option) => (
          <AdminSizeRow key={option.id} option={option} productName={name} />
        ))}
      </ul>
      {isAdding ? (
        <AddOptionForm productId={id} onClose={() => setIsAdding(false)} />
      ) : (
        <div className="border-t border-border pt-4">
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            aria-label={`Add a size to ${name}`}
            className={secondaryButton}
          >
            Add size
          </button>
        </div>
      )}
    </div>
  );
}
