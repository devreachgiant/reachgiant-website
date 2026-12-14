-- ReachGiant admin panel tables (Netlify Database applies this on deploy, before publishing).
-- The admin code also creates them if they are missing, so running this twice is safe.

CREATE TABLE IF NOT EXISTS admin_users (id SERIAL PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL DEFAULT '', password_hash TEXT NOT NULL, active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), last_login TIMESTAMPTZ);

ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS avatar TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS admin_login_attempts (id BIGSERIAL PRIMARY KEY, email TEXT NOT NULL DEFAULT '', ip TEXT NOT NULL DEFAULT '', ok BOOLEAN NOT NULL, at TIMESTAMPTZ NOT NULL DEFAULT now());

CREATE INDEX IF NOT EXISTS admin_login_attempts_at ON admin_login_attempts (at);

CREATE TABLE IF NOT EXISTS content_items (collection TEXT NOT NULL, slug TEXT NOT NULL, data TEXT NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_by TEXT NOT NULL DEFAULT '', PRIMARY KEY (collection, slug));

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'content_items' AND column_name = 'live_data') THEN ALTER TABLE content_items ADD COLUMN live_data TEXT; UPDATE content_items SET live_data = data; END IF; END $$;

CREATE TABLE IF NOT EXISTS media (name TEXT PRIMARY KEY, mime TEXT NOT NULL, size INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), created_by TEXT NOT NULL DEFAULT '');

ALTER TABLE media ADD COLUMN IF NOT EXISTS alt TEXT NOT NULL DEFAULT '';

ALTER TABLE media ADD COLUMN IF NOT EXISTS title TEXT NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS publish_log (id BIGSERIAL PRIMARY KEY, at TIMESTAMPTZ NOT NULL DEFAULT now(), by_user TEXT NOT NULL DEFAULT '', ok BOOLEAN NOT NULL, note TEXT NOT NULL DEFAULT '');
