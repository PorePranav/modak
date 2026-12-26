import { Router } from 'express';

import {
  checkLocationLink,
  confirmLocation,
} from '../controllers/location.controller';
import { locationIpLimiter, locationLimiter } from '../utils/rateLimiters';
import { validateRequest } from '../utils/utilFunctions';
import { locationSchema } from '../validators/location.validations';

const router = Router();

router
  .route('/:code')
  .get(locationIpLimiter, checkLocationLink)
  .put(
    locationIpLimiter,
    validateRequest({ body: locationSchema }),
    locationLimiter,
    confirmLocation,
  );

export default router;
