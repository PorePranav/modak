import { Router } from 'express';

import { borzoCallback } from '../controllers/rider.controller';

const router = Router();

router.post('/borzo', borzoCallback);

export default router;
