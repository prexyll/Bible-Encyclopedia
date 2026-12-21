-- FOT media catalog proposal, intentionally NOT applied to existing v1/v2 databases.
-- Future migration must use a separate reviewed candidate, never mutate production.
CREATE TABLE media_asset (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 240),
  media_type TEXT NOT NULL CHECK(media_type IN ('video','audio','image','youtube')),
  source TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  rights TEXT NOT NULL DEFAULT 'unreviewed',
  attribution TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX media_asset_type ON media_asset(media_type);
-- Application validation enforces HTTPS YouTube host allowlisting and safe media/ paths.
-- A future migration should include SQL-level checks and reviewed export parity.
