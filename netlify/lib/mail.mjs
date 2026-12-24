/* Email for the website forms.
   Uses any SMTP mailbox (Google Workspace, Microsoft 365, Zoho, SendGrid, Resend, Mailgun ...).
   The settings are entered in the admin panel (Form entries > Email settings) and kept in the
   admin_settings table; the password is stored encrypted with ADMIN_SESSION_SECRET and never shown again.
   Environment variables work too, for anything not set in the admin:
     SMTP_HOST, SMTP_PORT (465 or 587), SMTP_USER, SMTP_PASS, MAIL_FROM, MAIL_TO (comma separated)
   Without a server, user and password nothing is sent. On your computer the emails are then written
   to .data/outbox/ so you can open them in a browser and see exactly what would have gone out. */
import fs from 'node:fs';
import path from 'node:path';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { query } from './db.mjs';

const LOCAL = process.env.NETLIFY_DEV === 'true' || !(process.env.NETLIFY === 'true' || process.env.AWS_LAMBDA_FUNCTION_NAME);
const list = s => String(s || '').split(/[,;\s]+/).map(x => x.trim()).filter(Boolean);

/* ---------- the stored password: AES-256-GCM with a key made from ADMIN_SESSION_SECRET ---------- */
const key = () => {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('ADMIN_SESSION_SECRET is not set.');
  return createHash('sha256').update('rg-smtp:' + s).digest();
};
export function seal(plain) {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key(), iv);
  const enc = Buffer.concat([c.update(String(plain), 'utf8'), c.final()]);
  return ['v1', iv.toString('base64'), c.getAuthTag().toString('base64'), enc.toString('base64')].join(':');
}
export function unseal(s) {
  try {
    const [v, iv, tag, enc] = String(s || '').split(':');
    if (v !== 'v1') return '';
    const d = createDecipheriv('aes-256-gcm', key(), Buffer.from(iv, 'base64'));
    d.setAuthTag(Buffer.from(tag, 'base64'));
    return Buffer.concat([d.update(Buffer.from(enc, 'base64')), d.final()]).toString('utf8');
  } catch (e) { return ''; }
}

/* ---------- settings: the admin's first, then the environment ---------- */
export async function readSaved() {
  try { const [r] = await query("SELECT value, updated_at, updated_by FROM admin_settings WHERE key = 'smtp'"); return r ? { ...JSON.parse(r.value), _at: r.updated_at, _by: r.updated_by } : {}; }
  catch (e) { return {}; }
}
export async function saveSettings(v, by) {
  const s = JSON.stringify(v), now = new Date().toISOString();
  const [r] = await query("SELECT key FROM admin_settings WHERE key = 'smtp'");
  if (r) await query("UPDATE admin_settings SET value = ?, updated_at = ?, updated_by = ? WHERE key = 'smtp'", [s, now, by]);
  else await query("INSERT INTO admin_settings (key, value, updated_at, updated_by) VALUES ('smtp', ?, ?, ?)", [s, now, by]);
}
export async function mailConfig() {
  const sv = await readSaved();
  const fromAdmin = !!(sv.host && sv.user && sv.pass);
  const c = fromAdmin
    ? { host: sv.host, port: +sv.port || 465, user: sv.user, pass: unseal(sv.pass), source: 'admin' }
    : { host: process.env.SMTP_HOST || '', port: +(process.env.SMTP_PORT || 465), user: process.env.SMTP_USER || '', pass: process.env.SMTP_PASS || '', source: process.env.SMTP_HOST ? 'environment' : '' };
  const user = c.user;
  c.fromName = sv.fromName || 'ReachGiant';
  c.fromEmail = sv.fromEmail || (fromAdmin ? '' : (/<([^>]+)>/.exec(process.env.MAIL_FROM || '') || [, ''])[1]) || user || 'big@reachgiant.com';
  c.to = list(sv.to).length ? list(sv.to) : list(process.env.MAIL_TO).length ? list(process.env.MAIL_TO) : ['big@reachgiant.com'];
  c.confirm = sv.confirm !== false;
  c.ready = !!(c.host && c.user && c.pass);
  return c;
}

/* send(cfg, { to, subject, html, text, replyTo, tag }) -> 'sent' | 'saved to .data/outbox' | 'off' | 'failed: ...' */
export async function send(cfg, { to, subject, html, text, replyTo, tag = 'mail' }) {
  subject = String(subject).replace(/[\r\n]+/g, ' ').slice(0, 200);
  if (!cfg.ready) {
    if (!LOCAL) return 'off';
    try {
      const dir = path.join(process.cwd(), '.data', 'outbox');
      fs.mkdirSync(dir, { recursive: true });
      const file = path.join(dir, new Date().toISOString().replace(/[:.]/g, '-') + '-' + tag + '.html');
      fs.writeFileSync(file, `<!-- To: ${[].concat(to).join(', ')} | Reply-To: ${replyTo || ''} | Subject: ${subject.replace(/--/g, '-')} -->\n` + html);
      return 'saved to .data/outbox';
    } catch (e) { return 'failed: ' + e.message; }
  }
  try {
    const nodemailer = (await import('nodemailer')).default;
    const tr = nodemailer.createTransport({
      host: cfg.host, port: cfg.port, secure: cfg.port === 465, auth: { user: cfg.user, pass: cfg.pass },
      connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000,
    });
    await tr.sendMail({ from: { name: cfg.fromName, address: cfg.fromEmail }, to, subject, html, text, replyTo });
    return 'sent';
  } catch (e) {
    console.error('mail:', e.message);
    return 'failed: ' + String(e.message || e).slice(0, 160);
  }
}

/* a short test message from the admin panel */
export function testMail(name) {
  return { subject: 'Test email from the ReachGiant admin panel',
    html: shell(`<h1 style="margin:0 0 14px;font-size:24px">Email is working.</h1><p style="margin:0">${esc(name || 'Hi')}, this test was sent from the admin panel (Form entries &gt; Email settings). New contact form messages and confirmations will go out the same way.</p>`, 'Email is working.'),
    text: 'Email is working. This test was sent from the ReachGiant admin panel.' };
}

/* ---------- the two emails ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nl = s => esc(s).replace(/\r?\n/g, '<br>');

function shell(inner, preview) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ReachGiant</title></head>
<body style="margin:0;padding:0;background:#F4F1EB;font-family:Inter,Segoe UI,Helvetica,Arial,sans-serif;color:#0F0E0C">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preview)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F1EB;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #E6E1D8">
<tr><td style="background:#0F0E0C;padding:22px 28px"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#D91F0F;margin-right:8px"></span><span style="color:#fff;font-weight:800;font-size:18px;letter-spacing:-.01em">ReachGiant</span></td></tr>
<tr><td style="padding:30px 28px 26px;font-size:16px;line-height:1.6">${inner}</td></tr>
<tr><td style="padding:18px 28px;border-top:1px solid #EFEBE4;color:#7A756C;font-size:12.5px;line-height:1.5">ReachGiant · Digital marketing for SEO, Google Ads, Meta Ads and web design · <a href="https://www.reachgiant.com" style="color:#7A756C">reachgiant.com</a></td></tr>
</table></td></tr></table></body></html>`;
}

const row = (k, v) => `<tr><td style="padding:10px 0;border-bottom:1px solid #EFEBE4;color:#7A756C;font-size:13px;width:150px;vertical-align:top">${esc(k)}</td><td style="padding:10px 0;border-bottom:1px solid #EFEBE4;font-size:15px;vertical-align:top">${v}</td></tr>`;

export function adminMail(e, adminUrl) {
  const html = shell(`
<p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#D91F0F">New website message</p>
<h1 style="margin:0 0 18px;font-size:24px;line-height:1.25">${esc(e.name)} sent a message</h1>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-bottom:20px">
${row('Name', esc(e.name))}
${row('Email', `<a href="mailto:${esc(e.email)}" style="color:#D91F0F">${esc(e.email)}</a>`)}
${row('Business or website', esc(e.company || '-'))}
${row('Monthly budget', esc(e.budget || 'Not sure yet'))}
${row('Interested in', esc(e.interests || 'Not specified'))}
${row('Sent from', esc(e.page || '/contact'))}
</table>
<div style="background:#F7F5F0;border-radius:14px;padding:16px 18px;font-size:15.5px;line-height:1.6">${nl(e.message)}</div>
<p style="margin:22px 0 0"><a href="mailto:${esc(e.email)}?subject=${encodeURIComponent('Re: your message to ReachGiant')}" style="display:inline-block;background:#D91F0F;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:999px;margin-right:8px">Reply to ${esc(String(e.name).split(' ')[0])}</a>
${adminUrl ? `<a href="${esc(adminUrl)}" style="display:inline-block;color:#0F0E0C;font-weight:700;padding:12px 4px">Open in the admin panel</a>` : ''}</p>`, `${e.name}: ${String(e.message).slice(0, 90)}`);
  const text = `New website message\n\nName: ${e.name}\nEmail: ${e.email}\nBusiness or website: ${e.company || '-'}\nMonthly budget: ${e.budget || 'Not sure yet'}\nInterested in: ${e.interests || 'Not specified'}\n\n${e.message}\n\n${adminUrl || ''}`;
  return { subject: `New website message from ${e.name}`, html, text };
}

/* The confirmation to the person who wrote. It does not repeat their message, so the form
   can't be used to send someone else's words to a stranger's inbox. */
export function userMail(e, site) {
  const first = String(e.name).trim().split(/\s+/)[0].slice(0, 40);
  const html = shell(`
<h1 style="margin:0 0 14px;font-size:26px;line-height:1.2">Thanks, ${esc(first)}. We've got your message.</h1>
<p style="margin:0 0 14px">A real person on the ReachGiant team reads every message. We'll reply within one working day, from the people who would actually work on your account.</p>
${e.interests ? `<p style="margin:0 0 14px;color:#4A4741">You told us you're interested in: <b style="color:#0F0E0C">${esc(e.interests)}</b>.</p>` : ''}
<p style="margin:0 0 22px">Rather talk it through? Book a free, 45-minute strategy call at a time that suits you.</p>
<p style="margin:0 0 8px"><a href="https://calendly.com/reach-giant/discovery" style="display:inline-block;background:#D91F0F;color:#fff;text-decoration:none;font-weight:700;padding:13px 22px;border-radius:999px">Book a strategy call</a></p>
<p style="margin:24px 0 0;color:#7A756C;font-size:14px">If you didn't fill in the form on our website, you can ignore this email.</p>`, 'We read every message and reply within one working day.');
  const text = `Thanks, ${first}. We've got your message.\n\nA real person on the ReachGiant team reads every message. We'll reply within one working day.\n\nBook a free 45-minute strategy call: https://calendly.com/reach-giant/discovery\n\n${site || 'https://www.reachgiant.com'}`;
  return { subject: 'Thanks, we got your message | ReachGiant', html, text };
}
