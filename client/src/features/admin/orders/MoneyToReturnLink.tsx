import { Link } from 'react-router-dom';

import { useAdminOrders } from './useAdminOrders';

export default function MoneyToReturnLink() {
  const { total } = useAdminOrders({ page: 1, limit: 1, payment: 'RETURN' });

  if (total === 0) return null;

  return (
    <Link
      viewTransition
      to="/admin/orders?payment=RETURN"
      className="mb-4 inline-block font-bold text-primary underline-offset-4 hover:underline"
    >
      Money to return on {total} {total === 1 ? 'order' : 'orders'}
    </Link>
  );
}
