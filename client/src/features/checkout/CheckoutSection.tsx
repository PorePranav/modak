import type { ReactNode } from 'react';

import { cardClass } from '../../styles/classes';

type CheckoutSectionProps = {
  title: string;
  id?: string;
  children: ReactNode;
};

export default function CheckoutSection({
  title,
  id,
  children,
}: CheckoutSectionProps) {
  return (
    <section id={id} className={`${cardClass} scroll-mt-24 p-5 sm:p-6`}>
      <h2 className="mb-4 text-lg font-extrabold">{title}</h2>
      {children}
    </section>
  );
}
