import { useSearchParams } from 'react-router-dom';

import ProductList from '../features/products/ProductList';
import PageLayout from '../styles/PageLayout';
import { pageTitleClass } from '../styles/classes';
import { readPage } from '../utils/pagination';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') ?? '';
  const page = readPage(searchParams.get('page'));

  function goToPage(next: number) {
    setSearchParams({
      ...(search && { search }),
      ...(next > 1 && { page: String(next) }),
    });
  }

  return (
    <PageLayout title="Products">
      <h1 className={`${pageTitleClass} wrap-break-word`}>
        {search ? `Results for "${search}"` : 'Our Products'}
      </h1>
      <p className="mt-1 mb-6 text-muted">All prices GST inclusive.</p>
      <ProductList search={search} page={page} onPageChange={goToPage} />
    </PageLayout>
  );
}
