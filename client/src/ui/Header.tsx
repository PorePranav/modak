import { useCallback, useEffect, useState } from 'react';
import {
  HiChevronDown,
  HiOutlineShoppingCart,
  HiOutlineUser,
} from 'react-icons/hi2';
import { Link, NavLink, useLocation } from 'react-router-dom';

import { useLogout } from '../features/authentication/useLogout';
import { useUser } from '../features/authentication/useUser';
import { useCart } from '../features/cart/useCart';
import SearchBar from '../features/products/SearchBar';
import useOutsideClick from '../hooks/useOutsideClick';
import type { User } from '../types/types';
import { isStaff } from '../utils/roles';
import Logo from './Logo';

const accountLinks = {
  CUSTOMER: [
    { to: '/orders', label: 'My orders' },
    { to: '/addresses', label: 'Addresses' },
  ],
  OPERATOR: [{ to: '/admin/orders', label: 'Staff Site' }],
  ADMIN: [{ to: '/admin', label: 'Admin Site' }],
};

const tabs = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
];

const headerItemClass =
  'inline-flex h-12 shrink-0 items-center gap-1.5 rounded-2xl px-4 font-bold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-primary';

const outlineItemClass = `${headerItemClass} border border-on-primary/40 text-on-primary`;

const menuItemClass =
  'block w-full rounded-xl px-3 py-2.5 text-left font-semibold transition-colors hover:bg-background hover:text-primary';

type AccountMenuProps = {
  user: User;
};

function AccountMenu({ user }: AccountMenuProps) {
  const { logout, isPending } = useLogout();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useOutsideClick<HTMLDivElement>(close);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Your account"
        className={outlineItemClass}
      >
        <HiOutlineUser className="h-6 w-6" aria-hidden="true" />
        <span className="hidden max-w-20 truncate sm:inline">
          {user.name?.split(' ')[0] ?? 'Account'}
        </span>
        <HiChevronDown
          className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul className="absolute right-0 z-50 mt-2 w-48 rounded-2xl border border-border bg-surface p-2 text-text shadow-xl shadow-text/10">
          {accountLinks[user.role].map(({ to, label }) => (
            <li key={to}>
              <NavLink
                viewTransition
                to={to}
                onClick={close}
                className={({ isActive }) =>
                  `${menuItemClass} ${isActive ? 'text-primary' : ''}`
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
          <li>
            <button
              type="button"
              disabled={isPending}
              onClick={() => logout()}
              className={menuItemClass}
            >
              {isPending ? 'Logging out...' : 'Log Out'}
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}

const Header: React.FC = () => {
  const { user, isPending } = useUser();
  const { itemCount } = useCart();
  const { pathname } = useLocation();

  return (
    <>
      <header className="sticky top-0 z-40 bg-primary text-on-primary">
        <div className="mx-auto flex h-20 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
          <div className="flex flex-1">
            <Link
              viewTransition
              to="/"
              className="flex shrink-0 items-center gap-3"
            >
              <Logo className="h-16 rounded-lg" />
              <span
                aria-hidden="true"
                className="hidden w-min text-xl leading-tight font-extrabold sm:block"
              >
                <span className="whitespace-nowrap">Gokhale Bandhu</span>{' '}
              </span>
            </Link>
          </div>

          <div className="hidden w-102 min-w-0 lg:block">
            <SearchBar />
          </div>

          <div className="flex flex-1 items-center justify-end gap-3">
            {user ? (
              <AccountMenu user={user} />
            ) : isPending ? (
              <span
                aria-hidden="true"
                className="h-12 w-20 shrink-0 rounded-2xl border border-on-primary/40 motion-safe:animate-pulse sm:w-28"
              />
            ) : (
              pathname !== '/login' && (
                <Link viewTransition to="/login" className={outlineItemClass}>
                  <HiOutlineUser className="h-6 w-6" aria-hidden="true" />
                  Log in
                </Link>
              )
            )}

            {!isStaff(user) && (
              <Link
                viewTransition
                to="/cart"
                aria-label={`Cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
                className={`${headerItemClass} bg-surface text-primary`}
              >
                <span className="relative">
                  <HiOutlineShoppingCart
                    className="h-6 w-6"
                    aria-hidden="true"
                  />
                  {itemCount > 0 && (
                    <span className="absolute -right-2.5 -top-2 min-w-5 rounded-full bg-primary px-1 text-center text-xs font-bold leading-5 text-on-primary">
                      {itemCount}
                    </span>
                  )}
                </span>
                <span className="ml-2 hidden sm:inline">Cart</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="bg-primary px-4 pb-4 sm:px-6 lg:hidden">
        <SearchBar />
      </div>

      <nav aria-label="Main" className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl gap-6 px-4 sm:px-6">
          {tabs.map(({ to, label }) => (
            <NavLink
              viewTransition
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `border-b-3 py-3 font-bold transition-colors hover:text-primary ${
                  isActive
                    ? 'border-primary text-primary'
                    : 'border-transparent'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
};

export default Header;
