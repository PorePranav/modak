import { Router } from 'express';

import {
  getMe,
  loginUser,
  logoutUser,
  sendLoginCode,
  updateMe,
} from '../controllers/auth.controller';
import { protectRoute } from '../utils/authUtils';
import {
  loginCodeEmailLimiter,
  loginCodeIpLimiter,
  loginCodeLimiter,
  loginIpLimiter,
} from '../utils/rateLimiters';
import { validateRequest } from '../utils/utilFunctions';
import {
  loginCodeSchema,
  loginSchema,
  updateMeSchema,
} from '../validators/auth.validations';

const router = Router();

router.post(
  '/loginCode',
  validateRequest({ body: loginCodeSchema }),
  loginCodeIpLimiter,
  loginCodeLimiter,
  loginCodeEmailLimiter,
  sendLoginCode,
);
router.post(
  '/login',
  validateRequest({ body: loginSchema }),
  loginIpLimiter,
  loginUser,
);
router.post('/logout', logoutUser);

router
  .route('/me')
  .get(protectRoute, getMe)
  .patch(protectRoute, validateRequest({ body: updateMeSchema }), updateMe);

export default router;
