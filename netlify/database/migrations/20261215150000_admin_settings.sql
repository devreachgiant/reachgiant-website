-- Settings kept by the admin panel, for example the email (SMTP) settings for the contact form.
-- The SMTP password is stored encrypted. Nothing here is copied to the website files.
CREATE TABLE IF NOT EXISTS admin_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT '', updated_by TEXT NOT NULL DEFAULT '');
