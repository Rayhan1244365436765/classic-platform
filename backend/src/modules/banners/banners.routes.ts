import { Router } from 'express';

import { getActiveBanners } from './banners.controller.js';

export const bannersRouter = Router();

// Public on purpose: banners are marketing content, so no authGuard here. The
// admin list / create / delete endpoints live in admin.routes.ts behind adminGuard.
bannersRouter.get('/', getActiveBanners);

export default bannersRouter;
