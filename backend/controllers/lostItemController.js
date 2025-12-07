// backend/controllers/lostItemController.js
const LostItem = require('../models/LostItem');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

// Public: submit a lost item
exports.createLostItem = catchAsync(async (req, res, next) => {
  const payload = {
    title: req.body.title || req.body.itemName, // Fallback to itemName for backward compatibility
    itemName: req.body.itemName,
    category: req.body.category,
    location: req.body.location,
    description: req.body.description,
    contactEmail: req.body.contactEmail,
    image: req.body.image,
    submittedBy: req.body.submittedBy,
    dateFound: req.body.dateFound || Date.now(),
  };
  if (req.user) payload.createdBy = req.user.id;

  const item = await LostItem.create(payload);
  res.status(201).json({ status: 'success', data: item });
});

// Admin: list all
exports.getAllLostItems = catchAsync(async (req, res, next) => {
  const items = await LostItem.find().sort({ createdAt: -1 });
  res.status(200).json({ status: 'success', results: items.length, data: items });
});

// Admin: get one
exports.getLostItemById = catchAsync(async (req, res, next) => {
  const item = await LostItem.findById(req.params.id);
  if (!item) return next(new AppError('Lost item not found', 404));
  res.status(200).json({ status: 'success', data: item });
});

// Admin: update fields
exports.updateLostItem = catchAsync(async (req, res, next) => {
  // If title is not provided but itemName is, use itemName as title
  if (req.body.itemName && !req.body.title) {
    req.body.title = req.body.itemName;
  }
  
  const item = await LostItem.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) return next(new AppError('Lost item not found', 404));
  res.status(200).json({ status: 'success', data: item });
});

// Admin: update status
exports.updateLostItemStatus = catchAsync(async (req, res, next) => {
  const { status } = req.body;
  if (!['claimed', 'unclaimed'].includes(status)) {
    return next(new AppError('Invalid status value', 400));
  }
  const item = await LostItem.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );
  if (!item) return next(new AppError('Lost item not found', 404));
  res.status(200).json({ status: 'success', data: item });
});

// Admin: delete
exports.deleteLostItem = catchAsync(async (req, res, next) => {
  const deleted = await LostItem.findByIdAndDelete(req.params.id);
  if (!deleted) return next(new AppError('Lost item not found', 404));
  res.status(204).json({ status: 'success', data: null });
});