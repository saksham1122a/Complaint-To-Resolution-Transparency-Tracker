const express = require('express');
const router = express.Router();
const { protect, authorize, setCategory, checkCategoryAccess } = require('../middleware/authRole');
const complaintController = require('../controllers/complaintController');

// Set category for this route
router.use(setCategory('electricity'));

// Protect all routes with JWT and check category access
router.use(protect);
router.use(checkCategoryAccess);

// Define routes
router.route('/')
  .get(complaintController.getAllCategoryComplaints)
  .post(complaintController.createComplaint);

router.route('/:id')
  .get(complaintController.getComplaint)
  .put(complaintController.updateComplaint)
  .delete(complaintController.deleteComplaint);

module.exports = router;