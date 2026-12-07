BEGIN;

CREATE TABLE IF NOT EXISTS banners (
    id          UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
    image_url   VARCHAR(2048) NOT NULL,
    link_url    VARCHAR(2048),
    status      VARCHAR(20)   NOT NULL DEFAULT 'active',
    sort_order  INT           NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT now(),

    CONSTRAINT banners_image_url_check
        CHECK (length(btrim(image_url)) > 0),
    CONSTRAINT banners_status_check
        CHECK (status IN ('active', 'inactive'))
);

-- The lobby reads "active banners, in display order".
CREATE INDEX IF NOT EXISTS idx_banners_status_sort
    ON banners (status, sort_order, created_at);

COMMENT ON TABLE  banners            IS 'Operator-managed slides for the player Lobby banner slider.';
COMMENT ON COLUMN banners.image_url  IS 'http(s) URL or site-relative path of the slide image.';
COMMENT ON COLUMN banners.link_url   IS 'Optional http(s) URL or site-relative path opened when the slide is clicked. NULL -> not clickable.';
COMMENT ON COLUMN banners.status     IS 'active (shown in the Lobby slider) | inactive (admin-only).';
COMMENT ON COLUMN banners.sort_order IS 'Ascending display order in the slider; ties fall back to created_at.';

COMMIT;
