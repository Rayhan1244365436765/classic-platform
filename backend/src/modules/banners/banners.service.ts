import { AppError } from '../../common/utils/AppError.js';
import { query } from '../../config/db.js';
import type { BannerStatus, CreateBannerInput } from './banners.schema.js';

/**
 * Operator-managed Lobby slider banners (see migration 027_banners).
 *
 * Display-only: nothing here touches the wallet ledger.
 */

export type Banner = {
  id: string;
  imageUrl: string;
  linkUrl: string | null;
  status: BannerStatus;
  sortOrder: number;
  createdAt: string;
};

type BannerRow = {
  id: string;
  image_url: string;
  link_url: string | null;
  status: BannerStatus;
  sort_order: number;
  created_at: Date;
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Selected by every banner query so the mapping is uniform. */
const BANNER_COLUMNS = `
  id,
  image_url,
  link_url,
  status,
  sort_order,
  created_at
`;

function mapBanner(row: BannerRow): Banner {
  return {
    id: row.id,
    imageUrl: row.image_url,
    linkUrl: row.link_url,
    status: row.status,
    sortOrder: row.sort_order,
    createdAt: row.created_at.toISOString(),
  };
}

/** Public: what the Lobby slider shows — active banners in display order. */
export async function listActiveBanners(): Promise<Banner[]> {
  const { rows } = await query<BannerRow>(
    `SELECT ${BANNER_COLUMNS}
       FROM banners
      WHERE status = 'active'
      ORDER BY sort_order ASC, created_at ASC`,
  );

  return rows.map(mapBanner);
}

/** Admin: every banner, including inactive ones, in display order. */
export async function listAllBanners(): Promise<Banner[]> {
  const { rows } = await query<BannerRow>(
    `SELECT ${BANNER_COLUMNS}
       FROM banners
      ORDER BY sort_order ASC, created_at ASC`,
  );

  return rows.map(mapBanner);
}

export async function createBanner(input: CreateBannerInput): Promise<Banner> {
  const { rows } = await query<BannerRow>(
    `INSERT INTO banners (image_url, link_url, status, sort_order)
     VALUES ($1, $2, $3, $4)
     RETURNING ${BANNER_COLUMNS}`,
    [input.imageUrl, input.linkUrl ?? null, input.status, input.sortOrder],
  );

  const row = rows[0];
  if (!row) {
    throw new Error('Banner insert returned no row');
  }

  return mapBanner(row);
}

/** Deletes a banner; a missing (or malformed) id is a 404, never a 500. */
export async function deleteBanner(id: string): Promise<void> {
  if (!UUID_PATTERN.test(id)) {
    throw new AppError('BANNER_NOT_FOUND', 404, 'Banner not found');
  }

  const result = await query('DELETE FROM banners WHERE id = $1', [id]);

  if (result.rowCount === 0) {
    throw new AppError('BANNER_NOT_FOUND', 404, 'Banner not found');
  }
}
