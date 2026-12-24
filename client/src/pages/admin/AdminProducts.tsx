import { Link, useSearchParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import AdminProductRow from '../../features/admin/products/AdminProductRow';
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
  const { products, total, isPending, isPlaceholderData, error, refetch } =
    useAdminProducts({ page, limit: PAGE_SIZE });

  return (
    <AdminPage
      title="Products"
      actions={
        <Link viewTransition to="/admin/products/new" className={primaryButton}>
          Add product
        </Link>
      }
    >
      {isPending ? (
        <AdminSkeleton rows={3} />
      ) : error ? (
        <ErrorMessage message={error.message} onRetry={refetch} />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products here"
          message="Add a product to start selling."
          linkTo="/admin/products/new"
          linkLabel="Add product"
        />
      ) : (
        <>
          <ul className="space-y-3">
            {products.map((product) => (
              <AdminProductRow key={product.id} product={product} />
            ))}
          </ul>
          <Pagination
            page={page}
            totalPages={Math.ceil(total / PAGE_SIZE)}
            onPageChange={(newPage) =>
              setSearchParams(newPage > 1 ? { page: String(newPage) } : {})
            }
            disabled={isPlaceholderData}
          />
        </>
      )}
    </AdminPage>
  );
}
