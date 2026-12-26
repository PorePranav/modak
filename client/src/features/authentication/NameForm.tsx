import { useState, type FormEvent } from 'react';

import { inputClass, labelClass, primaryButton } from '../../styles/classes';
import { useUpdateName } from './useUpdateName';

export default function NameForm() {
  const { updateName, isSaving } = useUpdateName();
  const [name, setName] = useState('');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateName(name);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="name" className={labelClass}>
          Name
        </label>
        <input
          type="text"
          id="name"
          autoComplete="name"
          autoFocus
          required
          minLength={2}
          maxLength={50}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={isSaving}
        className={`${primaryButton} w-full`}
      >
        {isSaving ? 'Saving...' : 'Continue'}
      </button>
    </form>
  );
}
