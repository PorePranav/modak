import { Link } from 'react-router-dom';

import { secondaryButton } from '../../styles/classes';
import type { ProductCategory } from '../../types/types';
import EmptyState from '../../ui/EmptyState';
import ErrorMessage from '../../ui/ErrorMessage';
import Pagination from '../../ui/Pagination';
import ProductCard from './ProductCard';
import ProductListSkeleton from './ProductListSkeleton';
import { useProducts } from './useProducts';

const PAGE_SIZE = 12;

type ProductListProps = {
  search?: string;
  category?: ProductCategory;
  page?: number;
  onPageChange?: (page: number) => void;
};

export default function ProductList({
  search = '',
  category,
  page = 1,
  onPageChange,
}: ProductListProps) {
  const { products, total, isPending, isPlaceholderData, error, refetch } =
    useProducts({ page, limit: PAGE_SIZE, search, category });
  const totalPages = Math.ceil(total / PAGE_SIZE);

  if (isPending) return <ProductListSkeleton />;
  if (error) return <ErrorMessage message={error.message} onRetry={refetch} />;

  if (products.length === 0 && total > 0)
    return (
      <EmptyState
        title="There is nothing on this page"
        message="Go back to the first page to see what we make."
        linkTo={
          search
            ? `/products?search=${encodeURIComponent(search)}`
            : category
              ? `/products?category=${category}`
              : '/products'
        }
        linkLabel="Go to the first page"
      />
    );

  if (products.length === 0 && search)
    return (
      <EmptyState
        title={`Nothing found for "${search}"`}
        message="Try another name, or look through everything we make."
        linkTo="/products"
        linkLabel="See our products"
      />
    );

  if (products.length === 0 && category)
    return (
      <EmptyState
        title="Nothing here right now"
        message="Look through everything else we make."
        linkTo="/products"
        linkLabel="See our products"
      />
    );

  if (products.length === 0)
    return (
      <EmptyState
        title="Nothing on sale right now"
        message="Please check back soon."
      />
    );

  return (
    <>
      <div
        aria-busy={isPlaceholderData}
        className={`grid gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${
          isPlaceholderData ? 'opacity-60' : ''
        }`}
      >
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {onPageChange ? (
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
          disabled={isPlaceholderData}
        />
      ) : (
        totalPages > 1 && (
          <div className="mt-8 text-center">
            <Link to="/products" viewTransition className={secondaryButton}>
              See all products
            </Link>
          </div>
        )
      )}
    </>
  );
}
