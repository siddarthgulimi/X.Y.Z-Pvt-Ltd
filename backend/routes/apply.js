const express = require('express');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const pool = require('../db/pool');

const router = express.Router();

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

const ALLOWED_MIME = {
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = ALLOWED_MIME[file.mimetype] || path.extname(file.originalname);
    const unique = crypto.randomBytes(16).toString('hex');
    cb(null, `${Date.now()}-${unique}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  if (ALLOWED_MIME[file.mimetype]) {
    return cb(null, true);
  }
  cb(new Error('INVALID_FILE_TYPE'));
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/apply  (multipart/form-data: fullName, email, role, resume)
router.post('/', (req, res) => {
  upload.single('resume')(req, res, async (err) => {
    if (err) {
      if (err.message === 'INVALID_FILE_TYPE') {
        return res.status(400).json({ success: false, message: 'Resume must be a .pdf or .docx file.' });
      }
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'Resume must be 5MB or smaller.' });
      }
      console.error('Upload error:', err.message);
      return res.status(400).json({ success: false, message: 'Upload failed. Please try again.' });
    }

    const { fullName, email, role } = req.body || {};

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'A resume file is required.' });
    }
    if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Please provide your full name.' });
    }
    if (!email || typeof email !== 'string' || !EMAIL_RE.test(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }
    if (!role || typeof role !== 'string' || role.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Please select a role.' });
    }

    try {
      await pool.query(
        'INSERT INTO applicants (full_name, email, role, resume_path, resume_mime) VALUES ($1, $2, $3, $4, $5)',
        [fullName.trim(), email.trim().toLowerCase(), role.trim(), req.file.filename, req.file.mimetype]
      );
      return res.status(200).json({ success: true, message: 'Application submitted.' });
    } catch (dbErr) {
      console.error('POST /api/apply DB error:', dbErr.message);
      return res.status(500).json({ success: false, message: 'Something went wrong. Please try again later.' });
    }
  });
});

module.exports = router;
