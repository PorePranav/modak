import { Router } from 'express';

import { protectRoute } from '../utils/authUtils';
import { createOrderLimiter } from '../utils/rateLimiters';
import { validateRequest } from '../utils/utilFunctions';
import { restrictTo } from '../controllers/auth.controller';
import { UserRole } from '../generated/prisma/enums';
import {
  createOrder,
  expirePendingOrders,
  failedPayment,
  capturedPayment,
  verifyPayment,
} from '../controllers/payment.controller';
import { refundWebhook } from '../controllers/refund.controller';
import {
  createOrderSchema,
  verifyPaymentSchema,
} from '../validators/payment.validations';

const router = Router();

router.post('/failed', failedPayment);
router.post('/captured', capturedPayment);
router.post('/refunded', refundWebhook);
router.get('/expirePending', expirePendingOrders);

router.use(protectRoute, restrictTo(UserRole.CUSTOMER));
router.post(
  '/createOrder',
  validateRequest({ body: createOrderSchema }),
  createOrderLimiter,
  createOrder,
);
router.post(
  '/verify',
  validateRequest({ body: verifyPaymentSchema }),
  verifyPayment,
);

export default router;
