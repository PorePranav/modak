import { HiOutlineShoppingBag } from 'react-icons/hi2';
import { Link } from 'react-router-dom';

import { cardClass, primaryButton } from '../styles/classes';

type EmptyStateProps = {
  title: string;
  message: string;
  linkTo?: string;
  linkLabel?: string;
};

export default function EmptyState({
  title,
  message,
  linkTo,
  linkLabel,
}: EmptyStateProps) {
  return (
    <div className={`${cardClass} flex flex-col items-center p-10 text-center`}>
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-base">
        <HiOutlineShoppingBag
          className="h-11 w-11 text-primary"
          aria-hidden="true"
        />
      </div>
      <h2 className="mt-5 text-xl font-extrabold">{title}</h2>
      <p className="mt-2 max-w-sm text-muted">{message}</p>
      {linkTo && (
        <Link viewTransition to={linkTo} className={`${primaryButton} mt-6`}>
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
