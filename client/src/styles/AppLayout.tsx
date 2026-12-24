import { useEffect } from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';

import { preloadPages } from '../pages/lazyPages';
import Header from '../ui/Header';
import NavigationProgress from '../ui/NavigationProgress';

const PRELOAD_DELAY = 2000;

export default function AppLayout() {
  useEffect(() => {
    const timer = setTimeout(preloadPages, PRELOAD_DELAY);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <NavigationProgress />
      <Header />
      <Outlet />
      <ScrollRestoration />
    </>
  );
}
