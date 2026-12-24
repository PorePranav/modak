import { useParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import AddOptionForm from '../../features/admin/products/AddOptionForm';
import EditOptionRow from '../../features/admin/products/EditOptionRow';
import EditProductForm from '../../features/admin/products/EditProductForm';
import { useAdminProduct } from '../../features/admin/products/useAdminProduct';
import { cardClass } from '../../styles/classes';
import ErrorMessage from '../../ui/ErrorMessage';

export default function EditProduct() {
  const { productId = '' } = useParams();
  const { product, isPending, error, refetch } = useAdminProduct(productId);

  if (isPending)
    return (
      <AdminPage title="Edit product">
        <AdminSkeleton rows={2} />
      </AdminPage>
    );

  if (error || !product)
    return (
      <AdminPage title="Edit product">
        <ErrorMessage
          message={error?.message ?? 'Please try again'}
          onRetry={refetch}
        />
      </AdminPage>
    );

  return (
    <AdminPage title={product.name}>
      <div key={product.id} className="max-w-3xl space-y-4">
        <EditProductForm product={product} />
        <section className={`${cardClass} p-5 sm:p-6`}>
          <h2 className="text-lg font-extrabold">Sizes</h2>
          <p className="mt-1 text-sm text-muted">
            New prices apply to new orders. Orders already placed keep their
            price.
          </p>
          <ul className="mt-2 divide-y divide-border">
            {product.options.map((option) => (
              <EditOptionRow key={option.id} option={option} />
            ))}
          </ul>
          <AddOptionForm productId={product.id} />
        </section>
      </div>
    </AdminPage>
  );
}
