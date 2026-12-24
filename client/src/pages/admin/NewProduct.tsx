import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import OptionFields from '../../features/admin/products/OptionFields';
import {
  emptyOption,
  emptyProduct,
  toOptionPayload,
  toProductPayload,
} from '../../features/admin/products/productForm';
import ProductFields from '../../features/admin/products/ProductFields';
import { useCreateProduct } from '../../features/admin/products/useCreateProduct';
import {
  cardClass,
  primaryButton,
  secondaryButton,
} from '../../styles/classes';

export default function NewProduct() {
  const navigate = useNavigate();
  const { createProduct, isCreating } = useCreateProduct();
  const [product, setProduct] = useState(emptyProduct);
  const [options, setOptions] = useState([emptyOption]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    createProduct(
      { ...toProductPayload(product), options: options.map(toOptionPayload) },
      {
        onSuccess: () => navigate('/admin/products', { viewTransition: true }),
      },
    );
  }

  return (
    <AdminPage title="Add product">
      <form onSubmit={handleSubmit} className="max-w-3xl space-y-4">
        <section className={`${cardClass} p-5 sm:p-6`}>
          <ProductFields values={product} onChange={setProduct} />
        </section>

        <section className={`${cardClass} p-5 sm:p-6`}>
          <h2 className="text-lg font-extrabold">Sizes</h2>
          <p className="mt-1 text-sm text-muted">
            You can change the name and price later, but not the amount or unit.
          </p>
          <ul className="mt-4 space-y-5">
            {options.map((option, i) => (
              <li key={i}>
                <OptionFields
                  values={option}
                  onChange={(newOption) =>
                    setOptions(
                      options.map((o, index) => (index === i ? newOption : o)),
                    )
                  }
                />
                {options.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setOptions(options.filter((_, index) => index !== i))
                    }
                    className="mt-1 py-2 font-bold text-primary underline-offset-4 hover:underline"
                  >
                    Remove this size
                  </button>
                )}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setOptions([...options, emptyOption])}
            className={`${secondaryButton} mt-4`}
          >
            Add another size
          </button>
        </section>

        <button type="submit" disabled={isCreating} className={primaryButton}>
          {isCreating ? 'Adding...' : 'Add product'}
        </button>
      </form>
    </AdminPage>
  );
}
