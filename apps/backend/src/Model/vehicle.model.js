import mongoose from 'mongoose';

import {
  VEHICLE_TYPE_VALUES,
  VEHICLE_SOURCES,
} from '../config/vehicleTypes.js';

const sourceValues = Object.values(VEHICLE_SOURCES);

const vehicleBrandSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    country: {
      type: String,
      default: 'IN',
      index: true,
    },

    vehicleTypes: [
      {
        type: String,
        enum: VEHICLE_TYPE_VALUES,
      },
    ],

    sources: [
      {
        type: String,
        enum: sourceValues,
      },
    ],

    isActive: {
      type: Boolean,
      default: true,
    },

    lastSyncedAt: Date,
  },
  {
    timestamps: true,
    collection: 'vehicle_brands',
  },
);

vehicleBrandSchema.index({
  country: 1,
  isActive: 1,
  vehicleTypes: 1,
});

const vehicleModelSchema = new mongoose.Schema(
  {
    brandId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'VehicleBrand',
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    code: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },

    country: {
      type: String,
      default: 'IN',
      index: true,
    },

    vehicleTypes: [
      {
        type: String,
        enum: VEHICLE_TYPE_VALUES,
      },
    ],

    fuelTypes: [String],

    sources: [
      {
        type: String,
        enum: sourceValues,
      },
    ],

    isActive: {
      type: Boolean,
      default: true,
    },

    lastSyncedAt: Date,
  },
  {
    timestamps: true,
    collection: 'vehicle_models',
  },
);

vehicleModelSchema.index(
  {
    brandId: 1,
    code: 1,
  },
  {
    unique: true,
  },
);

vehicleModelSchema.index({
  country: 1,
  isActive: 1,
  vehicleTypes: 1,
});

const vehicleSyncSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: [
        'RUNNING',
        'SUCCESS',
        'PARTIAL',
        'FAILED',
      ],
      default: 'RUNNING',
    },

    startedAt: {
      type: Date,
      default: Date.now,
    },

    completedAt: Date,

    totalBrands: {
      type: Number,
      default: 0,
    },

    totalModels: {
      type: Number,
      default: 0,
    },

    results: [
      {
        source: String,
        status: String,
        records: Number,
        error: String,
      },
    ],

    error: String,
  },
  {
    timestamps: true,
    collection: 'vehicle_sync_logs',
  },
);

vehicleSyncSchema.index({ startedAt: -1 });

export const VehicleBrand = mongoose.model(
  'VehicleBrand',
  vehicleBrandSchema,
);

export const VehicleModel = mongoose.model(
  'VehicleModel',
  vehicleModelSchema,
);

export const VehicleSync = mongoose.model(
  'VehicleSync',
  vehicleSyncSchema,
);

export default VehicleModel;