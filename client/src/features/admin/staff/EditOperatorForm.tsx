import { useState, type FormEvent } from 'react';

import { inputClass, labelClass, primaryButton } from '../../../styles/classes';
import type { Operator } from '../../../types/adminTypes';
import { useUpdateOperator } from './useUpdateOperator';

type EditOperatorFormProps = {
  operator: Operator;
  onCloseModal?: () => void;
};

export default function EditOperatorForm({
  operator,
  onCloseModal,
}: EditOperatorFormProps) {
  const { updateOperator, isUpdating } = useUpdateOperator();
  const [values, setValues] = useState({
    name: operator.name,
    email: operator.email,
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateOperator(
      { operatorId: operator.id, newOperatorData: values },
      { onSuccess: onCloseModal },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2 pr-10">
        <h2 className="text-2xl font-extrabold tracking-tight">
          Edit {operator.name}
        </h2>
        <p className="text-muted">
          Login codes go to this email. If you change it, they are logged out
          everywhere.
        </p>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="operatorName" className={labelClass}>
          Name
        </label>
        <input
          type="text"
          id="operatorName"
          required
          minLength={2}
          maxLength={50}
          autoComplete="off"
          value={values.name}
          onChange={(e) => setValues({ ...values, name: e.target.value })}
          className={inputClass}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="operatorEmail" className={labelClass}>
          Email
        </label>
        <input
          type="email"
          id="operatorEmail"
          required
          autoComplete="off"
          value={values.email}
          onChange={(e) => setValues({ ...values, email: e.target.value })}
          className={inputClass}
        />
      </div>
      <button type="submit" disabled={isUpdating} className={primaryButton}>
        {isUpdating ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
}
