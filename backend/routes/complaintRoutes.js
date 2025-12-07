// backend/routes/complaintRoutes.js
const express = require('express');
const complaintController = require('../controllers/complaintController');
const authController = require('../controllers/authController');

const router = express.Router();

// Protect all routes
router.use(authController.protect);

router.route('/')
  .get(complaintController.getAllComplaints)
  .post(complaintController.createComplaint);

router.route('/:id')
  .get(complaintController.getComplaint)
  .patch(complaintController.updateComplaint)
  .delete(complaintController.deleteComplaint);

module.exports = router;
