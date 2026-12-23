import { Router } from 'express';

import { protectRoute } from '../utils/authUtils';
import { validateRequest } from '../utils/utilFunctions';
import { restrictTo } from '../controllers/auth.controller';
import { UserRole } from '../generated/prisma/enums';
import {
  addProductOption,
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  updateProductOption,
} from '../controllers/product.controller';
import {
  createProductOptionSchema,
  createProductSchema,
  updateProductOptionSchema,
  updateProductSchema,
} from '../validators/product.validations';

const router = Router();

router.post(
  '/:productId/options',
  protectRoute,
  restrictTo(UserRole.ADMIN),
  validateRequest({ body: createProductOptionSchema }),
  addProductOption,
);

router.patch(
  '/:productId/options/:optionId',
  protectRoute,
  restrictTo(UserRole.ADMIN),
  validateRequest({ body: updateProductOptionSchema }),
  updateProductOption,
);

router
  .route('/:productId')
  .get(getProductById)
  .patch(
    protectRoute,
    restrictTo(UserRole.ADMIN),
    validateRequest({ body: updateProductSchema }),
    updateProduct,
  );

router
  .route('/')
  .get(getAllProducts)
  .post(
    protectRoute,
    restrictTo(UserRole.ADMIN),
    validateRequest({ body: createProductSchema }),
    createProduct,
  );

export default router;
