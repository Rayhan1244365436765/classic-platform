import { AppError } from '../../common/utils/AppError.js';
import { query } from '../../config/db.js';
import type {
  CreatePromotionInput,
  PromotionStatus,
  PromotionType,
} from './promotions.schema.js';

/**
 * Operator-published promotions (see migration 026).
 *
 * Display-only: nothing here touches the wallet ledger.
 */

export type Promotion = {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  type: PromotionType;
  /** Headline bonus, e.g. 100 for "+100%"; null when the promotion has none. */
  bonusPercentage: number | null;
  status: PromotionStatus;
  createdAt: string;
};

type PromotionRow = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  type: PromotionType;
  /** NUMERIC comes back from pg as a string. */
  bonus_percentage: string | null;
  status: PromotionStatus;
  created_at: Date;
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Selected by every promotion query so the mapping is uniform. */
const PROMOTION_COLUMNS = `
  id,
  title,
  description,
  image_url,
  type,
  bonus_percentage,
  status,
  created_at
`;

function mapPromotion(row: PromotionRow): Promotion {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    imageUrl: row.image_url,
    type: row.type,
    bonusPercentage: row.bonus_percentage === null ? null : Number(row.bonus_percentage),
    status: row.status,
    createdAt: row.created_at.toISOString(),
  };
}

/** Public: what players see — active promotions, newest first. */
export async function listActivePromotions(): Promise<Promotion[]> {
  const { rows } = await query<PromotionRow>(
    `SELECT ${PROMOTION_COLUMNS}
       FROM promotions
      WHERE status = 'active'
      ORDER BY created_at DESC`,
  );

  return rows.map(mapPromotion);
}

/** Admin: every promotion, including inactive ones, newest first. */
export async function listAllPromotions(): Promise<Promotion[]> {
  const { rows } = await query<PromotionRow>(
    `SELECT ${PROMOTION_COLUMNS}
       FROM promotions
      ORDER BY created_at DESC`,
  );

  return rows.map(mapPromotion);
}

export async function createPromotion(input: CreatePromotionInput): Promise<Promotion> {
  const { rows } = await query<PromotionRow>(
    `INSERT INTO promotions (title, description, image_url, type, bonus_percentage, status)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING ${PROMOTION_COLUMNS}`,
    [
      input.title,
      input.description,
      input.imageUrl ?? null,
      input.type,
      input.bonusPercentage ?? null,
      input.status,
    ],
  );

  const row = rows[0];
  if (!row) {
    throw new Error('Promotion insert returned no row');
  }

  return mapPromotion(row);
}

/** Deletes a promotion; a missing (or malformed) id is a 404, never a 500. */
export async function deletePromotion(id: string): Promise<void> {
  if (!UUID_PATTERN.test(id)) {
    throw new AppError('PROMOTION_NOT_FOUND', 404, 'Promotion not found');
  }

  const result = await query('DELETE FROM promotions WHERE id = $1', [id]);

  if (result.rowCount === 0) {
    throw new AppError('PROMOTION_NOT_FOUND', 404, 'Promotion not found');
  }
}
