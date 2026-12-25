import { useState, type FormEvent } from 'react';

import {
  cardClass,
  inputClass,
  labelClass,
  primaryButton,
} from '../../../styles/classes';
import PasswordInput from '../../../ui/PasswordInput';
import { useCreateOperator } from './useCreateOperator';

const emptyForm = { name: '', email: '', password: '' };

export default function AddOperatorForm() {
  const { createOperator, isCreating } = useCreateOperator();
  const [values, setValues] = useState(emptyForm);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    createOperator(values, { onSuccess: () => setValues(emptyForm) });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`${cardClass} space-y-4 p-5 sm:p-6`}
    >
      <h2 className="text-lg font-extrabold">Add operator</h2>
      <div className="space-y-1.5">
        <label htmlFor="name" className={labelClass}>
          Name
        </label>
        <input
          type="text"
          id="name"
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
        <label htmlFor="email" className={labelClass}>
          Email, used to log in
        </label>
        <input
          type="email"
          id="email"
          required
          autoComplete="off"
          value={values.email}
          onChange={(e) => setValues({ ...values, email: e.target.value })}
          className={inputClass}
        />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="password" className={labelClass}>
          Password (8 to 20 characters)
        </label>
        <PasswordInput
          id="password"
          required
          minLength={8}
          maxLength={20}
          autoComplete="new-password"
          value={values.password}
          onChange={(e) => setValues({ ...values, password: e.target.value })}
        />
      </div>
      <button type="submit" disabled={isCreating} className={primaryButton}>
        {isCreating ? 'Adding...' : 'Add operator'}
      </button>
    </form>
  );
}
