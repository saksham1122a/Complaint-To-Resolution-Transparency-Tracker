// backend/middleware/authRole.js
const jwt = require('jsonwebtoken');
const asyncHandler = require('./async');
const ErrorResponse = require('../utils/errorResponse');
const User = require('../models/User');

// Protect routes
exports.protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // Set token from Bearer token in header
    token = req.headers.authorization.split(' ')[1];
  }
  // Set token from cookie
  // else if (req.cookies.token) {
  //   token = req.cookies.token;
  // }

  // Make sure token exists
  if (!token) {
    return next(
      new ErrorResponse('Not authorized to access this route', 401)
    );
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from the token
    req.user = await User.findById(decoded.id);

    next();
  } catch (err) {
    return next(
      new ErrorResponse('Not authorized to access this route', 401)
    );
  }
});

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorResponse(
          `User role ${req.user.role} is not authorized to access this route`,
          403
        )
      );
    }
    next();
  };
};

// Set category for the request
exports.setCategory = (category) => {
  return (req, res, next) => {
    req.category = category;
    next();
  };
};

// Check if user has access to the requested category
exports.checkCategoryAccess = (req, res, next) => {
  const userRole = req.user.role;
  
  // Superadmin has access to everything
  if (userRole === 'superadmin') {
    return next();
  }

  // Check if user's role matches the category
  const userCategory = userRole.split('_')[0]; // e.g., 'electricity' from 'electricity_admin'
  if (userCategory === req.category) {
    return next();
  }

  return next(
    new ErrorResponse(
      `User role ${userRole} is not authorized to access ${req.category} resources`,
      403
    )
  );
};