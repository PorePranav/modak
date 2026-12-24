import { useState, type FormEvent } from 'react';

import { cardClass, primaryButton } from '../../../styles/classes';
import type { AdminProduct } from '../../../types/adminTypes';
import { toProductPayload, toProductValues } from './productForm';
import ProductFields from './ProductFields';
import { useUpdateProduct } from './useUpdateProduct';

type EditProductFormProps = {
  product: AdminProduct;
};

export default function EditProductForm({ product }: EditProductFormProps) {
  const { updateProduct, isUpdating } = useUpdateProduct();
  const [values, setValues] = useState(() => toProductValues(product));

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateProduct({
      productId: product.id,
      newProductData: toProductPayload(values),
    });
  }

  return (
    <form onSubmit={handleSubmit} className={`${cardClass} p-5 sm:p-6`}>
      <ProductFields values={values} onChange={setValues} />
      <button
        type="submit"
        disabled={isUpdating}
        className={`${primaryButton} mt-5`}
      >
        {isUpdating ? 'Saving...' : 'Save product'}
      </button>
    </form>
  );
}
