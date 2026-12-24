import type { ApiError } from '../../services/api';
import EmptyState from '../../ui/EmptyState';
import ErrorMessage from '../../ui/ErrorMessage';

type OrderErrorProps = {
  error: ApiError | null;
  onRetry: () => void;
};

export default function OrderError({ error, onRetry }: OrderErrorProps) {
  if (error?.status === 404)
    return (
      <EmptyState
        title="We could not find this order"
        message="The link may be old, or the order belongs to another account."
        linkTo="/orders"
        linkLabel="See my orders"
      />
    );

  return (
    <ErrorMessage
      message={error?.message ?? 'Please try again'}
      onRetry={onRetry}
    />
  );
}
