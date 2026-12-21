/* MCP endpoint: lets an AI app (Claude, and others that speak MCP) read and edit this website's content,
   with the same rules as the admin panel.

   Address:   /mcp   (also /api/mcp)         Transport: MCP "Streamable HTTP", JSON answers, no sessions.
   Access:    Authorization: Bearer rgmcp_...   Tokens are made on the MCP screen of the admin panel (admins only).
   A token acts as the admin account that made it. Accounts, passwords, email settings and tokens are not reachable
   (admin-api.mjs refuses them for tokens). Publishing on Netlify costs no build credits, like the admin panel. */
import admin from './admin-api.mjs';
import { bearer, checkToken } from '../lib/tokens.mjs';
import { toolsFor, DOCS, ToolError, publicOrigin } from '../lib/mcp-tools.mjs';

export const config = { path: ['/mcp', '/api/mcp'] };

const VERSIONS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id',
  'Cache-Control': 'no-store',
};
const send = (body, status = 200, extra = {}) => new Response(body == null ? null : JSON.stringify(body), { status, headers: { ...CORS, ...(body == null ? {} : { 'Content-Type': 'application/json' }), ...extra } });
const rpcError = (id, code, message) => ({ jsonrpc: '2.0', id: id == null ? null : id, error: { code, message } });

const instructions = site => `This is the content system of the ReachGiant website (${site}). Start with site_overview, then describe_content to learn the fields. Changes are saved as drafts unless publish is true; nothing is on the website until it is published. Before changing an existing item read it with get_content and send the complete item back. Never invent facts for the website; keep the style of the existing posts. Give every picture alt text.`;

async function callTool(req, token, who, name, args) {
  const tool = toolsFor(who.scope).find(t => t.name === name);
  if (!tool) return null;
  const origin = new URL(req.url).origin;
  /* what the tools may use besides the admin API: the public address (follows the domain) and a way to read the site's own pages */
  const ctx = {
    origin: publicOrigin(req),
    fetchText: async path => {
      const r = await fetch(new URL(path, origin), { headers: { 'user-agent': 'reachgiant-mcp' }, cache: 'no-store' });
      if (!r.ok) throw new ToolError('Could not read ' + path + ' from the website (' + r.status + ').');
      return r.text();
    },
  };
  /* run the admin panel's own API in this same process, as the token's account */
  const api = async (method, route, { query = {}, body } = {}) => {
    const u = new URL('/api/cms/' + route, origin);
    Object.entries(query).forEach(([k, v]) => u.searchParams.set(k, String(v)));
    const r = await admin(new Request(u, { method, headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) }));
    let data = null;
    try { data = await r.json(); } catch (e) { data = null; }
    return { status: r.status, data };
  };
  try {
    const out = await tool.run(args || {}, api, ctx);
    return { content: [{ type: 'text', text: typeof out === 'string' ? out : JSON.stringify(out, null, 2) }] };
  } catch (e) {
    if (e instanceof ToolError) return { isError: true, content: [{ type: 'text', text: e.message }] };
    console.error('mcp tool ' + name + ':', e);
    return { isError: true, content: [{ type: 'text', text: 'The tool failed: ' + (e && e.message || e) }] };
  }
}

async function handle(req, token, who, m) {
  const id = m.id;
  const isNote = id === undefined || id === null;
  if (!m || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return isNote ? null : rpcError(id, -32600, 'Invalid request');
  switch (m.method) {
    case 'initialize': {
      const want = m.params && m.params.protocolVersion;
      return { jsonrpc: '2.0', id, result: { protocolVersion: VERSIONS.includes(want) ? want : VERSIONS[0], capabilities: { tools: { listChanged: false } }, serverInfo: { name: 'reachgiant-website', title: 'ReachGiant website', version: '1.0.0' }, instructions: instructions(publicOrigin(req)) } };
    }
    case 'ping': return { jsonrpc: '2.0', id, result: {} };
    case 'tools/list':
      return { jsonrpc: '2.0', id, result: { tools: toolsFor(who.scope).map(t => ({ name: t.name, description: t.description, inputSchema: t.inputSchema, annotations: { readOnlyHint: !t.write, destructiveHint: !!t.write && /^(delete|revoke|update_form)|manage_account/.test(t.name), openWorldHint: false } })) } };
    case 'tools/call': {
      const p = m.params || {};
      const r = await callTool(req, token, who, p.name, p.arguments);
      return r ? { jsonrpc: '2.0', id, result: r } : rpcError(id, -32602, 'Unknown tool (or this token has content access only): ' + p.name);
    }
    case 'resources/list': return { jsonrpc: '2.0', id, result: { resources: [{ uri: 'reachgiant://content-guide', name: 'content-guide', title: 'Content guide', description: 'The content types and fields of this website.', mimeType: 'text/plain' }] } };
    case 'resources/read': {
      const uri = m.params && m.params.uri;
      return uri === 'reachgiant://content-guide' ? { jsonrpc: '2.0', id, result: { contents: [{ uri, mimeType: 'text/plain', text: DOCS }] } } : rpcError(id, -32002, 'Resource not found');
    }
    case 'resources/templates/list': return { jsonrpc: '2.0', id, result: { resourceTemplates: [] } };
    case 'prompts/list': return { jsonrpc: '2.0', id, result: { prompts: [] } };
    default:
      return isNote ? null : rpcError(id, -32601, 'Method not found: ' + m.method);
  }
}

export default async (req) => {
  if (req.method === 'OPTIONS') return send(null, 204);
  const token = bearer(req);
  let who = null;
  try { who = token ? await checkToken(token) : null; } catch (e) { console.error('mcp auth:', e); return send(rpcError(null, -32603, 'The server could not check the token.'), 500); }
  if (!who) return send(rpcError(null, -32001, 'Unauthorized: send "Authorization: Bearer <token>". Create a token on the MCP screen of the admin panel.'), 401, { 'WWW-Authenticate': 'Bearer realm="ReachGiant MCP"' });
  // no server-to-client stream and no sessions: this server only answers POSTed requests
  if (req.method === 'GET') return send(rpcError(null, -32000, 'This server answers POST requests only.'), 405, { Allow: 'POST, OPTIONS' });
  if (req.method === 'DELETE') return send(null, 204);
  if (req.method !== 'POST') return send(rpcError(null, -32000, 'Method not allowed'), 405, { Allow: 'POST, OPTIONS' });

  let msg;
  try { msg = await req.json(); } catch (e) { return send(rpcError(null, -32700, 'Parse error'), 400); }
  try {
    if (Array.isArray(msg)) {
      if (!msg.length) return send(rpcError(null, -32600, 'Empty batch'), 400);
      const out = (await Promise.all(msg.map(m => handle(req, token, who, m)))).filter(Boolean);
      return out.length ? send(out) : send(null, 202);
    }
    const out = await handle(req, token, who, msg);
    return out ? send(out) : send(null, 202);
  } catch (e) {
    console.error('mcp:', e);
    return send(rpcError(msg && msg.id, -32603, 'Internal error: ' + (e && e.message || e)), 500);
  }
};
