-- Tables for the admin panel in Netlify DB (Postgres).
-- Run this once in Netlify > your project > Database > SQL editor (the panel also creates them by itself).
-- Then add your first account: run  node tools/admin-user.mjs add you@reachgiant.com "Your Name" --sql
-- on your computer and paste the INSERT line it prints into the same SQL editor.

CREATE TABLE IF NOT EXISTS admin_users (
  id            SERIAL PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,          -- always stored in lower case
  name          TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,                 -- scrypt hash, never the password itself
  active        BOOLEAN NOT NULL DEFAULT TRUE, -- FALSE blocks the account
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login    TIMESTAMPTZ,
  avatar        TEXT NOT NULL DEFAULT ''         -- profile photo (small picture as a data: address)
);
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS avatar TEXT NOT NULL DEFAULT '';

-- Every login attempt, used to slow down password guessing (8 wrong tries in 15 minutes)
CREATE TABLE IF NOT EXISTS admin_login_attempts (
  id    BIGSERIAL PRIMARY KEY,
  email TEXT NOT NULL DEFAULT '',
  ip    TEXT NOT NULL DEFAULT '',
  ok    BOOLEAN NOT NULL,
  at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_login_attempts_at ON admin_login_attempts (at);

-- Website content edited in the admin panel: blog posts, page changes, menu & footer.
-- One row per item; data holds the item as JSON text. The panel fills this table by itself
-- the first time it opens (it imports the content/ folder of the website).
CREATE TABLE IF NOT EXISTS content_items (
  collection TEXT NOT NULL,                      -- 'blog', 'pages' or 'settings'
  slug       TEXT NOT NULL,                      -- the post's address, the page's name, or 'site'
  data       TEXT NOT NULL,                      -- JSON: the saved version
  live_data  TEXT,                               -- JSON: the version on the website (empty = not published yet)
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (collection, slug)
);

-- Pictures uploaded in the admin (stored here, written to assets/images/uploads/ when publishing)
CREATE TABLE IF NOT EXISTS media (
  name       TEXT PRIMARY KEY,
  mime       TEXT NOT NULL,
  size       INTEGER NOT NULL DEFAULT 0,
  data       TEXT NOT NULL,                      -- the picture, base64
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by TEXT NOT NULL DEFAULT ''
);

-- Each time someone presses Publish
CREATE TABLE IF NOT EXISTS publish_log (
  id      BIGSERIAL PRIMARY KEY,
  at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  by_user TEXT NOT NULL DEFAULT '',
  ok      BOOLEAN NOT NULL,
  note    TEXT NOT NULL DEFAULT ''
);

-- Picture details edited on the Pictures screen (alt text and title)
ALTER TABLE media ADD COLUMN IF NOT EXISTS alt TEXT NOT NULL DEFAULT '';
ALTER TABLE media ADD COLUMN IF NOT EXISTS title TEXT NOT NULL DEFAULT '';

-- Account roles: admin, editor or author (existing accounts stay admins)
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'admin';

-- Contact form messages (admin panel: Form entries)
CREATE TABLE IF NOT EXISTS form_submissions (id TEXT PRIMARY KEY, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), form TEXT NOT NULL DEFAULT 'contact', name TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', company TEXT NOT NULL DEFAULT '', budget TEXT NOT NULL DEFAULT '', interests TEXT NOT NULL DEFAULT '', message TEXT NOT NULL DEFAULT '', page TEXT NOT NULL DEFAULT '', ip TEXT NOT NULL DEFAULT '', user_agent TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'new', mail_admin TEXT NOT NULL DEFAULT '', mail_user TEXT NOT NULL DEFAULT '');
CREATE INDEX IF NOT EXISTS form_submissions_created ON form_submissions (created_at);

-- Admin panel settings (email settings for the contact form; the password is stored encrypted)
CREATE TABLE IF NOT EXISTS admin_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT '', updated_by TEXT NOT NULL DEFAULT '');

-- MCP access tokens (hash only)
CREATE TABLE IF NOT EXISTS mcp_tokens (id TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '', prefix TEXT NOT NULL DEFAULT '', token_hash TEXT NOT NULL UNIQUE, user_email TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT '', created_by TEXT NOT NULL DEFAULT '', last_used TEXT NOT NULL DEFAULT '');
ALTER TABLE mcp_tokens ADD COLUMN IF NOT EXISTS scope TEXT NOT NULL DEFAULT 'content';
ALTER TABLE mcp_tokens ADD COLUMN IF NOT EXISTS secret TEXT NOT NULL DEFAULT '';
