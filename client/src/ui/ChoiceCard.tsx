import type { ReactNode } from 'react';

type ChoiceCardProps = {
  name: string;
  checked: boolean;
  onSelect: () => void;
  title: string;
  children?: ReactNode;
};

export default function ChoiceCard({
  name,
  checked,
  onSelect,
  title,
  children,
}: ChoiceCardProps) {
  return (
    <label
      className={`flex gap-3 rounded-2xl border p-4 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${
        checked
          ? 'border-primary bg-background'
          : 'border-border hover:border-primary/50'
      }`}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onSelect}
        className="mt-1 h-4 w-4 shrink-0 accent-primary outline-none"
      />
      <span className="min-w-0">
        <span className="block font-bold">{title}</span>
        {children && (
          <span className="mt-0.5 block text-sm text-muted">{children}</span>
        )}
      </span>
    </label>
  );
}
