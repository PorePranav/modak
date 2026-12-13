import { Router } from 'express';

import { protectRoute } from '../utils/authUtils';
import { validateRequest } from '../utils/utilFunctions';
import { restrictTo } from '../controllers/auth.controller';
import { UserRole } from '../generated/prisma/enums';

import {
  createAddress,
  deleteAddress,
  getAddressById,
  getAddresses,
  updateAddress,
} from '../controllers/address.controller';

import {
  createAddressSchema,
  updateAddressSchema,
} from '../validators/address.validations';

const router = Router();

router.use(protectRoute, restrictTo(UserRole.CUSTOMER));

router
  .route('/:addressId')
  .get(getAddressById)
  .patch(validateRequest({ body: updateAddressSchema }), updateAddress)
  .delete(deleteAddress);

router
  .route('/')
  .get(getAddresses)
  .post(validateRequest({ body: createAddressSchema }), createAddress);

export default router;
