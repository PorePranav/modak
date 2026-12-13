import { Router } from 'express';

import { protectRoute } from '../utils/authUtils';
import { restrictTo } from '../controllers/auth.controller';
import { UserRole } from '../generated/prisma/enums';
import {
  getAddressByIdAdmin,
  getUserAddressesAdmin,
} from '../controllers/admin.controller';

const router = Router();

router.use(protectRoute, restrictTo(UserRole.ADMIN));

router.get('/addresses/:addressId', getAddressByIdAdmin);
router.get('/users/:userId/addresses', getUserAddressesAdmin);

export default router;
