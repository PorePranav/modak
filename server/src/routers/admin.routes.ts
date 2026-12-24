import { Router } from 'express';

import { protectRoute } from '../utils/authUtils';
import { restrictTo } from '../controllers/auth.controller';
import { UserRole } from '../generated/prisma/enums';
import {
  getAddressByIdAdmin,
  getUserAddressesAdmin,
} from '../controllers/admin.controller';
import {
  getAllOrdersAdmin,
  getOrderByIdAdmin,
  updateOrderStatusAdmin,
} from '../controllers/order.controller';
import { getDashboard, getPrepList } from '../controllers/report.controller';
import {
  getAllProductsAdmin,
  getProductByIdAdmin,
} from '../controllers/product.controller';
import {
  blockDate,
  getStoreAdmin,
  unblockDate,
  updateStoreSettings,
} from '../controllers/store.controller';
import { validateRequest } from '../utils/utilFunctions';
import { updateOrderStatusSchema } from '../validators/order.validations';
import {
  blockDateSchema,
  unblockDateSchema,
  updateStoreSettingsSchema,
} from '../validators/store.validations';

const router = Router();

router.use(protectRoute, restrictTo(UserRole.ADMIN));

router.get('/dashboard', getDashboard);
router.get('/prepList', getPrepList);

router.get('/addresses/:addressId', getAddressByIdAdmin);
router.get('/users/:userId/addresses', getUserAddressesAdmin);

router.get('/products', getAllProductsAdmin);
router.get('/products/:productId', getProductByIdAdmin);

router.get('/orders', getAllOrdersAdmin);
router.get('/orders/:orderId', getOrderByIdAdmin);
router.patch(
  '/orders/:orderId/status',
  validateRequest({ body: updateOrderStatusSchema }),
  updateOrderStatusAdmin,
);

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
