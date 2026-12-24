import type { ComponentType } from 'react';

const adminPages = {
  AdminLayout: () => import('../../styles/AdminLayout'),
  AdminNotFound: () => import('./AdminNotFound'),
  AdminOrderDetails: () => import('./AdminOrderDetails'),
  AdminOrders: () => import('./AdminOrders'),
  AdminProducts: () => import('./AdminProducts'),
  Dashboard: () => import('./Dashboard'),
  EditProduct: () => import('./EditProduct'),
  NewProduct: () => import('./NewProduct'),
  PrepList: () => import('./PrepList'),
  SalesReport: () => import('./SalesReport'),
  StoreControls: () => import('./StoreControls'),
} satisfies Record<string, () => Promise<{ default: ComponentType }>>;

export const lazyAdminPage = (name: keyof typeof adminPages) => async () => ({
  Component: (await adminPages[name]()).default,
});
