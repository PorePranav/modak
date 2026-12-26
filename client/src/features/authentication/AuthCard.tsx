import type { ReactNode } from 'react';

import PageLayout from '../../styles/PageLayout';
import { cardClass } from '../../styles/classes';
import Logo from '../../ui/Logo';

type AuthCardProps = {
  title: string;
  message?: string;
  children: ReactNode;
  footer?: ReactNode;
};

export default function AuthCard({
  title,
  message,
  children,
  footer,
}: AuthCardProps) {
  return (
    <PageLayout title={title}>
      <div className={`${cardClass} mx-auto w-full max-w-md p-6 sm:p-8`}>
        <div className="flex justify-center">
          <Logo className="h-28" />
        </div>
        <h1 className="mt-5 text-center text-2xl font-extrabold tracking-tight">
          {title}
        </h1>
        {message && <p className="mt-2 text-center text-muted">{message}</p>}
        <div className="mt-6">{children}</div>
        {footer && <p className="mt-6 text-center text-muted">{footer}</p>}
      </div>
    </PageLayout>
  );
}
