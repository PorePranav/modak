import { Router } from 'express';

import { protectRoute } from '../utils/authUtils';
import { validateRequest } from '../utils/utilFunctions';
import { restrictTo } from '../controllers/auth.controller';
import { UserRole } from '../generated/prisma/enums';
import {
  createOrder,
  failedPayment,
  capturedPayment,
} from '../controllers/payment.controller';
import { createOrderSchema } from '../validators/payment.validations';

const router = Router();

router.post('/failed', failedPayment);
router.post('/captured', capturedPayment);

router.use(protectRoute, restrictTo(UserRole.CUSTOMER));
router.post(
  '/createOrder',
  validateRequest({ body: createOrderSchema }),
  createOrder,
);

export default router;
