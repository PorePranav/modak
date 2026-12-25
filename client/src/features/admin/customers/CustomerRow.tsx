import { Link } from 'react-router-dom';

import { cardClass } from '../../../styles/classes';
import type { Customer } from '../../../types/adminTypes';
import BalanceLabel from '../../../ui/BalanceLabel';
import { formatAmount } from '../../../utils/currency';
import { formatDate } from '../../../utils/dates';
import WholesaleBadge from './WholesaleBadge';

type CustomerRowProps = {
  customer: Customer;
};

export default function CustomerRow({ customer }: CustomerRowProps) {
  const { id, name, phone, area, orderCount, totalSpent, oldestDueDate } =
    customer;

  return (
    <li>
      <Link
        viewTransition
        to={`/admin/customers/${id}`}
        className={`${cardClass} flex flex-wrap items-start justify-between gap-x-6 gap-y-2 p-5 transition-colors hover:border-primary`}
      >
        <div className="min-w-0">
          <h2 className="font-extrabold wrap-break-word">
            {name} <WholesaleBadge type={customer.type} />
          </h2>
          <p className="text-sm text-muted">
            {[phone, area].filter(Boolean).join(', ')}
          </p>
          {customer.type === 'WHOLESALE' && (
            <p className="text-sm text-muted">
              {Number(customer.discountPercent)}% discount
            </p>
          )}
        </div>
        <div className="sm:text-right">
          <p>
            {orderCount} {orderCount === 1 ? 'order' : 'orders'},{' '}
            {formatAmount(totalSpent)}
          </p>
          {oldestDueDate && (
            <p>
              <BalanceLabel balance={customer.amountDue} />
              <span className="text-sm text-muted">
                {' '}
                since {formatDate(oldestDueDate)}
              </span>
            </p>
          )}
        </div>
      </Link>
    </li>
  );
}
