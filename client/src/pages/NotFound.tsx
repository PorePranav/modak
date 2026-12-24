import PageLayout from '../styles/PageLayout';
import EmptyState from '../ui/EmptyState';

export default function NotFound() {
  return (
    <PageLayout title="Page not found">
      <EmptyState
        title="We could not find this page"
        message="The link may be old or mistyped."
        linkTo="/"
        linkLabel="Go to the home page"
      />
    </PageLayout>
  );
}
