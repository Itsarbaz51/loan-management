import 'dotenv/config';

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';


import User from '../Model/user.model.js';
import { ROLES } from '../config/roles.js';

const seedAdmin = async () => {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('Admin environment variables are missing');
    }
    await mongoose.connect(process.env.MONGODB_URI);

    const existingAdmin = await User.findOne({
      role: ROLES.ADMIN,
    });

    if (existingAdmin) {
      console.log('Admin already exists');
      return;
    }

    const password = await bcrypt.hash(ADMIN_PASSWORD, 12);

    const admin = await User.create({
      employeeId: 'ADMIN-001',
      name: ADMIN_NAME,
      email: ADMIN_EMAIL.toLowerCase(),
      password,
      role: ROLES.ADMIN,
      isActive: true,
    });

    console.log('Super Admin created successfully');
    console.log('Email:', admin.email);
    console.log('Employee ID:', admin.employeeId);
  } catch (error) {
    console.error('Admin seed error:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();
