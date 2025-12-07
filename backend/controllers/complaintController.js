const Complaint = require('../models/Complaint');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// Middleware to filter complaints by department
const filterByDepartment = (req, res, next) => {
  // If user is a department admin, filter by their department
  if (req.user && req.user.role === 'department_admin' && req.user.department) {
    req.filter = { department: req.user.department };
  } 
  // Super admin can see all complaints
  else if (req.user && req.user.role === 'admin') {
    req.filter = {};
  }
  next();
};

exports.createComplaint = catchAsync(async (req, res, next) => {
  // Ensure department is set from category if not provided
  const complaintData = {
    ...req.body,
    createdBy: req.user._id,
    department: req.body.department || req.body.category // Use provided department or fallback to category
  };
  
  const complaint = await Complaint.create(complaintData);
  res.status(201).json({ status: 'success', data: complaint });
});

exports.getAllComplaints = catchAsync(async (req, res, next) => {
  const filter = req.filter || {};
  
  // Add additional filters from query params if needed
  if (req.query.category) {
    filter.category = req.query.category;
  }
  if (req.query.status) {
    filter.status = req.query.status;
  }
  
  const complaints = await Complaint.find(filter)
    .populate('createdBy assignedTo', 'name email')
    .sort('-createdAt');
    
  res.status(200).json({ 
    status: 'success', 
    results: complaints.length, 
    data: complaints 
  });
});

// New method for getting complaints by category
exports.getAllCategoryComplaints = catchAsync(async (req, res, next) => {
  // For superadmin, get all complaints of the category
  // For category admin, get only their category's complaints
  const filter = { 
    category: req.category,
    // For non-superadmin, only show complaints assigned to them
    ...(req.user.role !== 'superadmin' && { assignedTo: req.user._id })
  };

  const complaints = await Complaint.find(filter)
    .populate('createdBy', 'name email')
    .populate('assignedTo', 'name email')
    .sort('-createdAt');

  res.status(200).json({
    status: 'success',
    results: complaints.length,
    data: {
      complaints
    }
  });
});

exports.getComplaint = catchAsync(async (req, res, next) => {
  const complaint = await Complaint.findById(req.params.id)
    .populate('createdBy assignedTo', 'name email');
    
  if (!complaint) {
    return next(new AppError('Complaint not found', 404));
  }
  
  // Check if user has permission to view this complaint
  if (req.user.role === 'department_admin' && 
      complaint.department !== req.user.department) {
    return next(new AppError('Not authorized to access this complaint', 403));
  }
  
  res.status(200).json({ status: 'success', data: complaint });
});

exports.updateComplaint = catchAsync(async (req, res, next) => {
  let complaint = await Complaint.findById(req.params.id);
  
  if (!complaint) {
    return next(new AppError('Complaint not found', 404));
  }
  
  // Check if user has permission to update this complaint
  if (req.user.role === 'department_admin' && 
      complaint.department !== req.user.department) {
    return next(new AppError('Not authorized to update this complaint', 403));
  }
  
  // Prevent changing department for department admins
  if (req.user.role === 'department_admin' && 
      req.body.department && 
      req.body.department !== req.user.department) {
    return next(new AppError('Not authorized to change complaint department', 403));
  }
  
  complaint = await Complaint.findByIdAndUpdate(
    req.params.id, 
    { ...req.body, updatedAt: Date.now() },
    { new: true, runValidators: true }
  );
  
  res.status(200).json({ status: 'success', data: complaint });
});

exports.deleteComplaint = catchAsync(async (req, res, next) => {
  const complaint = await Complaint.findById(req.params.id);
  
  if (!complaint) {
    return next(new AppError('Complaint not found', 404));
  }
  
  // Only allow deletion by super admin or the creator
  if (req.user.role !== 'admin' && 
      String(complaint.createdBy) !== String(req.user._id)) {
    return next(new AppError('Not authorized to delete this complaint', 403));
  }
  
  await Complaint.findByIdAndDelete(req.params.id);
  res.status(204).json({ status: 'success', data: null });
});

// Get statistics for dashboard
exports.getDashboardStats = catchAsync(async (req, res, next) => {
  const match = {};
  
  // Apply department filter for department admins
  if (req.user.role === 'department_admin') {
    match.department = req.user.department;
  }
  
  const stats = await Complaint.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        departments: { 
          $push: { 
            department: '$department',
            count: 1
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        status: '$_id',
        count: 1
      }
    }
  ]);
  
  res.status(200).json({
    status: 'success',
    data: stats
  });
});

// Add the filter middleware
exports.filterByDepartment = filterByDepartment;