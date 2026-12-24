import type { Props } from '../types/types';
import {
  MAX_DELIVERY_DISTANCE_KM,
  STORE_ADDRESS,
  STORE_EMAIL,
  STORE_HOURS,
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
            <p className="mt-1">Open {STORE_HOURS}</p>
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
            <p className="mt-1">
              Pickup from our outlet, or delivery within{' '}
              {MAX_DELIVERY_DISTANCE_KM} km.
            </p>
            <a
              href={STORE_MAP_URL}
              target="_blank"
              rel="noreferrer"
              className={`${linkClass} mt-2 inline-block`}
            >
              Find the outlet on Google Maps
            </a>
          </div>
          <p>© 2026 {STORE_NAME}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default PageLayout;
