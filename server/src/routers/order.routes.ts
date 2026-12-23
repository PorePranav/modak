import { Router } from 'express';

import { protectRoute } from '../utils/authUtils';
import { restrictTo } from '../controllers/auth.controller';
import { UserRole } from '../generated/prisma/enums';
import { getMyOrderById, getMyOrders } from '../controllers/order.controller';

const router = Router();

router.use(protectRoute, restrictTo(UserRole.CUSTOMER));

router.get('/', getMyOrders);
router.get('/:orderId', getMyOrderById);

export default router;
