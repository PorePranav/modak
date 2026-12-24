import PageLayout from '../styles/PageLayout';
import ErrorMessage from './ErrorMessage';

export default function AppError() {
  return (
    <PageLayout title="Something went wrong">
      <ErrorMessage
        message="Something went wrong on our side. Your cart is saved."
        onRetry={() => window.location.reload()}
      />
    </PageLayout>
  );
}
