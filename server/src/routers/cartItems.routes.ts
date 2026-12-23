import { Router } from 'express';

import { protectRoute } from '../utils/authUtils';
import { validateRequest } from '../utils/utilFunctions';
import { restrictTo } from '../controllers/auth.controller';
import { UserRole } from '../generated/prisma/enums';
import {
  addCartItem,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from '../controllers/cartItem.controller';
import {
  addCartItemSchema,
  updateCartItemSchema,
} from '../validators/cartItems.validations';

const router = Router();

router.use(protectRoute, restrictTo(UserRole.CUSTOMER));

router
  .route('/item/:cartItemId')
  .patch(validateRequest(updateCartItemSchema), updateCartItem)
  .delete(
    validateRequest({ params: updateCartItemSchema.params }),
    removeCartItem,
  );

router
  .route('/')
  .get(getCart)
  .post(validateRequest({ body: addCartItemSchema }), addCartItem)
  .delete(clearCart);

export default router;
