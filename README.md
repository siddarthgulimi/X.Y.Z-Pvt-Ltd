# XYZ Pvt. Ltd. — Corporate Website

Full-stack corporate site: static frontend (HTML5/CSS3/vanilla JS) + a Node.js/Express API
backed by PostgreSQL, matching `XYZ_Project_Documentation.pdf` and the requirements summary.

```
xyz-website/
├── frontend/           # static site (served by Express)
│   ├── index.html, about.html, services.html, industries.html, careers.html, contact.html
│   ├── css/style.css
│   └── js/main.js
└── backend/
    ├── server.js       # Express app + static file serving
    ├── routes/         # contact.js, apply.js, admin.js
    ├── db/              # schema.sql, pool.js, init.js
    ├── uploads/         # resumes land here (gitignored, kept via .gitkeep)
    └── .env.example
```

## Features implemented

- **Home / About / Services / Industries / Careers / Contact** — all six core pages, responsive,
  semantic HTML, SEO meta descriptions.
- **Contact API** — `POST /api/contact`, validates input, inserts into `enquiries` table via
  parameterised query.
- **Careers / resume upload** — `POST /api/apply`, Multer-based multipart upload, strict MIME-type
  allowlist (`.pdf` / `.docx`), 5MB limit, metadata logged to `applicants` table.
- **Admin view** — `GET /admin`, Basic-Auth protected, read-only list of enquiries and applicants
  with resume download links. (MVP — see "Extending" below.)
- **Security basics** — all SQL is parameterised, uploads are MIME-validated and size-capped,
  secrets live in `.env` (never committed).

## Local setup

**Prerequisites:** Node.js 18+, a PostgreSQL instance (local or hosted).

```bash
cd backend
npm install
cp .env.example .env        # then fill in DATABASE_URL (or PG* vars) and ADMIN_USER/ADMIN_PASS
npm run db:init             # applies db/schema.sql
npm start                   # serves the whole site (frontend + API) on http://localhost:3000
```

Open `http://localhost:3000` — the frontend, `/api/contact`, `/api/apply`, and `/admin` are all
served from the same Express app, so there's no separate frontend dev server or CORS config needed
locally.

## API reference

| Endpoint | Method | Payload | Success response |
|---|---|---|---|
| `/api/contact` | POST | `{ name, email, service, message }` (JSON) | `{ success: true, message: "Enquiry received and logged successfully." }` |
| `/api/apply` | POST | `multipart/form-data`: `fullName`, `email`, `role`, `resume` (file) | `{ success: true, message: "Application submitted." }` |
| `/admin` | GET | Basic Auth (`ADMIN_USER`/`ADMIN_PASS`) | HTML dashboard |
| `/api/health` | GET | — | `{ status: "ok" }` |

## Deploying (AWS, per the architecture doc)

1. **Database:** provision PostgreSQL on RDS, run `npm run db:init` against it once (or apply
   `backend/db/schema.sql` manually with `psql`).
2. **App:** deploy `backend/` (which also serves `frontend/`) to EC2 or Elastic Beanstalk. Set the
   environment variables from `.env.example` in the platform's config — do not upload a `.env` file.
3. **Uploads:** the current setup stores resumes on local disk (`backend/uploads/`). For anything
   beyond a single instance, swap the Multer disk storage in `routes/apply.js` for an S3-backed
   storage engine (`multer-s3`) — this is called out as future scope in the project doc.

## Extending (matches "Future Scope" in the project doc)

- **reCAPTCHA v3** on the contact form + automated email acknowledgment via AWS SES.
- **S3 storage + resume parsing** for the Careers portal instead of local disk.
- **Real admin auth** (sessions/JWT) and content-editing UI, replacing the current read-only
  Basic-Auth dashboard.
- **i18n, dark mode, GSAP animations** on the frontend.

## Pushing to GitHub

From the project root:

```bash
git remote add origin <your-repo-url>
git branch -M main
git push -u origin main
```
