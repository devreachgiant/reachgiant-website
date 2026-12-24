-- An encrypted copy of each MCP token (AES-256-GCM, key from ADMIN_SESSION_SECRET), so an admin can copy it again later.
ALTER TABLE mcp_tokens ADD COLUMN IF NOT EXISTS secret TEXT NOT NULL DEFAULT '';
