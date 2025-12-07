// backend/routes/adminRoutes.js
const express = require('express');
const adminController = require('../controllers/adminController');
const authController = require('../middleware/auth');
const { uploadSingle } = require('../utils/upload');

const router = express.Router();

// Protect all admin routes
router.use(authController.protect);
router.use(authController.restrictTo('admin'));

// User Management
router.get('/users', adminController.getAllUsers);
router.get('/users/stats', adminController.getUserStats);
router.get('/users/:id', adminController.getUserById);
router.post('/users', adminController.createAdmin);
router.patch('/users/:id/role', adminController.updateUserRole);
router.patch('/users/:id/status', adminController.updateUserStatus);
router.delete('/users/:id', adminController.deleteUser);

// Complaint Management
router.get('/complaints', adminController.getAllComplaints);
router.get('/complaints/stats', adminController.getComplaintStats);
router.get('/complaints/:id', adminController.getComplaintById);
router.patch('/complaints/:id/status', adminController.updateComplaintStatus);
router.delete('/complaints/:id', adminController.deleteComplaint);

// System & Dashboard
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSettings);
router.get('/dashboard/stats', adminController.getDashboardStats);

// Backup & Restore
router.post('/backup', adminController.createBackup);
router.post('/restore', uploadSingle('backupFile'), adminController.restoreBackup);

// Logs
router.get('/logs', adminController.getSystemLogs);
router.get('/logs/error', adminController.getErrorLogs);

module.exports = router;
