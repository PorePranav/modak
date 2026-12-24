import { Link } from 'react-router-dom';

import { cardClass, primaryButton } from '../../styles/classes';
import type { Product } from '../../types/types';
import ProductImage from '../../ui/ProductImage';
import { useAddToCart } from '../cart/useAddToCart';
import { priceLabel, sizesLabel } from './productUi';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, isAdding } = useAddToCart();
  const { id, name, imageUrl, options } = product;
  const productUrl = `/products/${id}`;
  const hasSizes = options.length > 1;

  return (
    <article className={`${cardClass} flex flex-col overflow-hidden`}>
      <Link
        viewTransition
        to={productUrl}
        className="block aspect-square"
        tabIndex={-1}
      >
        <ProductImage
          imageUrl={imageUrl}
          name={name}
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-extrabold">
            <Link viewTransition to={productUrl} className="hover:text-primary">
              {name}
              <span className="block font-semibold text-muted">
                {sizesLabel(options)}
              </span>
            </Link>
          </h3>
          <p className="shrink-0 text-xl font-extrabold tabular-nums">
            {priceLabel(options)}
          </p>
        </div>

        {hasSizes ? (
          <Link
            viewTransition
            to={productUrl}
            aria-label={`Choose a size of ${name}`}
            className={`${primaryButton} mt-5 w-full`}
          >
            Choose a size
          </Link>
        ) : (
          <button
            type="button"
            disabled={isAdding}
            onClick={() =>
              addToCart({ productOptionId: options[0].id, quantity: 1 })
            }
            className={`${primaryButton} mt-5 w-full`}
          >
            {isAdding ? 'Adding...' : 'Add to cart'}
          </button>
        )}
      </div>
    </article>
  );
}
