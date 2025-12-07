const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { promisify } = require('util');
const User = require('../models/User');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// Generate JWT
const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const createSendToken = (user, statusCode, res) => {
  try {
    const token = signToken(user._id);
    console.log('Token generated for user:', user.email); // Debug log

    // Remove password from output
    user.password = undefined;

    res.status(statusCode).json({
      status: 'success',
      token,
      data: {
        user
      }
    });
  } catch (error) {
    console.error('Error in createSendToken:', error);
    throw error; // This will be caught by the catchAsync wrapper
  }
};

// Signup (for normal users)
exports.signup = catchAsync(async (req, res, next) => {
  const { name, email, password, passwordConfirm } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new AppError('Email already in use', 400));
  }

  const newUser = await User.create({ 
    name, 
    email, 
    password, 
    passwordConfirm, 
    role: 'user' 
  });

  createSendToken(newUser, 201, res);
});

// Demo admin credentials
const DEMO_ADMIN = {
  email: 'admin@demo.com',
  password: 'admin123',
  name: 'Demo Admin',
  role: 'admin'
};

// Login
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  console.log('Login attempt for:', email); // Debug log

  // 1) Check if email and password exist
  if (!email || !password) {
    console.log('Missing email or password'); // Debug log
    return next(new AppError('Please provide email and password!', 400));
  }

  // 2) Check if it's the demo admin
if (email === DEMO_ADMIN.email) {
  console.log('Demo admin login attempt');
  try {
    // For demo admin, always use the hardcoded password
    if (password !== DEMO_ADMIN.password) {
      console.log('Incorrect demo admin password');
      return next(new AppError('Incorrect email or password', 401));
    }

    // Find or create demo admin user
    let user = await User.findOne({ email: DEMO_ADMIN.email });
    
    if (!user) {
      console.log('Creating new demo admin user');
      // Create with hashed password
      const hashedPassword = await bcrypt.hash(DEMO_ADMIN.password, 12);
      user = await User.create({
        name: DEMO_ADMIN.name,
        email: DEMO_ADMIN.email,
        password: hashedPassword,
        passwordConfirm: DEMO_ADMIN.password,
        role: DEMO_ADMIN.role,
        active: true
      });
    } else if (!user.password || !user.password.startsWith('$2a$')) {
      // If password is missing or not hashed, update it
      console.log('Updating demo admin password hash');
      user.password = await bcrypt.hash(DEMO_ADMIN.password, 12);
      await user.save({ validateBeforeSave: false });
    }

    // Update last login time
    user.lastLogin = Date.now();
    await user.save({ validateBeforeSave: false });
    
    console.log('Demo admin login successful');
    return createSendToken(user, 200, res);
  } catch (error) {
    console.error('Error in demo admin login:', error);
    return next(new AppError('Error processing demo admin login', 500));
  }
}

  // 3) For regular users
  try {
    const user = await User.findOne({ email }).select('+password +active');
    
    if (!user || !(await user.correctPassword(password, user.password))) {
      console.log('Invalid email or password for regular user'); // Debug log
      return next(new AppError('Incorrect email or password', 401));
    }

    // 4) Check if user is active
    if (!user.active) {
      console.log('User account is not active'); // Debug log
      return next(new AppError('Your account is not active. Please contact support.', 401));
    }

    // 5) Update last login time
    user.lastLogin = Date.now();
    await user.save({ validateBeforeSave: false });

    console.log('Regular user login successful'); // Debug log
    // 6) Send token to client
    createSendToken(user, 200, res);
  } catch (error) {
    console.error('Error in regular user login:', error);
    return next(new AppError('Error processing login', 500));
  }
});

// Protect routes
exports.protect = catchAsync(async (req, res, next) => {
  // 1) Get token and check if it exists
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new AppError('You are not logged in! Please log in to get access.', 401));
  }

  // 2) Verify token
  const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

  // 3) Check if user still exists
  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(new AppError('The user belonging to this token no longer exists.', 401));
  }

  // 4) Check if user changed password after the token was issued
  if (currentUser.changedPasswordAfter(decoded.iat)) {
    return next(new AppError('User recently changed password! Please log in again.', 401));
  }

  // GRANT ACCESS TO PROTECTED ROUTE
  req.user = currentUser;
  next();
});

// Restrict to specific roles
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action', 403)
      );
    }
    next();
  };
};

// Get current user
exports.getMe = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return next(new AppError('No user found with that ID', 404));
  }
  res.status(200).json({
    status: 'success',
    data: {
      user
    }
  });
});

// Logout user
exports.logout = (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Successfully logged out'
  });
};