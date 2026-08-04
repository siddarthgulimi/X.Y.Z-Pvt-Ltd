const express = require('express');
const auth = require('basic-auth');
const pool = require('../db/pool');

const router = express.Router();

// Simple Basic-Auth gate. Set ADMIN_USER / ADMIN_PASS in your .env.
// This is an MVP read-only dashboard — swap in a real auth/session
// system before handling anything beyond internal, low-risk viewing.
function requireAdmin(req, res, next) {
  const credentials = auth(req);
  const user = process.env.ADMIN_USER;
  const pass = process.env.ADMIN_PASS;

  if (!user || !pass) {
    return res.status(503).send('Admin panel not configured. Set ADMIN_USER and ADMIN_PASS.');
  }
  if (!credentials || credentials.name !== user || credentials.pass !== pass) {
    res.set('WWW-Authenticate', 'Basic realm="XYZ Admin"');
    return res.status(401).send('Authentication required.');
  }
  next();
}

router.use(requireAdmin);

router.get('/', async (req, res) => {
  try {
    const [enquiries, applicants] = await Promise.all([
      pool.query('SELECT id, name, email, service, message, created_at FROM enquiries ORDER BY created_at DESC LIMIT 100'),
      pool.query('SELECT id, full_name, email, role, resume_path, created_at FROM applicants ORDER BY created_at DESC LIMIT 100'),
    ]);

    res.set('Content-Type', 'text/html').send(renderAdminPage(enquiries.rows, applicants.rows));
  } catch (err) {
    console.error('GET /admin error:', err.message);
    res.status(500).send('Could not load admin data. Check the database connection.');
  }
});

function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function renderAdminPage(enquiries, applicants) {
  const enquiryRows = enquiries.map((e) => `
    <tr>
      <td>${esc(new Date(e.created_at).toLocaleString())}</td>
      <td>${esc(e.name)}</td>
      <td>${esc(e.email)}</td>
      <td>${esc(e.service)}</td>
      <td>${esc(e.message)}</td>
    </tr>`).join('');

  const applicantRows = applicants.map((a) => `
    <tr>
      <td>${esc(new Date(a.created_at).toLocaleString())}</td>
      <td>${esc(a.full_name)}</td>
      <td>${esc(a.email)}</td>
      <td>${esc(a.role)}</td>
      <td><a href="/uploads/${esc(a.resume_path)}" target="_blank" rel="noopener">Download resume</a></td>
    </tr>`).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><title>Admin — XYZ Pvt. Ltd.</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 0; background: #EEF2F5; color: #0F2438; }
  header { background: #123255; color: #fff; padding: 20px 32px; }
  main { padding: 32px; max-width: 1100px; margin: 0 auto; }
  h1 { font-size: 1.2rem; margin: 0; }
  h2 { font-size: 1rem; text-transform: uppercase; letter-spacing: 0.04em; color: #5A6B7A; margin: 36px 0 12px; }
  table { width: 100%; border-collapse: collapse; background: #fff; }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #E2E8ED; font-size: 0.85rem; vertical-align: top; }
  th { background: #f7f9fa; text-transform: uppercase; font-size: 0.68rem; color: #5A6B7A; }
</style>
</head>
<body>
<header><h1>XYZ Pvt. Ltd. — Admin (read-only MVP)</h1></header>
<main>
  <h2>Enquiries (${enquiries.length})</h2>
  <table>
    <thead><tr><th>Date</th><th>Name</th><th>Email</th><th>Service</th><th>Message</th></tr></thead>
    <tbody>${enquiryRows || '<tr><td colspan="5">No enquiries yet.</td></tr>'}</tbody>
  </table>

  <h2>Applicants (${applicants.length})</h2>
  <table>
    <thead><tr><th>Date</th><th>Name</th><th>Email</th><th>Role</th><th>Resume</th></tr></thead>
    <tbody>${applicantRows || '<tr><td colspan="5">No applicants yet.</td></tr>'}</tbody>
  </table>
</main>
</body>
</html>`;
}

module.exports = router;
