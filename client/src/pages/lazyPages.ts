import type { ComponentType } from 'react';

const pages = {
  Addresses: () => import('./Addresses'),
  Cart: () => import('./Cart'),
  Checkout: () => import('./Checkout'),
  Login: () => import('../features/authentication/Login'),
  NotFound: () => import('./NotFound'),
  OrderConfirmation: () => import('./OrderConfirmation'),
  OrderDetails: () => import('./OrderDetails'),
  Orders: () => import('./Orders'),
  ProductDetails: () => import('./ProductDetails'),
  Products: () => import('./Products'),
  Signup: () => import('../features/authentication/Signup'),
} satisfies Record<string, () => Promise<{ default: ComponentType }>>;

export const lazyPage = (name: keyof typeof pages) => async () => ({
  Component: (await pages[name]()).default,
});

export function preloadPages() {
  Object.values(pages).forEach((load) => load().catch(() => undefined));
}
