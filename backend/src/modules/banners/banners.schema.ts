import { z } from 'zod';

export const BANNER_STATUSES = ['active', 'inactive'] as const;

export type BannerStatus = (typeof BANNER_STATUSES)[number];

/** A blank form field ("", whitespace, or null) means "not provided". */
function blankToUndefined(value: unknown): unknown {
  if (value === null) {
    return undefined;
  }
  if (typeof value === 'string' && value.trim() === '') {
    return undefined;
  }
  return value;
}

/**
 * Accepts an absolute http(s) URL or a site-relative path ("/promotions").
 * The values end up in <img src> / <a href> on the player app, so `javascript:` and
 * `data:` URLs must never be stored. "//host" is rejected: it is protocol-relative
 * and would point off-site.
 */
function isSafeUrl(value: string): boolean {
  if (value.startsWith('/')) {
    return !value.startsWith('//') && !value.includes('\\');
  }

  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * POST /api/admin/banners body.
 *
 * `sortOrder` also accepts a numeric string (the admin form sends what was typed);
 * `linkUrl` and `sortOrder` may be left blank.
 */
export const createBannerSchema = z.object({
  imageUrl: z
    .string({ error: 'Image URL is required' })
    .trim()
    .min(1, 'Image URL is required')
    .max(2048, 'Image URL must be at most 2048 characters')
    .refine(isSafeUrl, 'Image URL must be a valid http(s) link or a /path'),
  linkUrl: z.preprocess(
    blankToUndefined,
    z
      .string({ error: 'Link URL must be text' })
      .trim()
      .max(2048, 'Link URL must be at most 2048 characters')
      .refine(isSafeUrl, 'Link URL must be a valid http(s) link or a /path')
      .optional(),
  ),
  sortOrder: z.preprocess(
    blankToUndefined,
    z.coerce
      .number({ error: 'Sort order must be a number' })
      .int('Sort order must be a whole number')
      .min(-100000, 'Sort order is too small')
      .max(100000, 'Sort order is too large')
      .default(0),
  ),
  status: z
    .enum(BANNER_STATUSES, { error: 'Status must be active or inactive' })
    .default('active'),
});

export type CreateBannerInput = z.infer<typeof createBannerSchema>;
