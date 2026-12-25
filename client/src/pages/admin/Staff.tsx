import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import AddOperatorForm from '../../features/admin/staff/AddOperatorForm';
import OperatorRow from '../../features/admin/staff/OperatorRow';
import { useOperators } from '../../features/admin/staff/useOperators';
import { cardClass } from '../../styles/classes';
import ErrorMessage from '../../ui/ErrorMessage';

export default function Staff() {
  const { operators, isPending, error, refetch } = useOperators();

  return (
    <AdminPage title="Staff">
      {isPending ? (
        <AdminSkeleton rows={2} />
      ) : error || !operators ? (
        <ErrorMessage
          message={error?.message ?? 'Please try again'}
          onRetry={refetch}
        />
      ) : (
        <div className="max-w-3xl space-y-4">
          <section className={`${cardClass} p-5 sm:p-6`}>
            <h2 className="text-lg font-extrabold">Operators</h2>
            <p className="mt-1 text-muted">
              Operators can add and edit orders, record payments, and use the
              prep list, dispatch and customers. They cannot see products,
              reports, store settings or staff.
            </p>
            {operators.length === 0 ? (
              <p className="mt-4 text-muted">No operators yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {operators.map((operator) => (
                  <OperatorRow key={operator.id} operator={operator} />
                ))}
              </ul>
            )}
          </section>
          <AddOperatorForm />
        </div>
      )}
    </AdminPage>
  );
}
