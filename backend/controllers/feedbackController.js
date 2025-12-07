// backend/controllers/feedbackController.js
const mongoose = require('mongoose');
const Feedback = require('../models/Feedback');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

// Public: submit feedback
exports.createFeedback = catchAsync(async (req, res, next) => {
  // Log the request body for debugging
  console.log('Request body:', req.body);
  
  // Get file if uploaded
  let attachmentData = null;
  if (req.file) {
    attachmentData = {
      filename: req.file.filename,
      path: req.file.path,
      mimetype: req.file.mimetype
    };
  }

  // For multipart/form-data, the fields are available in req.body
  const { category, title, description, priority, teacher, department } = req.body;

  // Basic validation
  if (!category || !title || !description || !department) {
    return next(new AppError('Please provide all required fields', 400));
  }

  const payload = {
    category,
    title,
    description,
    priority: priority || 'medium',
    teacher: teacher || undefined, // Only include if exists
    department,
    attachment: attachmentData || undefined, // Only include if exists
    status: 'pending',
    createdAt: Date.now()
  };
  
  // Add user ID if authenticated
  if (req.user && req.user.id) {
    payload.createdBy = req.user.id;
  }

  const feedback = await Feedback.create(payload);
  
  res.status(201).json({ 
    status: 'success', 
    data: feedback 
  });
});

// Admin: Get all feedbacks with optional status filter
exports.getAllFeedbacks = async (req, res) => {
  try {
    console.log('=== GET /api/v1/feedbacks called ===');
    console.log('Request query:', req.query);
    
    // Get the Feedback model
    const Feedback = mongoose.model('Feedback');
    
    // Check if mongoose is connected
    if (mongoose.connection.readyState !== 1) { // 1 = connected
      console.error('Database not connected. Current state:', 
        ['disconnected', 'connected', 'connecting', 'disconnecting'][mongoose.connection.readyState] || 'unknown'
      );
      return res.status(500).json({
        status: 'error',
        message: 'Database connection not established'
      });
    }
    
    // Build query
    const { status } = req.query;
    let query = {};
    
    // Add status filter if provided
    if (status) {
      // If status is provided, only match that specific status
      query.status = status;
    } else {
      // If no status is provided, get all non-deleted feedbacks
      query.$or = [
        { status: { $exists: false } },
        { status: { $nin: ['deleted'] } }
      ];
    }

    console.log('MongoDB query:', JSON.stringify(query, null, 2));
    
    // Get total count for debugging
    const totalCount = await Feedback.countDocuments(query);
    console.log(`Total feedbacks matching query: ${totalCount}`);
    
    // Execute query with error handling
    let feedbacks = [];
    try {
      feedbacks = await Feedback.find(query)
        .sort({ createdAt: -1 })
        .populate({
          path: 'createdBy',
          select: 'name email',
          options: { lean: true }
        });

    } catch (err) {
      console.error('Error fetching feedbacks:', err);
      return res.status(500).json({
        status: 'error',
        message: 'Failed to fetch feedbacks'
      });
    }

    console.log('Found feedbacks:', feedbacks);
    
    // Transform the data to ensure consistent format
    const formattedFeedbacks = feedbacks.map(feedback => ({
      _id: feedback._id,
      category: feedback.category,
      title: feedback.title,
      description: feedback.description,
      priority: feedback.priority,
      status: feedback.status,
      teacher: feedback.teacher,
      attachment: feedback.attachment,
      createdAt: feedback.createdAt,
      updatedAt: feedback.updatedAt,
      user: feedback.createdBy ? {
        name: feedback.createdBy.name || 'Anonymous',
        email: feedback.createdBy.email || ''
      } : { name: 'Anonymous', email: '' }
    }));

    res.status(200).json({
      status: 'success',
      results: formattedFeedbacks.length,
      data: formattedFeedbacks
    });
  } catch (err) {
    console.error('Error in getAllFeedbacks:', err);
    res.status(400).json({
      status: 'error',
      message: err.message || 'Failed to fetch feedbacks'
    });
  }
};

// Admin: get one
exports.getFeedbackById = catchAsync(async (req, res, next) => {
  const feedback = await Feedback.findById(req.params.id);
  if (!feedback) return next(new AppError('Feedback not found', 404));
  res.status(200).json({ status: 'success', data: feedback });
});

// Admin: delete
exports.deleteFeedback = catchAsync(async (req, res, next) => {
  const deleted = await Feedback.findByIdAndDelete(req.params.id);
  if (!deleted) return next(new AppError('Feedback not found', 404));
  res.status(204).json({ status: 'success', data: null });
});

// Admin: update status
exports.updateFeedbackStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    // Validate status
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid status. Must be one of: pending, approved, rejected'
      });
    }

    // Find and update the feedback
    const feedback = await Feedback.findByIdAndUpdate(
      id,
      { 
        status,
        updatedAt: Date.now()
      },
      { 
        new: true,
        runValidators: true 
      }
    );

    if (!feedback) {
      return res.status(404).json({
        status: 'fail',
        message: 'No feedback found with that ID'
      });
    }

    // Return the updated feedback
    res.status(200).json({
      status: 'success',
      data: {
        feedback
      }
    });

  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message
    });
  }
};