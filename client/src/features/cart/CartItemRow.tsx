import { Link } from 'react-router-dom';

import type { CartItem } from '../../types/types';
import ProductImage from '../../ui/ProductImage';
import QuantityStepper from '../../ui/QuantityStepper';
import { formatAmount } from '../../utils/currency';
import { isAvailable } from './cartUi';
import { useRemoveCartItem } from './useRemoveCartItem';
import { useUpdateCartItem } from './useUpdateCartItem';

type CartItemRowProps = {
  item: CartItem;
};

export default function CartItemRow({ item }: CartItemRowProps) {
  const { updateCartItem, isUpdating } = useUpdateCartItem();
  const { removeCartItem, isRemoving } = useRemoveCartItem();

  const { id: cartItemId, quantity, productOption } = item;
  const { product, label, price } = productOption;
  const available = isAvailable(item);
  const name = `${product.name}, ${label}`;

  return (
    <li className="flex gap-4 py-5">
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl sm:h-24 sm:w-24">
        <ProductImage imageUrl={product.imageUrl} name={name} sizes="96px" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-extrabold">
              {available ? (
                <Link
                  viewTransition
                  to={`/products/${product.id}?option=${productOption.id}`}
                  className="hover:text-primary"
                >
                  {product.name}
                </Link>
              ) : (
                product.name
              )}
            </h2>
            <p className="text-sm text-muted">
              {label}, {formatAmount(price)} each
            </p>
          </div>
          <p className="font-extrabold tabular-nums">
            {formatAmount(Number(price) * quantity)}
          </p>
        </div>

        {!available && (
          <p className="mt-2 text-sm font-semibold text-text">
            No longer available. Remove it to continue.
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <QuantityStepper
            quantity={quantity}
            label={name}
            disabled={!available || isUpdating || isRemoving}
            onChange={(next) => updateCartItem({ cartItemId, quantity: next })}
          />
          <button
            type="button"
            disabled={isRemoving}
            onClick={() => removeCartItem(cartItemId)}
            aria-label={`Remove ${name}`}
            className="py-2 text-sm sm:px-2 font-bold text-muted underline-offset-4 hover:text-primary hover:underline disabled:opacity-60"
          >
            {isRemoving ? 'Removing...' : 'Remove'}
          </button>
        </div>
      </div>
    </li>
  );
}
