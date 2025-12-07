const multer = require('multer');
const path = require('path');
const fs = require('fs');
const AppError = require('./appError');

// Ensure upload folder
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const fileFilter = (req, file, cb) => {
  const filetypes = /jpeg|jpg|png|gif|pdf|doc|docx|xls|xlsx/;
  if (filetypes.test(file.mimetype) && filetypes.test(path.extname(file.originalname).toLowerCase())) cb(null, true);
  else cb(new AppError('Invalid file type. Only images and documents allowed.', 400), false);
};

const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter });

const uploadSingle = fieldName => (req, res, next) => {
  upload.single(fieldName)(req, res, err => { if (err) return next(err); next(); });
};

const uploadMultiple = (fieldName, maxCount = 5) => (req, res, next) => {
  upload.array(fieldName, maxCount)(req, res, err => { if (err) return next(err); next(); });
};

module.exports = { upload, uploadSingle, uploadMultiple };
