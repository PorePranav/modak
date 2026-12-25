import { useId, useState } from 'react';
import { HiChevronDown } from 'react-icons/hi2';
import { Link } from 'react-router-dom';

import { cardClass, secondaryButton } from '../../../styles/classes';
import type { AdminProduct } from '../../../types/adminTypes';
import ProductImage from '../../../ui/ProductImage';
import { categoryLabels } from '../../products/categories';
import AdminSizes from './AdminSizes';
import { useUpdateProduct } from './useUpdateProduct';

type AdminProductRowProps = {
  product: AdminProduct;
};

export default function AdminProductRow({ product }: AdminProductRowProps) {
  const [isOpen, setIsOpen] = useState(false);
  const sizesId = useId();
  const { updateProduct, isUpdating } = useUpdateProduct();
  const { id, name, category, imageUrl, isActive, options } = product;
  const hasActiveOption = options.some((option) => option.isActive);

  return (
    <li className={`${cardClass} overflow-hidden`}>
      <div className="flex flex-wrap items-center gap-4 p-4">
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls={sizesId}
          className="flex min-w-60 flex-1 cursor-pointer items-center gap-4 rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span className="block h-16 w-16 shrink-0 overflow-hidden rounded-2xl">
            <ProductImage imageUrl={imageUrl} name="" sizes="64px" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-extrabold wrap-break-word">{name}</span>
            <span className="block text-muted">
              {categoryLabels[category]}, {options.length}{' '}
              {options.length === 1 ? 'size' : 'sizes'}
            </span>
            <span className="block text-sm font-bold">
              {isActive && hasActiveOption
                ? 'On the website'
                : 'Not on the website'}
            </span>
          </span>
          <HiChevronDown
            aria-hidden="true"
            className={`h-6 w-6 shrink-0 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={isUpdating}
            onClick={() =>
              updateProduct({
                productId: id,
                newProductData: { isActive: !isActive },
              })
            }
            aria-label={`${isActive ? 'Hide' : 'Show'} ${name}`}
            className={secondaryButton}
          >
            {isActive ? 'Hide' : 'Show'}
          </button>
          <Link
            viewTransition
            to={`/admin/products/${id}`}
            aria-label={`Edit ${name}`}
            className={secondaryButton}
          >
            Edit
          </Link>
        </div>
      </div>
      <div
        id={sizesId}
        hidden={!isOpen}
        className="border-t border-border px-4 sm:pl-24"
      >
        <AdminSizes product={product} />
      </div>
    </li>
  );
}
