import { Link } from 'react-router-dom';

import { cardClass } from '../../../styles/classes';

type StatCardProps = {
  label: string;
  value: string | number;
  note: string;
  linkTo?: string;
};

export default function StatCard({
  label,
  value,
  note,
  linkTo,
}: StatCardProps) {
  const content = (
    <>
      <p className="font-semibold text-muted">{label}</p>
      <p className="mt-1 text-3xl font-extrabold tabular-nums">{value}</p>
      <p className="mt-1 text-sm text-muted">{note}</p>
    </>
  );

  if (!linkTo) return <div className={`${cardClass} p-5`}>{content}</div>;

  return (
    <Link
      viewTransition
      to={linkTo}
      className={`${cardClass} block p-5 transition-colors hover:border-primary`}
    >
      {content}
    </Link>
  );
}
