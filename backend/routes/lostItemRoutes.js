// backend/routes/lostItemRoutes.js
const express = require('express');
const lostItemController = require('../controllers/lostItemController');
const auth = require('../middleware/auth');

const router = express.Router();

// Public submit
router.post('/', lostItemController.createLostItem);

// Admin-only management
router.use(auth.protect);
router.use(auth.restrictTo('admin'));  // Changed from auth.verifyAdmin to auth.restrictTo('admin')

router.get('/', lostItemController.getAllLostItems);
router.get('/:id', lostItemController.getLostItemById);
router.patch('/:id', lostItemController.updateLostItem);
router.patch('/:id/status', lostItemController.updateLostItemStatus);
router.delete('/:id', lostItemController.deleteLostItem);

module.exports = router;