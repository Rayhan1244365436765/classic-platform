import type { NextFunction, Request, Response } from 'express';

import { AppError } from '../../common/utils/AppError.js';
import { createBannerSchema } from './banners.schema.js';
import {
  createBanner,
  deleteBanner,
  listActiveBanners,
  listAllBanners,
} from './banners.service.js';

/** GET /api/banners — public (no auth): the active slider banners, in order. */
export async function getActiveBanners(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    res.status(200).json({ banners: await listActiveBanners() });
  } catch (error) {
    next(error);
  }
}

/**
 * Admin handlers below sit behind `authGuard` + `adminGuard` (registered in
 * admin.routes.ts), so `req.user.role === 'admin'` has already been verified.
 */

/** GET /api/admin/banners — every banner, including inactive ones. */
export async function getAllBanners(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    res.status(200).json({ banners: await listAllBanners() });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/banners
 * body: { imageUrl, linkUrl?, sortOrder?, status? }
 */
export async function addBanner(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = createBannerSchema.parse(req.body ?? {});
    const banner = await createBanner(input);
    res.status(201).json({ banner });
  } catch (error) {
    next(error);
  }
}

/** DELETE /api/admin/banners/:id */
export async function removeBanner(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    // Express 5 types route params as `string | string[]` (wildcards).
    const raw = req.params.id;
    const id = Array.isArray(raw) ? raw[0] : raw;

    if (!id) {
      throw new AppError('BANNER_NOT_FOUND', 404, 'Banner not found');
    }

    await deleteBanner(id);
    res.status(200).json({ id });
  } catch (error) {
    next(error);
  }
}
