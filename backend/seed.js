// backend/seed.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config({ path: './config/config.env' });

const seedAdmin = async () => {
  try {
    const DB = process.env.DATABASE.replace('<PASSWORD>', process.env.DATABASE_PASSWORD || '');
    await mongoose.connect(DB, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('MongoDB connected for seeding...');

    const existingAdmin = await User.findOne({ email: 'sakshamnnda01@gmail.com' });
    if (existingAdmin) {
      console.log('Permanent admin already exists');
      return;
    }

    const hashedPassword = await bcrypt.hash('saksham@12345', 12);
    const admin = await User.create({
      name: 'Permanent Admin',
      email: 'sakshamnnda01@gmail.com',
      password: hashedPassword,
      passwordConfirm: 'saksham@12345',
      role: 'admin',
      active: true
    });

    console.log('Permanent admin created successfully!');
    console.log('Email: sakshamnnda01@gmail.com');
    console.log('Password: saksham@12345');
  } catch (err) {
    console.error('Seeding error:', err);
  } finally {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  }
};

seedAdmin();
