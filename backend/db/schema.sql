-- XYZ Pvt. Ltd. — database schema
-- Run manually with: psql "$DATABASE_URL" -f db/schema.sql
-- (or via `npm run db:init`, see db/init.js)

CREATE TABLE IF NOT EXISTS enquiries (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(200) NOT NULL,
  email       VARCHAR(320) NOT NULL,
  service     VARCHAR(120) NOT NULL,
  message     TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS applicants (
  id            SERIAL PRIMARY KEY,
  full_name     VARCHAR(200) NOT NULL,
  email         VARCHAR(320) NOT NULL,
  role          VARCHAR(150) NOT NULL,
  resume_path   VARCHAR(500) NOT NULL,
  resume_mime   VARCHAR(120) NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_applicants_created_at ON applicants (created_at DESC);
