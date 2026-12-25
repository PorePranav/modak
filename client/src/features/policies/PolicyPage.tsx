import type { Props } from '../../types/types';
import PageLayout from '../../styles/PageLayout';
import { cardClass, pageTitleClass } from '../../styles/classes';

const LAST_UPDATED = '26 Dec 2026';

type PolicyPageProps = Props & {
  title: string;
};

export default function PolicyPage({ title, children }: PolicyPageProps) {
  return (
    <PageLayout title={title}>
      <article className="mx-auto max-w-3xl">
        <h1 className={pageTitleClass}>{title}</h1>
        <p className="mt-2 text-sm text-muted">Last updated {LAST_UPDATED}</p>
        <div className={`${cardClass} mt-6 space-y-8 p-5 sm:p-8`}>
          {children}
        </div>
      </article>
    </PageLayout>
  );
}
