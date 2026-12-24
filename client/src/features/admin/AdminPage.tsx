import type { ReactNode } from 'react';

import { pageTitleClass } from '../../styles/classes';

type AdminPageProps = {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
};

export default function AdminPage({
  title,
  actions,
  children,
}: AdminPageProps) {
  return (
    <>
      <title>{`${title} | Admin`}</title>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className={pageTitleClass}>{title}</h1>
        {actions}
      </div>
      {children}
    </>
  );
}
