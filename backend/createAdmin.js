// backend/createAdmin.js
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config({ path: './config/config.env' });

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('🔌 Connected to MongoDB...');

    // Admin accounts to create
    const adminAccounts = [
      {
        name: 'Demo Admin',
        email: 'admin@demo.com',
        password: 'admin123',
        role: 'admin'
      },
      {
        name: 'Saksham Nanda',
        email: 'sakshamnnda01@gmail.com',
        password: 'saksham@123',
        role: 'admin'
      }
    ];

    // Process each admin account
    for (const account of adminAccounts) {
      // Check if admin already exists
      const existingAdmin = await User.findOne({ email: account.email });
      
      if (existingAdmin) {
        console.log(`ℹ️  Admin user ${account.email} already exists`);
      } else {
        // Create admin user
        await User.create({
          name: account.name,
          email: account.email,
          password: account.password,
          passwordConfirm: account.password, // This will be hashed by the pre-save hook
          role: account.role
        });
        console.log(`✅ Created admin user: ${account.email}`);
      }
    }

    console.log('\nAdmin accounts:');
    console.log('1. Email: admin@demo.com, Password: admin123');
    console.log('2. Email: sakshamnnda01@gmail.com, Password: saksham@123\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

createAdmin();