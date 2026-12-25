import api from './api';
import type {
  AddProductOptionPayload,
  AdminOrderDetails,
  AdminOrderPage,
  AdminOrderParams,
  AdminProduct,
  AdminProductPage,
  AdminProductParams,
  AdminStore,
  BlockDatePayload,
  CreateProductPayload,
  Dashboard,
  IssuedInvoices,
  PrepList,
  ReportFormat,
  ReportPeriod,
  SalesReport,
  UpdateOrderStatusPayload,
  UpdateProductOptionPayload,
  UpdateProductPayload,
  UpdateStorePayload,
} from '../types/adminTypes';

export async function fetchDashboard(): Promise<Dashboard> {
  const { data } = await api.get('/admin/dashboard');
  return data.data;
}

export async function fetchPrepList(date: string): Promise<PrepList> {
  const { data } = await api.get('/admin/prepList', { params: { date } });
  return data.data;
}

export async function fetchSalesReport(
  period: ReportPeriod,
): Promise<SalesReport> {
  const { data } = await api.get('/admin/salesReport', { params: period });
  return data.data;
}

export async function fetchSalesReportFile(
  period: ReportPeriod,
  format: ReportFormat,
): Promise<Blob> {
  const { data } = await api.get(`/admin/salesReport/${format}`, {
    params: period,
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
}: AdminOrderParams): Promise<AdminOrderPage> {
  const { data } = await api.get('/admin/orders', {
    params: {
      page,
      limit,
      search: search || undefined,
      status: status || undefined,
      fulfilmentType: fulfilmentType || undefined,
      requestedDate: requestedDate || undefined,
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
