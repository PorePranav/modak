import { Router } from 'express';

import { protectRoute } from '../utils/authUtils';
import { validateRequest } from '../utils/utilFunctions';
import { restrictTo } from '../controllers/auth.controller';
import { UserRole } from '../generated/prisma/enums';
import {
  addCartItem,
  clearCart,
  getCart,
  updateCartItem,
} from '../controllers/cartItem.controller';
import {
  addCartItemSchema,
  updateCartItemSchema,
} from '../validators/cartItems.validations';

const router = Router();

router.use(protectRoute, restrictTo(UserRole.CUSTOMER));

router.patch(
  '/item/:cartItemId',
  validateRequest(updateCartItemSchema),
  updateCartItem,
);

router
  .route('/')
  .get(getCart)
  .post(validateRequest({ body: addCartItemSchema }), addCartItem)
  .delete(clearCart);

export default router;
