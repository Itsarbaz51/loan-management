import mongoose from 'mongoose';
import { ROLES } from '../config/roles.js';

const employeeSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: Object.values(ROLES),
      required: true,
    },

    // Employee-level custom permissions
    permissions: {
      type: [String],
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    refreshTokenEncrypted: {
      type: String,
      select: false,
      default: null,
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

employeeSchema.index({ role: 1, isActive: 1 });

const Employee = mongoose.model('Employee', employeeSchema, 'employees');

export default Employee;
