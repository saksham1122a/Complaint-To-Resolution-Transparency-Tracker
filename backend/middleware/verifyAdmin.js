const AppError = require('../utils/appError');

const verifyAdmin = (req, res, next) => {
  // Check if user exists and has admin role
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }

  if (req.user.role !== 'admin') {
    return next(new AppError('Admin access required. You do not have permission to perform this action.', 403));
  }

  next();
};

module.exports = verifyAdmin;
