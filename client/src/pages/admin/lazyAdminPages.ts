import type { ComponentType } from 'react';

const adminPages = {
  AdminLayout: () => import('../../styles/AdminLayout'),
  AdminNotFound: () => import('./AdminNotFound'),
  AdminOrderDetails: () => import('./AdminOrderDetails'),
  AdminOrders: () => import('./AdminOrders'),
  AdminProducts: () => import('./AdminProducts'),
  CustomerDetails: () => import('./CustomerDetails'),
  Customers: () => import('./Customers'),
  Dashboard: () => import('./Dashboard'),
  Dispatch: () => import('./Dispatch'),
  EditOrder: () => import('./EditOrder'),
  EditProduct: () => import('./EditProduct'),
  NewCustomer: () => import('./NewCustomer'),
  NewOrder: () => import('./NewOrder'),
  NewProduct: () => import('./NewProduct'),
  PrepList: () => import('./PrepList'),
  SalesReport: () => import('./SalesReport'),
  Staff: () => import('./Staff'),
  StoreControls: () => import('./StoreControls'),
} satisfies Record<string, () => Promise<{ default: ComponentType }>>;

export const lazyAdminPage = (name: keyof typeof adminPages) => async () => ({
  Component: (await adminPages[name]()).default,
});
