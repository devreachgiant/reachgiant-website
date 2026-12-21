-- MCP tokens can be "content" (content only) or "full" (also accounts, email settings and tokens). Existing tokens stay "content".
ALTER TABLE mcp_tokens ADD COLUMN IF NOT EXISTS scope TEXT NOT NULL DEFAULT 'content';
