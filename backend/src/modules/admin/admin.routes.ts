import { Router } from 'express';

import { adminGuard } from '../../common/middleware/adminGuard.js';
import { authGuard } from '../../common/middleware/authGuard.js';
import {
  approvePayment,
  getGameConfig,
  getPayments,
  getStats,
  getTransactions,
  getUsers,
  listGames,
  previewConfig,
  rejectPayment,
  resetConfig,
  updateGameConfig,
} from './admin.controller.js';
import { addBanner, getAllBanners, removeBanner } from '../banners/banners.controller.js';
import {
  addPromotion,
  getAllPromotions,
  removePromotion,
} from '../promotions/promotions.controller.js';

export const adminRouter = Router();

// 1. valid JWT, then 2. role === 'admin' (403 otherwise).
adminRouter.use(authGuard, adminGuard);

adminRouter.get('/stats', getStats);
adminRouter.get('/users', getUsers);
adminRouter.get('/transactions', getTransactions);

// Payment review queue.
adminRouter.get('/payments', getPayments);
adminRouter.post('/payments/:id/approve', approvePayment);
adminRouter.post('/payments/:id/reject', rejectPayment);

// Promotions / bonuses shown on the player Promotions page.
adminRouter.get('/promotions', getAllPromotions);
adminRouter.post('/promotions', addPromotion);
adminRouter.delete('/promotions/:id', removePromotion);

// Lobby slider banners (image + optional link).
adminRouter.get('/banners', getAllBanners);
adminRouter.post('/banners', addBanner);
adminRouter.delete('/banners/:id', removeBanner);

// Game configuration (RTP control) — every game.
adminRouter.get('/game-configs', listGames);
adminRouter.get('/game-configs/:id', getGameConfig);
adminRouter.post('/game-configs/:id', updateGameConfig);
adminRouter.post('/game-configs/:id/preview', previewConfig);
adminRouter.post('/game-configs/:id/reset', resetConfig);

// Legacy aliases (the first admin panel used these for Slots/Roulette).
adminRouter.get('/games', listGames);
adminRouter.get('/games/:id/config', getGameConfig);
adminRouter.put('/games/:id/config', updateGameConfig);

export default adminRouter;

