const express = require('express');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const AppError = require('./utils/appError');

// Load environment variables
dotenv.config({ path: './config/config.env' });

// Import models
require('./models/Feedback');
const User = require('./models/User');

// Import routes
const authRoutes = require('./routes/authRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const lostItemRoutes = require('./routes/lostItemRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

// CORS configuration
const corsOptions = {
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  credentials: true
};

// Apply CORS middleware with preflight handling
app.use((req, res, next) => {
  // Set CORS headers
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept');
  res.header('Access-Control-Allow-Credentials', 'true');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  
  next();
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(helmet());
app.use(morgan('dev'));

// Request logging
app.use((req, res, next) => {
  console.log(`\n--- New Request: ${new Date().toISOString()} ---`);
  console.log(`Method: ${req.method} ${req.path}`);
  console.log('Headers:', {
    authorization: req.headers.authorization ? 'Token present' : 'No token',
    'content-type': req.headers['content-type'],
    origin: req.headers.origin
  });
  next();
});

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve static files
app.use('/uploads', express.static(uploadsDir));

// Test route
app.get('/api/v1/test', (req, res) => {
  console.log('Test route hit!');
  res.json({ message: 'Test route works!' });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/feedback', feedbackRoutes);
app.use('/api/v1/lost-items', lostItemRoutes);
app.use('/api/v1/users', userRoutes);

// Error handler
app.use(require('./middleware/error'));

// Connect to DB and create admin user
const DB = process.env.DATABASE.replace('<PASSWORD>', process.env.DATABASE_PASSWORD || '');
mongoose
  .connect(DB)
  .then(async () => {
    console.log('DB connected');

    try {
      // Ensure permanent admin
      const adminEmail = 'sakshamnnda01@gmail.com';
      const adminPassword = 'saksham@123';
      
      console.log('Ensuring admin user exists...');
      
      // Check if admin exists
      let admin = await User.findOne({ email: adminEmail });
      
      if (!admin) {
        console.log('Creating new admin user...');
        const hashedPassword = await bcrypt.hash(adminPassword, 12);
        
        admin = await User.create({
          name: 'Saksham Admin',
          email: adminEmail,
          password: hashedPassword,
          passwordConfirm: hashedPassword,
          role: 'admin',
          active: true
        });
        
        console.log('Admin user created:', {
          id: admin._id,
          email: admin.email,
          role: admin.role
        });
      } else {
        console.log('Admin user already exists:', {
          id: admin._id,
          email: admin.email,
          role: admin.role
        });
      }
    } catch (error) {
      console.error('Error in admin setup:', error);
    }
  })
  .catch(err => {
    console.error('DB connection error:', err);
    process.exit(1);
  });

// Start server
const PORT = process.env.PORT || 3001;
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection! 💥 Shutting down...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});