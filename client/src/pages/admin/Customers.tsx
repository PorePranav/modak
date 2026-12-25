import { Link, useSearchParams } from 'react-router-dom';

import AdminPage from '../../features/admin/AdminPage';
import AdminSkeleton from '../../features/admin/AdminSkeleton';
import {
  customerTypeFilters,
  readCustomerType,
} from '../../features/admin/customers/customerUi';
import CustomerRow from '../../features/admin/customers/CustomerRow';
import DueAges from '../../features/admin/customers/DueAges';
import { useCustomers } from '../../features/admin/customers/useCustomers';
import { primaryButton } from '../../styles/classes';
import ChipGroup from '../../ui/ChipGroup';
import EmptyState from '../../ui/EmptyState';
import ErrorMessage from '../../ui/ErrorMessage';
import LiveSearch from '../../ui/LiveSearch';
import Pagination from '../../ui/Pagination';
import { formatAmount } from '../../utils/currency';
import { readPage } from '../../utils/pagination';

const PAGE_SIZE = 20;

export default function Customers() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPage(searchParams.get('page'));
  const search = searchParams.get('search') ?? '';
  const show = searchParams.get('show') === 'DUE' ? 'DUE' : '';

  const type = readCustomerType(searchParams.get('type'));

  const {
    customers,
    total,
    dues,
    isPending,
    isPlaceholderData,
    error,
    refetch,
  } = useCustomers({ page, limit: PAGE_SIZE, search, show, type });

  function applyFilters(
    newFilters: { search?: string; show?: string; type?: string },
    newPage = 1,
    replace = false,
  ) {
    const filters = { search, show, type, ...newFilters };

    setSearchParams(
      {
        ...(filters.search && { search: filters.search }),
        ...(filters.show && { show: filters.show }),
        ...(filters.type && { type: filters.type }),
        ...(newPage > 1 && { page: String(newPage) }),
      },
      { replace },
    );
  }

  return (
    <AdminPage
      title="Customers"
      actions={
        <Link
          viewTransition
          to={`/admin/customers/new${type ? `?type=${type}` : ''}`}
          className={primaryButton}
        >
          Add customer
        </Link>
      }
    >
      <div className="mb-6 space-y-4">
        <LiveSearch
          search={search}
          onSearch={(newSearch) => applyFilters({ search: newSearch }, 1, true)}
          label="Search customers"
          placeholder="Name, mobile number or area"
        />
        <ChipGroup
          label="Customer type"
          value={type || 'ALL'}
          options={customerTypeFilters}
          onChange={(value) => applyFilters({ type: readCustomerType(value) })}
        />
        <ChipGroup
          label="Customers to show"
          value={show || 'ALL'}
          options={[
            { value: 'ALL', label: 'All customers' },
            {
              value: 'DUE',
              label: dues ? `Payment due (${dues.customers})` : 'Payment due',
            },
          ]}
          onChange={(value) =>
            applyFilters({ show: value === 'DUE' ? 'DUE' : '' })
          }
        />
      </div>

      {isPending ? (
        <AdminSkeleton />
      ) : error ? (
        <ErrorMessage message={error.message} onRetry={refetch} />
      ) : customers.length === 0 ? (
        <EmptyState
          title={show ? 'No payments due' : 'No customers found'}
          message={
            show
              ? 'No customer here owes money.'
              : 'Add a customer here, or they are saved when they order.'
          }
          linkTo={search || show || type ? '/admin/customers' : undefined}
          linkLabel="See all customers"
        />
      ) : (
        <>
          <p className="mb-3 text-muted" aria-live="polite">
            {total} {total === 1 ? 'customer' : 'customers'}
            {dues && Number(dues.amount) > 0 && (
              <>. {formatAmount(dues.amount)} due in all</>
            )}
          </p>
          {show && dues && Number(dues.amount) > 0 && (
            <DueAges ages={dues.ages} />
          )}
          <ul
            aria-busy={isPlaceholderData}
            className={`space-y-3 transition-opacity ${
              isPlaceholderData ? 'opacity-60' : ''
            }`}
          >
            {customers.map((customer) => (
              <CustomerRow key={customer.id} customer={customer} />
            ))}
          </ul>
          <Pagination
            page={page}
            totalPages={Math.ceil(total / PAGE_SIZE)}
            onPageChange={(newPage) => applyFilters({}, newPage)}
            disabled={isPlaceholderData}
          />
        </>
      )}
    </AdminPage>
  );
}
