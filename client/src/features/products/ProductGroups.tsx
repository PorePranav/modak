import type { Product, ProductCategory } from '../../types/types';
import EmptyState from '../../ui/EmptyState';
import { categoryLabels } from './categories';
import ProductCard from './ProductCard';
import { productGridClass } from './productUi';

type ProductGroup = {
  category: ProductCategory;
  products: Product[];
};

type ProductGroupsProps = {
  groups: ProductGroup[];
  search: string;
  isFiltered: boolean;
  isUpdating: boolean;
};

export default function ProductGroups({
  groups,
  search,
  isFiltered,
  isUpdating,
}: ProductGroupsProps) {
  if (groups.length === 0 && isFiltered)
    return (
      <EmptyState
        title="Nothing matches these filters"
        message="Try another type or price."
        linkTo={
          search
            ? `/products?search=${encodeURIComponent(search)}`
            : '/products'
        }
        linkLabel="Clear the filters"
      />
    );

  if (groups.length === 0 && search)
    return (
      <EmptyState
        title={`Nothing found for "${search}"`}
        message="Try another name, or look through everything we make."
        linkTo="/products"
        linkLabel="See our products"
      />
    );

  if (groups.length === 0)
    return (
      <EmptyState
        title="Nothing on sale right now"
        message="Please check back soon."
      />
    );

  return (
    <div
      aria-busy={isUpdating}
      className={`space-y-8 transition-opacity ${isUpdating ? 'opacity-60' : ''}`}
    >
      {groups.map(({ category, products }) => (
        <section key={category} aria-labelledby={`group-${category}`}>
          <h3
            id={`group-${category}`}
            className="mb-3 text-xl font-extrabold tracking-tight"
          >
            {categoryLabels[category]}
          </h3>
          <div className={productGridClass}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
