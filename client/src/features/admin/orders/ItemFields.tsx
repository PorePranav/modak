import { useState } from 'react';
import { HiOutlineTrash, HiPlus } from 'react-icons/hi2';

import { cardClass, inputClass } from '../../../styles/classes';
import type { CustomerDetails } from '../../../types/adminTypes';
import type { Product } from '../../../types/types';
import PercentInput from '../../../ui/PercentInput';
import QuantityStepper from '../../../ui/QuantityStepper';
import { formatAmount } from '../../../utils/currency';
import { searchProducts } from '../../products/searchProducts';
import { getLineDiscount, type OrderFormItem } from './orderFormValues';

type ItemFieldsProps = {
  items: OrderFormItem[];
  savedItems: OrderFormItem[];
  products: Product[];
  isLoading: boolean;
  customer: CustomerDetails | null;
  onChange: (items: OrderFormItem[]) => void;
};

export default function ItemFields({
  items,
  savedItems,
  products,
  isLoading,
  customer,
  onChange,
}: ItemFieldsProps) {
  const [search, setSearch] = useState('');

  const choices = searchProducts(products, search).flatMap(
    ({ id: productId, name, options }) =>
      options.map(({ id, label, price }) => {
        const savedItem = savedItems.find(
          ({ productOptionId }) => productOptionId === id,
        );

        return {
          productOptionId: id,
          productId,
          name: `${name} (${label})`,
          unitPrice: savedItem?.unitPrice ?? Number(price),
          quantity: 1,
          discount: customer?.discountPercent ?? '',
        };
      }),
  );

  function changeItem(
    productOptionId: string,
    newValues: Partial<Pick<OrderFormItem, 'quantity' | 'discount'>>,
  ) {
    onChange(
      items.map((item) =>
        item.productOptionId === productOptionId
          ? { ...item, ...newValues }
          : item,
      ),
    );
  }

  function addItem(newItem: OrderFormItem) {
    const { productOptionId } = newItem;
    const item = items.find((item) => item.productOptionId === productOptionId);

    if (item) changeItem(productOptionId, { quantity: item.quantity + 1 });
    else onChange([...items, newItem]);
  }

  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">Items</h2>

      {items.length > 0 && (
        <ul className="mt-3 divide-y divide-border">
          {items.map((item) => {
            const { productOptionId, name, unitPrice, quantity, discount } =
              item;

            return (
              <li
                key={productOptionId}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3"
              >
                <div className="min-w-28 flex-1">
                  <p className="font-bold">{name}</p>
                  <p className="text-sm text-muted">
                    {formatAmount(unitPrice)} each
                  </p>
                </div>
                <QuantityStepper
                  quantity={quantity}
                  label={name}
                  onChange={(newQuantity) =>
                    changeItem(productOptionId, { quantity: newQuantity })
                  }
                />
                {customer && (
                  <PercentInput
                    aria-label={`Discount on ${name}`}
                    required
                    value={discount}
                    onChange={(newDiscount) =>
                      changeItem(productOptionId, { discount: newDiscount })
                    }
                  />
                )}
                <div className="ml-auto flex items-center gap-1">
                  <p className="min-w-20 text-right font-bold tabular-nums">
                    {formatAmount(
                      unitPrice * quantity -
                        (customer ? getLineDiscount(item) : 0),
                    )}
                  </p>
                  <button
                    type="button"
                    aria-label={`Remove ${name}`}
                    onClick={() =>
                      onChange(
                        items.filter(
                          (item) => item.productOptionId !== productOptionId,
                        ),
                      )
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-muted transition-colors hover:bg-background hover:text-danger"
                  >
                    <HiOutlineTrash className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <input
        type="search"
        aria-label="Search products to add"
        placeholder="Search products to add"
        maxLength={100}
        autoComplete="off"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        className={`${inputClass} mt-3`}
      />
      <ul className="relative mt-3 max-h-72 divide-y divide-border overflow-y-auto rounded-2xl border border-border">
        {choices.length === 0 ? (
          <li className="px-4 py-3 text-muted">
            {isLoading ? 'Loading products...' : 'No products found'}
          </li>
        ) : (
          choices.map((choice) => (
            <li key={choice.productOptionId}>
              <button
                type="button"
                onClick={() => addItem(choice)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-background"
              >
                <span className="flex-1 font-semibold">{choice.name}</span>
                <span className="tabular-nums">
                  {Number(choice.discount) > 0 && (
                    <span className="mr-2 text-sm text-muted">
                      {Number(choice.discount)}% off{' '}
                      <s>{formatAmount(choice.unitPrice)}</s>
                    </span>
                  )}
                  {formatAmount(choice.unitPrice - getLineDiscount(choice))}
                </span>
                <HiPlus
                  className="h-5 w-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span className="sr-only">Add</span>
              </button>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
