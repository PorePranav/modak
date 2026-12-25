import type { ReactNode } from 'react';

import { pageTitleClass } from '../../styles/classes';
import { useUser } from '../authentication/useUser';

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
  const { user } = useUser();
  const siteName = user?.role === 'OPERATOR' ? 'Operator' : 'Admin';

  return (
    <>
      <title>{`${title} | ${siteName}`}</title>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className={pageTitleClass}>{title}</h1>
        {actions}
      </div>
      {children}
    </>
  );
}
