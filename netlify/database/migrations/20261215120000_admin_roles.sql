-- Account roles for the admin panel: admin (everything), editor (content and publishing),
-- author (blog posts and pictures; their changes wait for an admin or editor to publish).
-- Existing accounts stay admins.
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'admin';
