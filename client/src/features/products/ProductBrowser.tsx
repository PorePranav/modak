import { useRef } from 'react';
import { useSearchParams } from 'react-router-dom';

import ErrorMessage from '../../ui/ErrorMessage';
import { categories, readCategory } from './categories';
import { isInPriceRange, readPriceRange } from './priceRanges';
import ProductFilters from './ProductFilters';
import ProductGroups from './ProductGroups';
import ProductListSkeleton from './ProductListSkeleton';
import { useAllProducts } from './useAllProducts';

export default function ProductBrowser() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get('search') ?? '';
  const category = readCategory(searchParams.get('category'));
  const priceRange = readPriceRange(searchParams.get('price'));
  const { products, isPending, isPlaceholderData, error, refetch } =
    useAllProducts(search);
  const ref = useRef<HTMLDivElement>(null);

  const pricedProducts = products.filter((product) =>
    isInPriceRange(product, priceRange),
  );
  const groups = categories
    .map((category) => ({
      category,
      products: pricedProducts.filter(
        (product) => product.category === category,
      ),
    }))
    .filter(
      (group) =>
        group.category === category ||
        products.some((product) => product.category === group.category),
    );
  const shownGroups = groups.filter(
    (group) =>
      group.products.length > 0 && (!category || group.category === category),
  );

  function scrollToTop() {
    if (ref.current && ref.current.getBoundingClientRect().top < 0)
      ref.current.scrollIntoView();
  }

  if (isPending) return <ProductListSkeleton />;
  if (error) return <ErrorMessage message={error.message} onRetry={refetch} />;

  return (
    <div
      ref={ref}
      className="grid scroll-mt-24 items-start gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]"
    >
      <aside
        aria-label="Filter products"
        className="min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100svh-7rem)] lg:overflow-y-auto lg:rounded-3xl lg:border lg:border-border lg:bg-surface lg:p-3"
      >
        <ProductFilters
          total={pricedProducts.length}
          categoryCounts={groups.map(({ category, products }) => ({
            category,
            count: products.length,
          }))}
          category={category}
          priceRangeId={priceRange?.id}
          onSelect={scrollToTop}
        />
      </aside>
      <ProductGroups
        groups={shownGroups}
        search={search}
        isFiltered={Boolean(category || priceRange)}
        isUpdating={isPlaceholderData}
      />
    </div>
  );
}
