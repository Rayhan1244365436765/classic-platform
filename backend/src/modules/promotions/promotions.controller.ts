import type { NextFunction, Request, Response } from 'express';

import { AppError } from '../../common/utils/AppError.js';
import { createPromotionSchema } from './promotions.schema.js';
import {
  createPromotion,
  deletePromotion,
  listActivePromotions,
  listAllPromotions,
} from './promotions.service.js';

/** GET /api/promotions — public (no auth): the active promotions players can see. */
export async function getActivePromotions(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    res.status(200).json({ promotions: await listActivePromotions() });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin handlers below sit behind `authGuard` + `adminGuard` (registered in
 * admin.routes.ts), so `req.user.role === 'admin'` has already been verified.
 */

/** GET /api/admin/promotions — every promotion, including inactive ones. */
export async function getAllPromotions(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    res.status(200).json({ promotions: await listAllPromotions() });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/promotions
 * body: { title, description, type, bonusPercentage?, imageUrl?, status? }
 */
export async function addPromotion(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = createPromotionSchema.parse(req.body ?? {});
    const promotion = await createPromotion(input);
    res.status(201).json({ promotion });
  } catch (error) {
    next(error);
  }
}

/** DELETE /api/admin/promotions/:id */
export async function removePromotion(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    // Express 5 types route params as `string | string[]` (wildcards).
    const raw = req.params.id;
    const id = Array.isArray(raw) ? raw[0] : raw;

    if (!id) {
      throw new AppError('PROMOTION_NOT_FOUND', 404, 'Promotion not found');
    }

    await deletePromotion(id);
    res.status(200).json({ id });
  } catch (error) {
    next(error);
  }
}
