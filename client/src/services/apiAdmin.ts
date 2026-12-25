import api from './api';
import type {
  AddPaymentPayload,
  AddRefundPayload,
  AddProductOptionPayload,
  AdminOrder,
  AdminOrderDetails,
  AdminOrderPage,
  AdminOrderParams,
  AdminProduct,
  AdminProductPage,
  AdminProductParams,
  AdminStore,
  BlockDatePayload,
  CancelOrderPayload,
  CreateCustomerPayload,
  CreateOperatorPayload,
  CreateProductPayload,
  CreateStaffOrderPayload,
  Customer,
  CustomerPage,
  CustomerParams,
  Dashboard,
  DispatchFile,
  EditStaffOrderPayload,
  IssuedInvoices,
  Operator,
  PrepList,
  PrepParams,
  RemovePaymentPayload,
  ReportFormat,
  ReportParams,
  SalesReport,
  UpdateCustomerPayload,
  UpdateOperatorPayload,
  UpdateOrderStatusPayload,
  UpdateProductOptionPayload,
  UpdateProductPayload,
  UpdateStorePayload,
} from '../types/adminTypes';
import type { Address } from '../types/types';

export async function fetchDashboard(): Promise<Dashboard> {
  const { data } = await api.get('/admin/dashboard');
  return data.data;
}

export async function fetchPrepList(params: PrepParams): Promise<PrepList> {
  const { data } = await api.get('/admin/prepList', { params });
  return data.data;
}

const toReportQuery = ({ customerType, ...period }: ReportParams) => ({
  ...period,
  customerType: customerType || undefined,
});

export async function fetchSalesReport(
  params: ReportParams,
): Promise<SalesReport> {
  const { data } = await api.get('/admin/salesReport', {
    params: toReportQuery(params),
  });
  return data.data;
}

export async function fetchSalesReportFile(
  params: ReportParams,
  format: ReportFormat,
): Promise<Blob> {
  const { data } = await api.get(`/admin/salesReport/${format}`, {
    params: toReportQuery(params),
    responseType: 'blob',
  });
  return data;
}

export async function fetchInvoice(orderId: string): Promise<Blob> {
  const { data } = await api.get(`/admin/orders/${orderId}/invoice`, {
    responseType: 'blob',
  });
  return data;
}

export async function issueMissingInvoices(): Promise<IssuedInvoices> {
  const { data } = await api.post('/admin/invoices/issueMissing');
  return data.data;
}

export async function fetchOrders({
  page,
  limit,
  search,
  status,
  fulfilmentType,
  requestedDate,
  source,
  customerType,
  payment,
}: AdminOrderParams): Promise<AdminOrderPage> {
  const { data } = await api.get('/admin/orders', {
    params: {
      page,
      limit,
      search: search || undefined,
      status: status || undefined,
      fulfilmentType: fulfilmentType || undefined,
      requestedDate: requestedDate || undefined,
      source: source || undefined,
      customerType: customerType || undefined,
      payment: payment || undefined,
    },
  });
  return { orders: data.data, total: data.total };
}

export async function fetchOrder(orderId: string): Promise<AdminOrderDetails> {
  const { data } = await api.get(`/admin/orders/${orderId}`);
  return data.data;
}

export async function updateOrderStatus({
  orderId,
  status,
}: UpdateOrderStatusPayload): Promise<AdminOrderDetails> {
  const { data } = await api.patch(`/admin/orders/${orderId}/status`, {
    status,
  });
  return data.data;
}

export async function createStaffOrder(
  newOrder: CreateStaffOrderPayload,
): Promise<AdminOrderDetails> {
  const { data } = await api.post('/admin/orders', newOrder);
  return data.data;
}

export async function editStaffOrder({
  orderId,
  newOrderData,
}: EditStaffOrderPayload): Promise<AdminOrderDetails> {
  const { data } = await api.patch(`/admin/orders/${orderId}`, newOrderData);
  return data.data;
}

export async function cancelOrder({
  orderId,
  reason,
}: CancelOrderPayload): Promise<AdminOrderDetails> {
  const { data } = await api.post(`/admin/orders/${orderId}/cancel`, {
    reason,
  });
  return data.data;
}

export async function addPayment({
  orderId,
  newPayment,
}: AddPaymentPayload): Promise<AdminOrderDetails> {
  const { data } = await api.post(
    `/admin/orders/${orderId}/payments`,
    newPayment,
  );
  return data.data;
}

export async function addRefund({
  orderId,
  newRefund,
}: AddRefundPayload): Promise<AdminOrderDetails> {
  const { data } = await api.post(
    `/admin/orders/${orderId}/refunds`,
    newRefund,
  );
  return data.data;
}

export async function removePayment({
  orderId,
  paymentId,
}: RemovePaymentPayload): Promise<AdminOrderDetails> {
  const { data } = await api.delete(
    `/admin/orders/${orderId}/payments/${paymentId}`,
  );
  return data.data;
}

export async function fetchDispatchList(date: string): Promise<AdminOrder[]> {
  const { data } = await api.get('/admin/dispatch', { params: { date } });
  return data.data;
}

export async function fetchDispatchFile(
  file: DispatchFile,
  orderIds: string[],
): Promise<Blob> {
  const { data } = await api.get(`/admin/dispatch/${file}`, {
    params: { orderIds: orderIds.join(',') },
    responseType: 'blob',
  });
  return data;
}

export async function fetchCustomers({
  page,
  limit,
  search,
  show,
  type,
}: CustomerParams): Promise<CustomerPage> {
  const { data } = await api.get('/admin/customers', {
    params: {
      page,
      limit,
      search: search || undefined,
      show: show || undefined,
      type: type || undefined,
    },
  });
  return { customers: data.data, total: data.total, dues: data.dues };
}

export async function fetchCustomer(customerId: string): Promise<Customer> {
  const { data } = await api.get(`/admin/customers/${customerId}`);
  return data.data;
}

export async function fetchSavedAddresses(phone: string): Promise<Address[]> {
  const { data } = await api.get('/admin/savedAddresses', {
    params: { phone },
  });
  return data.data;
}

export async function createCustomer(
  newCustomer: CreateCustomerPayload,
): Promise<Customer> {
  const { data } = await api.post('/admin/customers', newCustomer);
  return data.data;
}

export async function updateCustomer({
  customerId,
  newCustomerData,
}: UpdateCustomerPayload): Promise<Customer> {
  const { data } = await api.patch(
    `/admin/customers/${customerId}`,
    newCustomerData,
  );
  return data.data;
}

export async function fetchOperators(): Promise<Operator[]> {
  const { data } = await api.get('/admin/operators');
  return data.data;
}

export async function createOperator(newOperator: CreateOperatorPayload) {
  await api.post('/admin/operators', newOperator);
}

export async function updateOperator({
  operatorId,
  newOperatorData,
}: UpdateOperatorPayload) {
  await api.patch(`/admin/operators/${operatorId}`, newOperatorData);
}

export async function fetchProducts({
  page,
  limit,
  search,
  category,
  show,
}: AdminProductParams): Promise<AdminProductPage> {
  const { data } = await api.get('/admin/products', {
    params: {
      page,
      limit,
      search: search || undefined,
      category: category || undefined,
      show: show || undefined,
    },
  });
  return { products: data.data, total: data.total };
}

export async function fetchProduct(productId: string): Promise<AdminProduct> {
  const { data } = await api.get(`/admin/products/${productId}`);
  return data.data;
}

export async function createProduct(
  newProduct: CreateProductPayload,
): Promise<AdminProduct> {
  const { data } = await api.post('/products', newProduct);
  return data.data;
}

export async function updateProduct({
  productId,
  newProductData,
}: UpdateProductPayload): Promise<AdminProduct> {
  const { data } = await api.patch(`/products/${productId}`, newProductData);
  return data.data;
}

export async function addProductOption({
  productId,
  newOption,
}: AddProductOptionPayload) {
  await api.post(`/products/${productId}/options`, newOption);
}

export async function updateProductOption({
  productId,
  optionId,
  newOptionData,
}: UpdateProductOptionPayload) {
  await api.patch(`/products/${productId}/options/${optionId}`, newOptionData);
}

export async function fetchStore(): Promise<AdminStore> {
  const { data } = await api.get('/admin/store');
  return data.data;
}

export async function updateStore(newSettings: UpdateStorePayload) {
  await api.patch('/admin/store', newSettings);
}

export async function blockDate(blockedDate: BlockDatePayload) {
  await api.post('/admin/store/blockedDates', blockedDate);
}

export async function unblockDate(date: string) {
  await api.delete(`/admin/store/blockedDates/${date}`);
}
