const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: './config/config.env' });

const User = require('./models/User');

const MONGODB_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/complaint-tracker';

const resetAdminPassword = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected...');

    const email = 'sakshamnnda01@gmail.com';
    const newPassword = 'admin123'; // New password to set
    
    console.log('Hashing new password...');
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    console.log('Updating user...');
    // Update the user with the new password and ensure active is true
    const result = await User.updateOne(
      { email },
      { 
        $set: { 
          password: hashedPassword,
          active: true,
          passwordChangedAt: Date.now() - 1000
        }
      }
    );

    if (result.matchedCount === 0) {
      console.log('❌ User not found with email:', email);
      await mongoose.disconnect();
      return process.exit(1);
    }

    console.log('\n✅ Password updated successfully!');
    console.log(`📧 Email: ${email}`);
    console.log(`🔑 New Password: ${newPassword}\n`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    console.error('Error details:', err);
    process.exit(1);
  }
};

process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  process.exit(1);
});

resetAdminPassword();