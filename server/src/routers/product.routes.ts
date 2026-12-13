import { Router } from 'express';

import { protectRoute } from '../utils/authUtils';
import { validateRequest } from '../utils/utilFunctions';
import { restrictTo } from '../controllers/auth.controller';
import { UserRole } from '../generated/prisma/enums';
import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
} from '../controllers/product.controller';
import {
  createProductSchema,
  updateProductSchema,
} from '../validators/product.validations';

const router = Router();

router.use(protectRoute);

router
  .route('/:productId')
  .get(getProductById)
  .patch(
    restrictTo(UserRole.ADMIN),
    validateRequest({ body: updateProductSchema }),
    updateProduct,
  );

router
  .route('/')
  .get(getAllProducts)
  .post(
    restrictTo(UserRole.ADMIN),
    validateRequest({ body: createProductSchema }),
    createProduct,
  );

export default router;
