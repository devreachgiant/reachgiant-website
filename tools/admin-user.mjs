/* Admin accounts for the login page (/rg-admin/login).

   node tools/admin-user.mjs add  someone@reachgiant.com "Their Name"   add an account (asks for a password)
   node tools/admin-user.mjs password someone@reachgiant.com            set a new password
   node tools/admin-user.mjs disable  someone@reachgiant.com            block the account (enable to undo)
   node tools/admin-user.mjs enable   someone@reachgiant.com
   node tools/admin-user.mjs list                                        show all accounts

   On your computer this changes the local database (.data/admin.sqlite).
   For the live site: add --sql and it prints the SQL instead; paste it into
   Netlify DB's SQL editor (Netlify > your project > Database). */
import { createInterface } from 'node:readline';
import { hashPassword } from '../netlify/lib/auth.mjs';
import { query } from '../netlify/lib/db.mjs';

const args = process.argv.slice(2);
const sqlOnly = args.includes('--sql');
const [cmd, emailRaw, ...nameParts] = args.filter(a => a !== '--sql');
const email = String(emailRaw || '').trim().toLowerCase();
const name = nameParts.join(' ').trim();
const lit = s => "'" + String(s).replace(/'/g, "''") + "'";

function ask(q) { // password prompt that does not echo what you type
  return new Promise(res => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = s => { if (s.includes(q)) rl.output.write(s); else rl.output.write(''); };
    rl.question(q, a => { rl.close(); process.stdout.write('\n'); res(a); });
  });
}
async function newPassword() {
  const p = process.env.ADMIN_PASSWORD || await ask('Password (at least 10 characters): ');
  if (p.length < 10) { console.error('The password needs at least 10 characters.'); process.exit(1); }
  if (!process.env.ADMIN_PASSWORD && await ask('Type it again: ') !== p) { console.error('The two passwords are different.'); process.exit(1); }
  return hashPassword(p);
}
const need = () => { if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { console.error('Give an email address.'); process.exit(1); } };
const run = async (sql, params, show) => { if (sqlOnly) console.log('\n' + show + '\n'); else { await query(sql, params); console.log('Done.'); } };

if (cmd === 'add') {
  need(); const h = await newPassword();
  await run('INSERT INTO admin_users (email, name, password_hash) VALUES (?, ?, ?)', [email, name, h],
    `INSERT INTO admin_users (email, name, password_hash) VALUES (${lit(email)}, ${lit(name)}, ${lit(h)});`);
} else if (cmd === 'password') {
  need(); const h = await newPassword();
  await run('UPDATE admin_users SET password_hash = ? WHERE email = ?', [h, email],
    `UPDATE admin_users SET password_hash = ${lit(h)} WHERE email = ${lit(email)};`);
} else if (cmd === 'disable' || cmd === 'enable') {
  need(); const on = cmd === 'enable';
  await run('UPDATE admin_users SET active = ? WHERE email = ?', [on, email],
    `UPDATE admin_users SET active = ${on ? 'TRUE' : 'FALSE'} WHERE email = ${lit(email)};`);
} else if (cmd === 'list') {
  if (sqlOnly) console.log('\nSELECT email, name, active, created_at, last_login FROM admin_users ORDER BY email;\n');
  else console.table(await query('SELECT email, name, active, created_at, last_login FROM admin_users ORDER BY email'));
} else {
  console.log(read());
}
function read() { return 'Usage: node tools/admin-user.mjs add|password|disable|enable|list <email> ["Name"] [--sql]'; }
