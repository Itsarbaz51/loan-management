import 'dotenv/config';

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import Employee from '../Model/employee.model.js';
import { ROLES } from '../config/roles.js';

const seedAdmin = async () => {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, MONGODB_URI } =
      process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error('Admin environment variables are missing');
    }

    if (!MONGODB_URI) {
      throw new Error('MONGODB_URI is missing');
    }

    await mongoose.connect(MONGODB_URI);

    const existingAdmin = await Employee.findOne({
      role: ROLES.ADMIN,
    });

    if (existingAdmin) {
      console.log('Admin already exists');
      return;
    }

    const password = await bcrypt.hash(ADMIN_PASSWORD, 12);

    const admin = await Employee.create({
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
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

seedAdmin();
