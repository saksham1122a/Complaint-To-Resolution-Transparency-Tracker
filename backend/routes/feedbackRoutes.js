// backend/routes/feedbackRoutes.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const feedbackController = require('../controllers/feedbackController');
const authController = require('../controllers/authController');

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    // Accept images and PDFs
    if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only image and PDF files are allowed'), false);
    }
  }
});

// Public route for submitting feedback (no authentication required)
router.post('/', 
  upload.single('attachment'),
  (req, res, next) => {
    // Log the request body and file for debugging
    console.log('Request body:', req.body);
    console.log('Uploaded file:', req.file);
    next();
  },
  feedbackController.createFeedback
);

// Protect all routes after this middleware
router.use(authController.protect);

// Restrict all routes after this to admin only
router.use(authController.restrictTo('admin'));

// Admin routes
router.route('/')
  .get(feedbackController.getAllFeedbacks);

router.route('/:id')
  .get(feedbackController.getFeedbackById)
  .patch(feedbackController.updateFeedbackStatus)
  .delete(feedbackController.deleteFeedback);

module.exports = router;