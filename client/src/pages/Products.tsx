import { useSearchParams } from 'react-router-dom';

import ProductBrowser from '../features/products/ProductBrowser';
import PageLayout from '../styles/PageLayout';
import { pageTitleClass } from '../styles/classes';

export default function Products() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get('search') ?? '';

  return (
    <PageLayout title="Products">
      <h1 className={`${pageTitleClass} wrap-break-word`}>
        {search ? `Results for "${search}"` : 'Our Products'}
      </h1>
      <p className="mt-1 mb-6 text-muted">All prices GST inclusive.</p>
      <ProductBrowser />
    </PageLayout>
  );
}
