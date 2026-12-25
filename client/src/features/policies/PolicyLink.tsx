import { Link } from 'react-router-dom';

import type { Props } from '../../types/types';
import { policyLinks } from './policyLinks';

type PolicyLinkProps = Partial<Props> & {
  to: (typeof policyLinks)[number]['to'];
  newTab?: boolean;
};

export default function PolicyLink({
  to,
  newTab = false,
  children,
}: PolicyLinkProps) {
  return (
    <Link
      viewTransition
      to={to}
      target={newTab ? '_blank' : undefined}
      className="font-semibold text-primary underline-offset-4 hover:underline"
    >
      {children ?? policyLinks.find((link) => link.to === to)?.label}
    </Link>
  );
}
