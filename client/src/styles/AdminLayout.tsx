import {
  HiOutlineBuildingStorefront,
  HiOutlineCake,
  HiOutlineChartBar,
  HiOutlineClipboardDocumentCheck,
  HiOutlineClipboardDocumentList,
  HiOutlineHome,
  HiOutlineIdentification,
  HiOutlineTruck,
  HiOutlineUsers,
} from 'react-icons/hi2';
import {
  Link,
  Navigate,
  NavLink,
  Outlet,
  ScrollRestoration,
  useLocation,
} from 'react-router-dom';

import { useLogout } from '../features/authentication/useLogout';
import { useUser } from '../features/authentication/useUser';
import ErrorMessage from '../ui/ErrorMessage';
import Logo from '../ui/Logo';
import NavigationProgress from '../ui/NavigationProgress';
import { getStaffHome, isStaff } from '../utils/roles';

const adminLinks = [
  { to: '/admin', label: 'Dashboard', Icon: HiOutlineHome, adminOnly: true },
  {
    to: '/admin/orders',
    label: 'Orders',
    Icon: HiOutlineClipboardDocumentList,
  },
  {
    to: '/admin/prep',
    label: 'Prep List',
    Icon: HiOutlineClipboardDocumentCheck,
  },
  { to: '/admin/dispatch', label: 'Dispatch', Icon: HiOutlineTruck },
  { to: '/admin/customers', label: 'Customers', Icon: HiOutlineUsers },
  {
    to: '/admin/products',
    label: 'Products',
    Icon: HiOutlineCake,
    adminOnly: true,
  },
  {
    to: '/admin/reports',
    label: 'Reports',
    Icon: HiOutlineChartBar,
    adminOnly: true,
  },
  {
    to: '/admin/store',
    label: 'Store',
    Icon: HiOutlineBuildingStorefront,
    adminOnly: true,
  },
  {
    to: '/admin/staff',
    label: 'Staff',
    Icon: HiOutlineIdentification,
    adminOnly: true,
  },
];

const topBarLinkClass =
  'rounded-xl px-2 py-2 font-bold whitespace-nowrap sm:px-3 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-on-primary';

export default function AdminLayout() {
  const { user, isPending, error, refetch } = useUser();
  const { logout, isPending: isLoggingOut } = useLogout();
  const { pathname, search } = useLocation();

  if (isPending) return <NavigationProgress />;

  if (error)
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <ErrorMessage message={error.message} onRetry={refetch} />
      </main>
    );

  if (!user)
    return (
      <Navigate to="/login" replace state={{ from: `${pathname}${search}` }} />
    );

  if (!isStaff(user)) return <Navigate to="/" replace />;

  const isAdmin = user.role === 'ADMIN';
  const links = adminLinks.filter(({ adminOnly }) => isAdmin || !adminOnly);
  const isAdminOnlyPage = adminLinks.some(
    ({ to, adminOnly }) =>
      adminOnly &&
      (pathname.replace(/\/$/, '') === to ||
        (to !== '/admin' && pathname.startsWith(`${to}/`))),
  );

  if (!isAdmin && isAdminOnlyPage)
    return <Navigate to={getStaffHome(user)} replace />;

  return (
    <>
      <NavigationProgress />
      <header className="sticky top-0 z-40 bg-primary text-on-primary print:hidden">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Link
            viewTransition
            to={getStaffHome(user)}
            className="flex items-center gap-3 text-lg font-extrabold"
          >
            <Logo alt="" className="h-12 rounded-lg" />
            {isAdmin ? 'Admin' : (user.name?.split(' ')[0] ?? 'Operator')}
          </Link>
          <div className="ml-auto flex items-center">
            {isAdmin && (
              <Link viewTransition to="/" className={topBarLinkClass}>
                View Website
              </Link>
            )}
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={() => logout()}
              className={topBarLinkClass}
            >
              {isLoggingOut ? 'Logging out...' : 'Log Out'}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl lg:grid lg:grid-cols-[13rem_1fr] print:block">
        <nav
          aria-label={isAdmin ? 'Admin' : 'Operator'}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface print:hidden lg:sticky lg:inset-auto lg:top-16 lg:h-[calc(100svh-4rem)] lg:self-start lg:border-t-0 lg:border-r"
        >
          <ul className="flex overflow-x-auto lg:flex-col lg:gap-1 lg:p-4">
            {links.map(({ to, label, Icon }) => (
              <li key={to} className="min-w-17 flex-1 lg:flex-none">
                <NavLink
                  viewTransition
                  to={to}
                  end={to === '/admin'}
                  className={({ isActive }) =>
                    `flex flex-col items-center gap-1 px-0.5 py-2 text-center text-[0.65rem] font-bold transition-colors hover:text-primary lg:flex-row lg:gap-3 lg:rounded-xl lg:px-3 sm:text-xs lg:py-2.5 lg:text-[1rem] ${
                      isActive ? 'text-primary lg:bg-background' : ''
                    }`
                  }
                >
                  <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <main className="min-w-0 px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pb-12 print:p-0">
          <Outlet />
        </main>
      </div>
      <ScrollRestoration />
    </>
  );
}
