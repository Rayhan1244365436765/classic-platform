import { Router } from 'express';

import { getActivePromotions } from './promotions.controller.js';

export const promotionsRouter = Router();

// Public on purpose: promotions are marketing content, so no authGuard here. The
// admin create / list / delete endpoints live in admin.routes.ts behind adminGuard.
promotionsRouter.get('/', getActivePromotions);

export default promotionsRouter;
