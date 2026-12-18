import mongoose from 'mongoose';

import {
  VehicleBrand,
  VehicleModel,
  VehicleSync,
} from '../Model/vehicle.model.js';

import {
  VEHICLE_TYPES,
  VEHICLE_TYPE_VALUES,
} from '../config/vehicleTypes.js';

import { ApiError } from '../lib/ApiError.js';

const escapeRegex = (value) =>
  String(value).replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&',
  );

const validateType = (type) => {
  if (!type) return null;

  if (typeof type !== 'string') {
    throw ApiError.badRequest('Invalid vehicle type');
  }

  const value = type.trim().toUpperCase();

  if (!VEHICLE_TYPE_VALUES.includes(value)) {
    throw ApiError.badRequest('Invalid vehicle type');
  }

  return value;
};

const getPagination = (query) => {
  const page = Math.max(
    1,
    Math.floor(Number(query.page) || 1),
  );

  const limit = Math.min(
    250,
    Math.max(
      1,
      Math.floor(Number(query.limit) || 50),
    ),
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

export const getVehicleTypes = async () => {
  const counts = await VehicleModel.aggregate([
    {
      $match: {
        country: 'IN',
        isActive: true,
      },
    },

    {
      $unwind: '$vehicleTypes',
    },

    {
      $group: {
        _id: '$vehicleTypes',
        count: {
          $sum: 1,
        },
      },
    },
  ]);

  const countMap = new Map(
    counts.map((item) => [
      item._id,
      item.count,
    ]),
  );

  return Object.entries(VEHICLE_TYPES).map(
    ([value, label]) => ({
      value,
      label,
      totalModels: countMap.get(value) || 0,
      available: Boolean(countMap.get(value)),
    }),
  );
};

export const getVehicleBrands = async (filters = {}) => {
  const query = {
    country: 'IN',
    isActive: true,
  };

  const type = validateType(
    filters.type || filters.vehicleType,
  );

  if (type) {
    query.vehicleTypes = type;
  }

  if (filters.search) {
    query.name = {
      $regex: escapeRegex(filters.search),
      $options: 'i',
    };
  }

  const { page, limit, skip } = getPagination(filters);

  const [brands, total] = await Promise.all([
    VehicleBrand.find(query)
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    VehicleBrand.countDocuments(query),
  ]);

  return {
    brands,

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getVehicleModels = async (filters = {}) => {
  const { brandId } = filters;

  if (
    typeof brandId !== 'string' ||
    !mongoose.isObjectIdOrHexString(brandId)
  ) {
    throw ApiError.badRequest(
      'Valid brand ID is required',
    );
  }

  const brand = await VehicleBrand.findOne({
    _id: brandId,
    country: 'IN',
    isActive: true,
  });

  if (!brand) {
    throw ApiError.notFound('Vehicle brand not found');
  }

  const query = {
    country: 'IN',
    isActive: true,
    brandId: brand._id,
  };

  const type = validateType(
    filters.type || filters.vehicleType,
  );

  if (type) {
    query.vehicleTypes = type;
  }

  if (filters.search) {
    query.name = {
      $regex: escapeRegex(filters.search),
      $options: 'i',
    };
  }

  const { page, limit, skip } = getPagination(filters);

  const [models, total] = await Promise.all([
    VehicleModel.find(query)
      .populate('brandId', 'name code')
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    VehicleModel.countDocuments(query),
  ]);

  return {
    models,

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getVehicleModelById = async (id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw ApiError.badRequest('Invalid vehicle model ID');
  }

  const model = await VehicleModel.findOne({
    _id: id,
    country: 'IN',
    isActive: true,
  })
    .populate('brandId', 'name code')
    .lean();

  if (!model) {
    throw ApiError.notFound('Vehicle model not found');
  }

  return model;
};

export const getVehicleStats = async () => {
  const [
    totalBrands,
    totalModels,
    vehicleTypes,
    lastSync,
  ] = await Promise.all([
    VehicleBrand.countDocuments({
      country: 'IN',
      isActive: true,
    }),

    VehicleModel.countDocuments({
      country: 'IN',
      isActive: true,
    }),

    getVehicleTypes(),

    VehicleSync.findOne()
      .sort({ startedAt: -1 })
      .lean(),
  ]);

  return {
    totalBrands,
    totalModels,
    totalVehicleTypes: VEHICLE_TYPE_VALUES.length,
    availableVehicleTypes: vehicleTypes.filter(
      (type) => type.available,
    ).length,
    vehicleTypes,
    lastSync,
  };
};

export const getVehicleSyncStatus = async () =>
  VehicleSync.findOne()
    .sort({ startedAt: -1 })
    .lean();