import { z } from 'zod';

/** Kinds of promotion an operator can publish (also enforced by a CHECK in migration 026). */
export const PROMOTION_TYPES = [
  'deposit_bonus',
  'tournament',
  'cashback',
  'free_spins',
  'other',
] as const;

export type PromotionType = (typeof PROMOTION_TYPES)[number];

export const PROMOTION_STATUSES = ['active', 'inactive'] as const;

export type PromotionStatus = (typeof PROMOTION_STATUSES)[number];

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
 * Only http(s) links are accepted. The URL ends up in an <img src> on the player
 * app, so `javascript:` / `data:` URLs must never be stored.
 */
function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * POST /api/admin/promotions body.
 *
 * `bonusPercentage` also accepts a numeric string (the admin form sends what was
 * typed); `imageUrl` and `bonusPercentage` may be left blank.
 */
export const createPromotionSchema = z.object({
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(1, 'Title is required')
    .max(120, 'Title must be at most 120 characters'),
  description: z
    .string({ error: 'Description is required' })
    .trim()
    .min(1, 'Description is required')
    .max(1000, 'Description must be at most 1000 characters'),
  type: z.enum(PROMOTION_TYPES, {
    error: `Type must be one of: ${PROMOTION_TYPES.join(', ')}`,
  }),
  bonusPercentage: z.preprocess(
    blankToUndefined,
    z.coerce
      .number({ error: 'Bonus % must be a number' })
      .positive('Bonus % must be greater than 0')
      .max(1000, 'Bonus % must be at most 1000')
      .optional(),
  ),
  imageUrl: z.preprocess(
    blankToUndefined,
    z
      .string({ error: 'Image URL must be text' })
      .trim()
      .max(2048, 'Image URL must be at most 2048 characters')
      .refine(isHttpUrl, 'Image URL must be a valid http(s) link')
      .optional(),
  ),
  status: z
    .enum(PROMOTION_STATUSES, { error: 'Status must be active or inactive' })
    .default('active'),
});

export type CreatePromotionInput = z.infer<typeof createPromotionSchema>;
