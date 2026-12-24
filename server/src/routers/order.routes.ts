import { Router } from 'express';

import { protectRoute } from '../utils/authUtils';
import { restrictTo } from '../controllers/auth.controller';
import { UserRole } from '../generated/prisma/enums';
import { getMyInvoice } from '../controllers/invoice.controller';
import { getMyOrderById, getMyOrders } from '../controllers/order.controller';

const router = Router();

router.use(protectRoute, restrictTo(UserRole.CUSTOMER));

router.get('/', getMyOrders);
router.get('/:orderId', getMyOrderById);
router.get('/:orderId/invoice', getMyInvoice);

export default router;
