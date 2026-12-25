import { Link } from 'react-router-dom';

import { cardClass, primaryButton } from '../../styles/classes';
import type { Product } from '../../types/types';
import ProductImage from '../../ui/ProductImage';
import { useAddToCart } from '../cart/useAddToCart';
import { priceLabel, sizesLabel } from './productUi';

type ProductCardProps = {
  product: Product;
};

const buttonClass = `${primaryButton} mx-3 mt-3 mb-3 px-2 py-2 text-sm`;

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, isAdding } = useAddToCart();
  const { id, name, marathiName, imageUrl, options } = product;
  const productUrl = `/products/${id}`;
  const hasSizes = options.length > 1;

  return (
    <article
      className={`${cardClass} row-span-6 mb-4 grid grid-rows-subgrid overflow-hidden`}
    >
      <Link
        viewTransition
        to={productUrl}
        className="block aspect-square"
        tabIndex={-1}
      >
        <ProductImage
          imageUrl={imageUrl}
          name={name}
          sizes="(min-width: 640px) 240px, 50vw"
        />
      </Link>

      <h4 className="px-3 pt-3 leading-snug font-extrabold wrap-break-word">
        <Link viewTransition to={productUrl} className="hover:text-primary">
          {name}
        </Link>
      </h4>
      <p lang="mr" className="px-3 text-sm font-semibold">
        {marathiName}
      </p>
      <p className="px-3 text-sm text-muted">{sizesLabel(options)}</p>
      <p className="px-3 pt-1 text-lg font-extrabold tabular-nums">
        {priceLabel(options)}
      </p>

      {hasSizes ? (
        <Link
          viewTransition
          to={productUrl}
          aria-label={`Choose a size of ${name}`}
          className={buttonClass}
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
          className={buttonClass}
        >
          {isAdding ? 'Adding...' : 'Add to cart'}
        </button>
      )}
    </article>
  );
}
