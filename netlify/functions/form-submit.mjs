/* Website forms: POST /api/form/contact
   Saves the message in the database (the admin panel shows it under "Form entries"),
   emails the team (MAIL_TO) and sends the person a short confirmation. See netlify/lib/mail.mjs. */
import { randomUUID } from 'node:crypto';
import { query } from '../lib/db.mjs';
import { json } from '../lib/auth.mjs';
import { send, adminMail, userMail, mailConfig } from '../lib/mail.mjs';

const BUDGETS = ['Under $2,000', '$2,000 to $5,000', '$5,000 to $15,000', '$15,000+'];
const INTERESTS = ['SEO and AI search', 'Google Ads', 'Meta Ads', 'Content writing', 'Web design', 'Not sure yet'];
const EMAIL = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i;
const clip = (v, n) => String(v == null ? '' : v).replace(/\u0000/g, '').trim().slice(0, n);
const oneLine = (v, n) => clip(v, n).replace(/[\r\n\t]+/g, ' ');

export default async (req, context) => {
  if (req.method !== 'POST') return json({ error: 'Not found' }, 404);
  let b = {};
  try { b = await req.json(); } catch (e) { return json({ error: 'Something went wrong. Please try again.' }, 400); }

  // a hidden field people never see: if it is filled in, a robot sent the form
  if (clip(b.website, 200)) return json({ ok: true });

  const e = {
    name: oneLine(b.name, 120), email: oneLine(b.email, 200).toLowerCase(), company: oneLine(b.company, 200),
    budget: BUDGETS.includes(b.budget) ? b.budget : '',
    interests: [].concat(b.interests || []).filter(x => INTERESTS.includes(x)).join(', '),
    message: clip(b.message, 5000), page: oneLine(b.page, 200) || '/contact',
  };
  const bad = {};
  if (e.name.length < 2) bad.name = 'Please tell us your name.';
  if (!EMAIL.test(e.email)) bad.email = 'Please enter a valid email so we can reply.';
  if (e.message.length < 5) bad.message = 'A short message helps us point you the right way.';
  if (Object.keys(bad).length) return json({ error: Object.values(bad)[0], fields: bad }, 400);

  const ip = clip((context && context.ip) || req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for') || '', 80);
  const ua = clip(req.headers.get('user-agent'), 300);
  const now = new Date();

  // at most 5 messages in 10 minutes from one connection or one email address
  const since = new Date(now - 10 * 60e3).toISOString();
  const [c] = await query('SELECT COUNT(*) AS n FROM form_submissions WHERE created_at > ? AND (ip = ? OR email = ?)', [since, ip || '-', e.email]);
  if (+(c && c.n) >= 5) return json({ error: 'You have sent several messages in a short time. Please wait a few minutes, or email team@reachgiant.com.' }, 429);

  const id = randomUUID();
  await query(`INSERT INTO form_submissions (id, created_at, form, name, email, company, budget, interests, message, page, ip, user_agent, status, mail_admin, mail_user)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', '', '')`,
    [id, now.toISOString(), 'contact', e.name, e.email, e.company, e.budget, e.interests, e.message, e.page, ip, ua]);

  // the emails go out after the message is safely saved; a mail problem never loses a message
  const origin = new URL(req.url).origin;
  const a = adminMail(e, origin + '/rg-admin/forms');
  const u = userMail(e, origin);
  const cfg = await mailConfig();
  const [ra, ru] = await Promise.all([
    send(cfg, { to: cfg.to, subject: a.subject, html: a.html, text: a.text, replyTo: e.email, tag: 'team' }),
    cfg.confirm ? send(cfg, { to: e.email, subject: u.subject, html: u.html, text: u.text, replyTo: cfg.to[0], tag: 'confirmation' }) : 'turned off',
  ]);
  try { await query('UPDATE form_submissions SET mail_admin = ?, mail_user = ? WHERE id = ?', [ra, ru, id]); } catch (x) { /* the message is saved either way */ }

  return json({ ok: true });
};

export const config = { path: '/api/form/contact' };
