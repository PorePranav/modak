import { Link } from 'react-router-dom';

import type { ProductCategory } from '../../types/types';
import { categories, categoryLabels } from './categories';

type CategoryLinksProps = {
  selected?: ProductCategory;
};

export default function CategoryLinks({ selected }: CategoryLinksProps) {
  const links = [
    { label: 'All', to: '/products', isSelected: !selected },
    ...categories.map((category) => ({
      label: categoryLabels[category],
      to: `/products?category=${category}`,
      isSelected: category === selected,
    })),
  ];

  return (
    <nav aria-label="Product categories">
      <ul className="flex flex-wrap gap-2">
        {links.map(({ label, to, isSelected }) => (
          <li key={to}>
            <Link
              to={to}
              viewTransition
              aria-current={isSelected ? 'page' : undefined}
              className={`block rounded-full border px-4 py-2 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                isSelected
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-border bg-surface hover:border-primary hover:text-primary'
              }`}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
