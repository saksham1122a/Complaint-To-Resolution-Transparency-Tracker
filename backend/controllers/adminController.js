// backend/controllers/adminController.js
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

// ===== Users =====
exports.getAllUsers = catchAsync(async (req, res, next) => {
  const users = await User.find().select('+active');
  res.status(200).json({ status: 'success', results: users.length, data: users });
});

exports.getUserById = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id).select('+active');
  if (!user) return next(new AppError('User not found', 404));
  res.status(200).json({ status: 'success', data: user });
});

exports.createAdmin = catchAsync(async (req, res, next) => {
  const { name, email, password, role } = req.body;
  const user = await User.create({ name, email, password, passwordConfirm: password, role: role || 'admin' });
  res.status(201).json({ status: 'success', data: user });
});

exports.updateUserRole = catchAsync(async (req, res, next) => {
  const { role } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true });
  if (!user) return next(new AppError('User not found', 404));
  res.status(200).json({ status: 'success', data: user });
});

exports.updateUserStatus = catchAsync(async (req, res, next) => {
  const { active } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { active }, { new: true, runValidators: true });
  if (!user) return next(new AppError('User not found', 404));
  res.status(200).json({ status: 'success', data: user });
});

exports.deleteUser = catchAsync(async (req, res, next) => {
  await User.findByIdAndDelete(req.params.id);
  res.status(204).json({ status: 'success', data: null });
});

// ===== Complaints =====
exports.getAllComplaints = catchAsync(async (req, res, next) => {
  const complaints = await Complaint.find().populate('createdBy assignedTo', 'name email');
  res.status(200).json({ status: 'success', results: complaints.length, data: complaints });
});

exports.getComplaintById = catchAsync(async (req, res, next) => {
  const complaint = await Complaint.findById(req.params.id).populate('createdBy assignedTo', 'name email');
  if (!complaint) return next(new AppError('Complaint not found', 404));
  res.status(200).json({ status: 'success', data: complaint });
});

exports.updateComplaintStatus = catchAsync(async (req, res, next) => {
  const { status } = req.body;
  const complaint = await Complaint.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
  if (!complaint) return next(new AppError('Complaint not found', 404));
  res.status(200).json({ status: 'success', data: complaint });
});

exports.deleteComplaint = catchAsync(async (req, res, next) => {
  await Complaint.findByIdAndDelete(req.params.id);
  res.status(204).json({ status: 'success', data: null });
});

// ===== Dashboard / Stats =====
exports.getDashboardStats = catchAsync(async (req, res, next) => {
  const totalUsers = await User.countDocuments();
  const totalComplaints = await Complaint.countDocuments();
  const pendingComplaints = await Complaint.countDocuments({ status: 'pending' });
  const resolvedComplaints = await Complaint.countDocuments({ status: 'resolved' });

  res.status(200).json({
    status: 'success',
    data: { totalUsers, totalComplaints, pendingComplaints, resolvedComplaints }
  });
});

// ===== Settings / Backup =====
exports.getSettings = catchAsync(async (req, res, next) => {
  res.status(200).json({ status: 'success', data: { siteName: 'Complaint Tracker' } });
});

exports.updateSettings = catchAsync(async (req, res, next) => {
  res.status(200).json({ status: 'success', data: { ...req.body } });
});

exports.createBackup = catchAsync(async (req, res, next) => {
  // Example placeholder: you can implement actual DB backup logic here
  res.status(200).json({ status: 'success', message: 'Backup created successfully' });
});

exports.restoreBackup = catchAsync(async (req, res, next) => {
  // Example placeholder: implement restore logic using uploaded file
  res.status(200).json({ status: 'success', message: 'Backup restored successfully' });
});

// ===== Logs =====
exports.getSystemLogs = catchAsync(async (req, res, next) => {
  res.status(200).json({ status: 'success', logs: [] });
});

exports.getErrorLogs = catchAsync(async (req, res, next) => {
  res.status(200).json({ status: 'success', logs: [] });
});

// ===== Stats =====
exports.getUserStats = catchAsync(async (req, res, next) => {
  const users = await User.find();
  res.status(200).json({ status: 'success', results: users.length });
});

exports.getComplaintStats = catchAsync(async (req, res, next) => {
  const stats = await Complaint.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);
  res.status(200).json({ status: 'success', data: stats });
});
