-- =============================================================================
-- 027_promotions.sql
-- Casino Platform — admin-managed promotions / bonuses
--
-- Operators publish promotions (deposit bonuses, tournaments, ...) from the admin
-- panel; players see the active ones on the web app's Promotions page.
--
--   * `status = 'active'`   -> returned by the public GET /api/promotions
--   * `status = 'inactive'` -> kept for the admin list only (a hidden draft)
--
-- This table is display-only: it does not touch the wallet ledger. A bonus is
-- described here, but crediting one is still an operator action.
--
-- Additive and idempotent (safe to re-run).
--
-- Apply with: psql "$DATABASE_URL" -f backend/migrations/027_promotions.sql
-- =============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS promotions (
    id               UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
    title            VARCHAR(120)  NOT NULL,
    description      TEXT          NOT NULL,
    image_url        VARCHAR(2048),
    type             VARCHAR(30)   NOT NULL DEFAULT 'deposit_bonus',
    bonus_percentage NUMERIC(6,2),
    status           VARCHAR(20)   NOT NULL DEFAULT 'active',
    created_at       TIMESTAMPTZ   NOT NULL DEFAULT now(),

    CONSTRAINT promotions_title_check
        CHECK (length(btrim(title)) > 0),
    CONSTRAINT promotions_type_check
        CHECK (type IN ('deposit_bonus', 'tournament', 'cashback', 'free_spins', 'other')),
    CONSTRAINT promotions_status_check
        CHECK (status IN ('active', 'inactive')),
    CONSTRAINT promotions_bonus_percentage_check
        CHECK (bonus_percentage IS NULL OR (bonus_percentage > 0 AND bonus_percentage <= 1000))
);

-- The player page reads "active, newest first".
CREATE INDEX IF NOT EXISTS idx_promotions_status_created
    ON promotions (status, created_at DESC);

COMMENT ON TABLE  promotions                  IS 'Operator-published promotions shown on the player Promotions page.';
COMMENT ON COLUMN promotions.image_url        IS 'Optional http(s) banner image. NULL -> the app renders a gradient for the type.';
COMMENT ON COLUMN promotions.type             IS 'deposit_bonus | tournament | cashback | free_spins | other. Drives the card gradient.';
COMMENT ON COLUMN promotions.bonus_percentage IS 'Headline bonus, e.g. 100 for "+100%". NULL when the promotion has no percentage.';
COMMENT ON COLUMN promotions.status           IS 'active (visible to players) | inactive (admin-only).';

COMMIT;
