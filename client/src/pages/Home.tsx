import { Link } from 'react-router-dom';

import ProductBrowser from '../features/products/ProductBrowser';
import PageLayout from '../styles/PageLayout';
import { primaryButton } from '../styles/classes';
import Logo from '../ui/Logo';

export default function Home() {
  return (
    <PageLayout>
      <section className="overflow-hidden rounded-3xl bg-base">
        <div className="grid items-center gap-2 px-6 pt-10 sm:grid-cols-[1.2fr_1fr] sm:px-12 sm:py-12">
          <div>
            <h1 className="text-4xl font-black leading-[1.05] tracking-tight text-text md:text-5xl lg:text-6xl">
              Maharashtrian sweets and snacks since 1963
            </h1>
            <p className="mt-4 max-w-md text-lg text-text">
              Made the traditional way by Gokhale Bandhu. Order online, then
              collect from our Pune outlet or have it brought to your door.
            </p>
            <Link to="#products" className={`${primaryButton} mt-6`}>
              See our products
            </Link>
          </div>
          <div className="flex items-center justify-center py-8 sm:py-0">
            <div className="flex aspect-square w-52 items-center justify-center rounded-full bg-surface sm:w-48 md:w-64 lg:w-80">
              <Logo alt="" className="h-36 sm:h-32 md:h-44 lg:h-56" />
            </div>
          </div>
        </div>
      </section>

      <section id="products" className="scroll-mt-24 pt-12">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Our Products
        </h2>
        <p className="mt-1 text-muted">All prices are GST inclusive.</p>
        <div className="mt-6">
          <ProductBrowser />
        </div>
      </section>
    </PageLayout>
  );
}
