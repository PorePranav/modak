import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'react-hot-toast';
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from 'react-router-dom';

import Home from './pages/Home';
import { lazyAdminPage } from './pages/admin/lazyAdminPages';
import { lazyPage } from './pages/lazyPages';
import type { ApiError } from './services/api';
import AppLayout from './styles/AppLayout';
import GlobalStyles from './styles/GlobalStyles';
import PageLayout from './styles/PageLayout';
import AppError from './ui/AppError';
import ProtectedRoute from './ui/ProtectedRoute';

const MAX_RETRIES = 2;

const handleExpiredSession = (error: ApiError) => {
  if (error.status === 401) queryClient.setQueryData(['user'], null);
};

const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleExpiredSession }),
  mutationCache: new MutationCache({ onError: handleExpiredSession }),
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: (failureCount, error: ApiError) =>
        (!error.status || error.status >= 500) && failureCount < MAX_RETRIES,
    },
  },
});

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route element={<AppLayout />}>
        <Route
          errorElement={<AppError />}
          hydrateFallbackElement={<PageLayout>{null}</PageLayout>}
        >
          <Route path="/" element={<Home />} />
          <Route path="/products" lazy={lazyPage('Products')} />
          <Route
            path="/products/:productId"
            lazy={lazyPage('ProductDetails')}
          />
          <Route path="/login" lazy={lazyPage('Login')} />
          <Route path="/signup" lazy={lazyPage('Signup')} />
          <Route path="/terms" lazy={lazyPage('Terms')} />
          <Route path="/privacy" lazy={lazyPage('Privacy')} />
          <Route path="/refunds" lazy={lazyPage('Refunds')} />
          <Route path="/delivery" lazy={lazyPage('Delivery')} />
          <Route path="/location/:code" lazy={lazyPage('ConfirmLocation')} />
          <Route element={<ProtectedRoute />}>
            <Route path="/cart" lazy={lazyPage('Cart')} />
            <Route path="/checkout" lazy={lazyPage('Checkout')} />
            <Route path="/orders" lazy={lazyPage('Orders')} />
            <Route path="/orders/:orderId" lazy={lazyPage('OrderDetails')} />
            <Route
              path="/orders/:orderId/confirmation"
              lazy={lazyPage('OrderConfirmation')}
            />
            <Route path="/addresses" lazy={lazyPage('Addresses')} />
          </Route>
          <Route path="*" lazy={lazyPage('NotFound')} />
        </Route>
      </Route>
      <Route
        path="/admin"
        lazy={lazyAdminPage('AdminLayout')}
        errorElement={<AppError />}
        hydrateFallbackElement={<PageLayout>{null}</PageLayout>}
      >
        <Route index lazy={lazyAdminPage('Dashboard')} />
        <Route path="orders" lazy={lazyAdminPage('AdminOrders')} />
        <Route path="orders/new" lazy={lazyAdminPage('NewOrder')} />
        <Route
          path="orders/:orderId"
          lazy={lazyAdminPage('AdminOrderDetails')}
        />
        <Route path="orders/:orderId/edit" lazy={lazyAdminPage('EditOrder')} />
        <Route path="prep" lazy={lazyAdminPage('PrepList')} />
        <Route path="dispatch" lazy={lazyAdminPage('Dispatch')} />
        <Route path="customers" lazy={lazyAdminPage('Customers')} />
        <Route path="customers/new" lazy={lazyAdminPage('NewCustomer')} />
        <Route
          path="customers/:customerId"
          lazy={lazyAdminPage('CustomerDetails')}
        />
        <Route path="products" lazy={lazyAdminPage('AdminProducts')} />
        <Route path="products/new" lazy={lazyAdminPage('NewProduct')} />
        <Route path="products/:productId" lazy={lazyAdminPage('EditProduct')} />
        <Route path="reports" lazy={lazyAdminPage('SalesReport')} />
        <Route path="store" lazy={lazyAdminPage('StoreControls')} />
        <Route path="staff" lazy={lazyAdminPage('Staff')} />
        <Route path="*" lazy={lazyAdminPage('AdminNotFound')} />
      </Route>
    </>,
  ),
);

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ReactQueryDevtools />
      <GlobalStyles>
        <RouterProvider router={router} />
      </GlobalStyles>
      <Toaster
        position="top-center"
        gutter={12}
        containerStyle={{ margin: '8px' }}
        toastOptions={{
          success: {
            duration: 3000,
          },
          error: {
            duration: 5000,
          },
          style: {
            fontSize: '16px',
            maxWidth: '500px',
            padding: '16px 24px',
            backgroundColor: '#FFFFFF',
            color: '#3a2732',
          },
        }}
      />
    </QueryClientProvider>
  );
};

export default App;
