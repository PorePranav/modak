import { useState, type FormEvent } from 'react';

import { secondaryButton } from '../../../styles/classes';
import OptionFields from './OptionFields';
import { emptyOption, toOptionPayload } from './productForm';
import { useAddProductOption } from './useAddProductOption';

type AddOptionFormProps = {
  productId: string;
  onClose?: () => void;
};

export default function AddOptionForm({
  productId,
  onClose,
}: AddOptionFormProps) {
  const { addProductOption, isAdding } = useAddProductOption();
  const [values, setValues] = useState(emptyOption);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    addProductOption(
      { productId, newOption: toOptionPayload(values) },
      {
        onSuccess: () => {
          setValues(emptyOption);
          onClose?.();
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="border-t border-border pt-5">
      <h3 className="mb-3 font-extrabold">Add a size</h3>
      <OptionFields values={values} onChange={setValues} />
      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={isAdding} className={secondaryButton}>
          {isAdding ? 'Adding...' : 'Add size'}
        </button>
        {onClose && (
          <button
            type="button"
            disabled={isAdding}
            onClick={onClose}
            className={secondaryButton}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
