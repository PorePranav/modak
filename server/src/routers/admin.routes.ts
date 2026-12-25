import { Router } from 'express';

import { protectRoute } from '../utils/authUtils';
import { restrictTo } from '../controllers/auth.controller';
import { UserRole } from '../generated/prisma/enums';
import {
  getAddressByIdAdmin,
  getSavedAddressesAdmin,
  getUserAddressesAdmin,
} from '../controllers/admin.controller';
import {
  createCustomer,
  getCustomerById,
  getCustomers,
  updateCustomer,
} from '../controllers/customer.controller';
import {
  getDispatchList,
  getPackingSlips,
  getStickers,
} from '../controllers/dispatch.controller';
import {
  getInvoiceAdmin,
  issueMissingInvoices,
} from '../controllers/invoice.controller';
import {
  addRefund,
  getAllOrdersAdmin,
  getOrderByIdAdmin,
  updateOrderStatusAdmin,
} from '../controllers/order.controller';
import {
  getDashboard,
  getPrepList,
  getSalesReport,
  getSalesReportCsv,
  getSalesReportPdf,
} from '../controllers/report.controller';
import {
  getAllProductsAdmin,
  getProductByIdAdmin,
} from '../controllers/product.controller';
import {
  createOperator,
  getOperators,
  updateOperator,
} from '../controllers/staff.controller';
import {
  addPayment,
  cancelPayment,
  cancelStaffOrder,
  createStaffOrder,
  updateStaffOrder,
} from '../controllers/staffOrder.controller';
import {
  blockDate,
  getStoreAdmin,
  unblockDate,
  updateStoreSettings,
} from '../controllers/store.controller';
import { validateRequest } from '../utils/utilFunctions';
import {
  createCustomerSchema,
  updateCustomerSchema,
} from '../validators/customer.validations';
import { updateOrderStatusSchema } from '../validators/order.validations';
import {
  createOperatorSchema,
  updateOperatorSchema,
} from '../validators/staff.validations';
import {
  addPaymentSchema,
  addRefundSchema,
  cancelStaffOrderSchema,
  createStaffOrderSchema,
  updateStaffOrderSchema,
} from '../validators/staffOrder.validations';
import {
  blockDateSchema,
  unblockDateSchema,
  updateStoreSettingsSchema,
} from '../validators/store.validations';

const router = Router();

router.use(protectRoute, restrictTo(UserRole.ADMIN, UserRole.OPERATOR));

router.get('/prepList', getPrepList);

router.get('/dispatch', getDispatchList);
router.get('/dispatch/packingSlips', getPackingSlips);
router.get('/dispatch/stickers', getStickers);

router
  .route('/customers')
  .get(getCustomers)
  .post(validateRequest({ body: createCustomerSchema }), createCustomer);
router
  .route('/customers/:customerId')
  .get(getCustomerById)
  .patch(validateRequest({ body: updateCustomerSchema }), updateCustomer);
router.get('/savedAddresses', getSavedAddressesAdmin);

router
  .route('/orders')
  .get(getAllOrdersAdmin)
  .post(validateRequest({ body: createStaffOrderSchema }), createStaffOrder);
router
  .route('/orders/:orderId')
  .get(getOrderByIdAdmin)
  .patch(validateRequest({ body: updateStaffOrderSchema }), updateStaffOrder);
router.get('/orders/:orderId/invoice', getInvoiceAdmin);
router.patch(
  '/orders/:orderId/status',
  validateRequest({ body: updateOrderStatusSchema }),
  updateOrderStatusAdmin,
);
router.post(
  '/orders/:orderId/cancel',
  validateRequest({ body: cancelStaffOrderSchema }),
  cancelStaffOrder,
);
router.post(
  '/orders/:orderId/payments',
  validateRequest({ body: addPaymentSchema }),
  addPayment,
);
router.delete('/orders/:orderId/payments/:paymentId', cancelPayment);

router.use(restrictTo(UserRole.ADMIN));

router.post(
  '/orders/:orderId/refunds',
  validateRequest({ body: addRefundSchema }),
  addRefund,
);

router.get('/dashboard', getDashboard);
router.get('/salesReport', getSalesReport);
router.get('/salesReport/csv', getSalesReportCsv);
router.get('/salesReport/pdf', getSalesReportPdf);

router
  .route('/operators')
  .get(getOperators)
  .post(validateRequest({ body: createOperatorSchema }), createOperator);
router.patch(
  '/operators/:operatorId',
  validateRequest({ body: updateOperatorSchema }),
  updateOperator,
);

router.get('/addresses/:addressId', getAddressByIdAdmin);
router.get('/users/:userId/addresses', getUserAddressesAdmin);

router.get('/products', getAllProductsAdmin);
router.get('/products/:productId', getProductByIdAdmin);

router.post('/invoices/issueMissing', issueMissingInvoices);

router
  .route('/store')
  .get(getStoreAdmin)
  .patch(
    validateRequest({ body: updateStoreSettingsSchema }),
    updateStoreSettings,
  );
router.post(
  '/store/blockedDates',
  validateRequest({ body: blockDateSchema }),
  blockDate,
);
router.delete(
  '/store/blockedDates/:date',
  validateRequest({ params: unblockDateSchema }),
  unblockDate,
);

export default router;
