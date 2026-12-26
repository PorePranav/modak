import type { ComponentType } from 'react';

const pages = {
  Addresses: () => import('./Addresses'),
  Cart: () => import('./Cart'),
  Checkout: () => import('./Checkout'),
  ConfirmLocation: () => import('./ConfirmLocation'),
  Delivery: () => import('./Delivery'),
  Login: () => import('../features/authentication/Login'),
  NotFound: () => import('./NotFound'),
  OrderConfirmation: () => import('./OrderConfirmation'),
  OrderDetails: () => import('./OrderDetails'),
  Orders: () => import('./Orders'),
  Privacy: () => import('./Privacy'),
  ProductDetails: () => import('./ProductDetails'),
  Products: () => import('./Products'),
  Refunds: () => import('./Refunds'),
  Signup: () => import('../features/authentication/Signup'),
  Terms: () => import('./Terms'),
} satisfies Record<string, () => Promise<{ default: ComponentType }>>;

export const lazyPage = (name: keyof typeof pages) => async () => ({
  Component: (await pages[name]()).default,
});

export function preloadPages() {
  Object.values(pages).forEach((load) => load().catch(() => undefined));
}
