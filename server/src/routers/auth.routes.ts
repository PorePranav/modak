import { Router } from 'express';

import {
  getMe,
  loginUser,
  logoutUser,
  signupUser,
} from '../controllers/auth.controller';
import { protectRoute } from '../utils/authUtils';
import {
  loginIpLimiter,
  loginLimiter,
  signupLimiter,
} from '../utils/rateLimiters';
import { validateRequest } from '../utils/utilFunctions';
import { loginSchema, signupSchema } from '../validators/auth.validations';

const router = Router();

router.post(
  '/signup',
  validateRequest({ body: signupSchema }),
  signupLimiter,
  signupUser,
);
router.post(
  '/login',
  validateRequest({ body: loginSchema }),
  loginIpLimiter,
  loginLimiter,
  loginUser,
);
router.post('/logout', logoutUser);

router.get('/me', protectRoute, getMe);

export default router;
