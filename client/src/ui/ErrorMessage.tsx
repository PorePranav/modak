import { secondaryButton } from '../styles/classes';

type ErrorMessageProps = {
  message: string;
  onRetry?: () => void;
};

export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="rounded-3xl border border-danger/50 bg-surface p-8 text-center"
    >
      <p className="font-bold text-text">This page could not load</p>
      <p className="mt-1 text-text">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={() => onRetry()}
          className={`${secondaryButton} mt-5`}
        >
          Try again
        </button>
      )}
    </div>
  );
}
