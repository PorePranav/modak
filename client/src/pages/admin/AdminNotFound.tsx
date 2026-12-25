import AdminPage from '../../features/admin/AdminPage';
import EmptyState from '../../ui/EmptyState';

export default function AdminNotFound() {
  return (
    <AdminPage title="Page not found">
      <EmptyState
        title="We could not find this page"
        message="The link may be old or mistyped."
        linkTo="/admin/orders"
        linkLabel="Go to orders"
      />
    </AdminPage>
  );
}
