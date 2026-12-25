import { Link, useSearchParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import AdminProductRow from '../../features/admin/products/AdminProductRow';
import ProductFilterBar, {
  type ProductFilterValues,
} from '../../features/admin/products/ProductFilterBar';
import { useAdminProducts } from '../../features/admin/products/useAdminProducts';
import { primaryButton } from '../../styles/classes';
import EmptyState from '../../ui/EmptyState';
import ErrorMessage from '../../ui/ErrorMessage';
import Pagination from '../../ui/Pagination';
import { readPage } from '../../utils/pagination';

const PAGE_SIZE = 20;

export default function AdminProducts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPage(searchParams.get('page'));
  const filters: ProductFilterValues = {
    search: searchParams.get('search') ?? '',
    category: searchParams.get('category') ?? '',
    show: searchParams.get('show') ?? '',
  };
  const hasFilters = Object.values(filters).some(Boolean);

  const { products, total, isPending, isPlaceholderData, error, refetch } =
    useAdminProducts({ page, limit: PAGE_SIZE, ...filters });

  function applyFilters(
    newFilters: Partial<ProductFilterValues>,
    newPage = 1,
    replace = false,
  ) {
    const { search, category, show } = { ...filters, ...newFilters };

    setSearchParams(
      {
        ...(search && { search }),
        ...(category && { category }),
        ...(show && { show }),
        ...(newPage > 1 && { page: String(newPage) }),
      },
      { replace },
    );
  }

  return (
    <AdminPage
      title="Products"
      actions={
        <Link viewTransition to="/admin/products/new" className={primaryButton}>
          Add product
        </Link>
      }
    >
      <ProductFilterBar
        filters={filters}
        onChange={(newFilters) => applyFilters(newFilters)}
        onSearch={(search) => applyFilters({ search }, 1, true)}
        onClear={() => setSearchParams({})}
      />

      {isPending ? (
        <AdminSkeleton rows={3} />
      ) : error ? (
        <ErrorMessage message={error.message} onRetry={refetch} />
      ) : products.length === 0 && (hasFilters || total > 0) ? (
        <EmptyState
          title="No products found"
          message={
            total > 0
              ? 'There are no products on this page. Go back to the first page.'
              : 'Try another name or other filters.'
          }
          linkTo="/admin/products"
          linkLabel="See all products"
        />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products here"
          message="Add a product to start selling."
          linkTo="/admin/products/new"
          linkLabel="Add product"
        />
      ) : (
        <>
          <p className="mb-3 text-muted" aria-live="polite">
            {total} {total === 1 ? 'product' : 'products'}
          </p>
          <ul
            aria-busy={isPlaceholderData}
            className={`space-y-3 transition-opacity ${
              isPlaceholderData ? 'opacity-60' : ''
            }`}
          >
            {products.map((product) => (
              <AdminProductRow key={product.id} product={product} />
            ))}
          </ul>
          <Pagination
            page={page}
            totalPages={Math.ceil(total / PAGE_SIZE)}
            onPageChange={(newPage) => applyFilters({}, newPage)}
            disabled={isPlaceholderData}
          />
        </>
      )}
    </AdminPage>
  );
}
