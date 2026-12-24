import { useId, useState, type FormEvent, type KeyboardEvent } from 'react';
import { HiMagnifyingGlass } from 'react-icons/hi2';
import { useNavigate, useSearchParams } from 'react-router-dom';

import useDebounce from '../../hooks/useDebounce';
import useOutsideClick from '../../hooks/useOutsideClick';
import ProductImage from '../../ui/ProductImage';
import { priceLabel, sizesLabel } from './productUi';
import { searchProducts } from './searchProducts';
import { useProducts } from './useProducts';

const MAX_MATCHES = 6;

type SearchFormProps = {
  initialSearch: string;
};

function SearchForm({ initialSearch }: SearchFormProps) {
  const navigate = useNavigate();
  const listId = useId();
  const [search, setSearch] = useState(initialSearch);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const ref = useOutsideClick<HTMLDivElement>(close);

  const term = search.trim();
  const debouncedTerm = useDebounce(term);
  const { products } = useProducts(
    { page: 1, limit: MAX_MATCHES, search: debouncedTerm },
    isOpen && Boolean(debouncedTerm),
  );
  const matches =
    isOpen && term ? searchProducts(products, term).slice(0, MAX_MATCHES) : [];
  const hasMatches = matches.length > 0;

  function open() {
    setIsOpen(true);
    setActiveIndex(-1);
  }

  function close() {
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function goToMatch(index: number) {
    const { id } = matches[index];
    close();
    setSearch('');
    navigate(`/products/${id}`, {
      viewTransition: true,
    });
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (matches[activeIndex]) {
      goToMatch(activeIndex);
      return;
    }

    close();
    navigate(
      term ? `/products?search=${encodeURIComponent(term)}` : '/products',
      { viewTransition: true },
    );
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Escape' && hasMatches) {
      e.preventDefault();
      close();
    }

    if (e.key === 'Tab') close();

    if (!hasMatches) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((index) => (index + 1) % matches.length);
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((index) => (index <= 0 ? matches.length : index) - 1);
    }
  }

  return (
    <div ref={ref} className="relative text-text">
      <form role="search" onSubmit={handleSubmit}>
        <label className="flex h-12 items-center gap-3 rounded-2xl bg-surface px-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-on-primary">
          <HiMagnifyingGlass
            className="h-5 w-5 shrink-0 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            role="combobox"
            aria-label="Search for products"
            aria-autocomplete="list"
            aria-expanded={hasMatches}
            aria-controls={listId}
            aria-activedescendant={
              matches[activeIndex] && `${listId}-${activeIndex}`
            }
            autoComplete="off"
            placeholder="Search for products"
            maxLength={50}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              open();
            }}
            onClick={open}
            onKeyDown={handleKeyDown}
            className="w-full min-w-0 bg-transparent outline-none placeholder:text-muted"
          />
        </label>
      </form>

      {hasMatches && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Matching products"
          className="absolute inset-x-0 top-full z-50 mt-2 max-h-96 overflow-y-auto rounded-2xl border border-border bg-surface p-2 shadow-xl shadow-text/10"
        >
          {matches.map(({ id, name, imageUrl, options }, index) => (
            <li
              key={id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => goToMatch(index)}
              className={`flex cursor-pointer items-center gap-3 rounded-xl p-2 ${
                index === activeIndex ? 'bg-background text-primary' : ''
              }`}
            >
              <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                <ProductImage imageUrl={imageUrl} name="" sizes="48px" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{name}</span>
                <span className="block text-sm text-muted">
                  {sizesLabel(options)}
                </span>
              </span>
              <span className="font-bold tabular-nums">
                {priceLabel(options)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function SearchBar() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get('search') ?? '';

  return <SearchForm key={search} initialSearch={search} />;
}
