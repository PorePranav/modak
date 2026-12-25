import PolicyLink from '../features/policies/PolicyLink';
import { policyLinks } from '../features/policies/policyLinks';
import StoreHours from '../features/store/StoreHours';
import { useStore } from '../features/store/useStore';
import type { Props } from '../types/types';
import {
  STORE_ADDRESS,
  STORE_EMAIL,
  STORE_MAP_URL,
  STORE_NAME,
  STORE_PHONE,
} from '../utils/store';

type PageLayoutProps = Props & {
  title?: string;
};

const linkClass =
  'font-semibold text-primary underline-offset-4 hover:underline';

const PageLayout = ({ children, title }: PageLayoutProps) => {
  const { store } = useStore();

  return (
    <div>
      <title>{title ? `${title} | ${STORE_NAME}` : STORE_NAME}</title>
      <main className="mx-auto min-h-[calc(100svh-8rem)] w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
      <footer className="mt-10 border-t border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted sm:flex-row sm:items-start sm:justify-between sm:px-6">
          <div>
            <p className="font-bold text-text">{STORE_NAME}</p>
            <p className="mt-1 max-w-md">{STORE_ADDRESS}</p>
            <p className="mt-1 min-h-5">
              <StoreHours />
            </p>
            <p className="mt-1">
              <a href={`tel:+91${STORE_PHONE}`} className={linkClass}>
                {STORE_PHONE}
              </a>
            </p>
            <p className="mt-1">
              <a href={`mailto:${STORE_EMAIL}`} className={linkClass}>
                {STORE_EMAIL}
              </a>
            </p>
            {store?.fssaiNumber && (
              <p className="mt-1">FSSAI Lic. No. {store.fssaiNumber}</p>
            )}
            <a
              href={STORE_MAP_URL}
              target="_blank"
              rel="noreferrer"
              className={`${linkClass} mt-2 inline-block`}
            >
              Find the outlet on Google Maps
            </a>
          </div>
          <nav aria-label="Policies">
            <ul className="space-y-1">
              {policyLinks.map(({ to }) => (
                <li key={to}>
                  <PolicyLink to={to} />
                </li>
              ))}
            </ul>
          </nav>
          <p>© 2026 {STORE_NAME}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default PageLayout;
