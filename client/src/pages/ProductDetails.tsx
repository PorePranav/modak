import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';

import { useAddToCart } from '../features/cart/useAddToCart';
import ProductDetailsSkeleton from '../features/products/ProductDetailsSkeleton';
import { useProduct } from '../features/products/useProduct';
import { useStore } from '../features/store/useStore';
import PageLayout from '../styles/PageLayout';
import { labelClass, pageTitleClass, primaryButton } from '../styles/classes';
import type { ApiError } from '../services/api';
import ChoiceCard from '../ui/ChoiceCard';
import EmptyState from '../ui/EmptyState';
import ErrorMessage from '../ui/ErrorMessage';
import ProductImage from '../ui/ProductImage';
import QuantityStepper from '../ui/QuantityStepper';
import { formatAmount } from '../utils/currency';
import { formatDays } from '../utils/dates';

export default function ProductDetails() {
  const { productId = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [quantity, setQuantity] = useState(1);

  const { product, isPending, error, refetch } = useProduct(productId);
  const { addToCart, isAdding } = useAddToCart();
  const { store } = useStore();

  if (isPending)
    return (
      <PageLayout>
        <ProductDetailsSkeleton />
      </PageLayout>
    );

  if (error && (error as ApiError).status !== 404)
    return (
      <PageLayout>
        <ErrorMessage message={error.message} onRetry={refetch} />
      </PageLayout>
    );

  if (!product)
    return (
      <PageLayout title="Not available">
        <EmptyState
          title="This product is not available"
          message="It may have been taken off the menu."
          linkTo="/products"
          linkLabel="See our products"
        />
      </PageLayout>
    );

  const minLeadDays = Math.max(store?.minLeadDays ?? 0, product.minLeadDays);
  const option =
    product.options.find(({ id }) => id === searchParams.get('option')) ??
    product.options[0];

  return (
    <PageLayout title={product.name}>
      <div className="grid items-start gap-8 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-3xl">
          <ProductImage
            imageUrl={product.imageUrl}
            name={`${product.name}, ${option.label}`}
            sizes="(min-width: 768px) 540px, 100vw"
            loading="eager"
          />
        </div>

        <div>
          <h1 className={pageTitleClass}>{product.name}</h1>
          {product.marathiName && (
            <p lang="mr" className="mt-1 text-xl font-bold text-muted">
              {product.marathiName}
            </p>
          )}
          <p className="mt-3 text-lg">{product.description}</p>

          <fieldset className="mt-6">
            <legend className={`${labelClass} mb-2`}>Size</legend>
            <div className="grid grid-cols-2 gap-3">
              {product.options.map(({ id, label, price }) => (
                <ChoiceCard
                  key={id}
                  name="option"
                  title={label}
                  checked={id === option.id}
                  onSelect={() =>
                    setSearchParams(
                      { option: id },
                      { replace: true, preventScrollReset: true },
                    )
                  }
                >
                  {formatAmount(price)}
                </ChoiceCard>
              ))}
            </div>
          </fieldset>

          <div className="mt-6">
            <p className={`${labelClass} mb-2`}>Quantity</p>
            <QuantityStepper
              quantity={quantity}
              onChange={setQuantity}
              label={option.label}
            />
          </div>

          <button
            type="button"
            disabled={isAdding}
            onClick={() => addToCart({ productOptionId: option.id, quantity })}
            className={`${primaryButton} mt-8 w-full`}
          >
            {isAdding
              ? 'Adding...'
              : `Add to cart, ${formatAmount(Number(option.price) * quantity)}`}
          </button>
          <p className="mt-4 text-sm text-muted">
            Prices include GST.
            {minLeadDays > 0 &&
              ` Order at least ${formatDays(minLeadDays)} before you need it.`}
          </p>
        </div>
      </div>
    </PageLayout>
  );
}
