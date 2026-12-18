import asyncHandler from '../lib/AsyncHandler.js';

import * as vehicleService from '../services/vehicle.service.js';

import {
  syncVehicles,
  isVehicleSyncRunning,
} from '../services/vehicleSync.service.js';

export const getVehicleTypes = asyncHandler(
  async (req, res) => {
    const types = await vehicleService.getVehicleTypes();

    return res.status(200).json({
      success: true,
      message: 'Vehicle types fetched successfully',
      data: types,
    });
  },
);

export const getVehicleBrands = asyncHandler(
  async (req, res) => {
    const result = await vehicleService.getVehicleBrands(
      req.query,
    );

    return res.status(200).json({
      success: true,
      message: 'Vehicle brands fetched successfully',
      data: result.brands,
      pagination: result.pagination,
    });
  },
);

export const getVehicleModels = asyncHandler(
  async (req, res) => {
    const result = await vehicleService.getVehicleModels(
      req.query,
    );

    return res.status(200).json({
      success: true,
      message: 'Vehicle models fetched successfully',
      data: result.models,
      pagination: result.pagination,
    });
  },
);

export const getVehicleModelById = asyncHandler(
  async (req, res) => {
    const model = await vehicleService.getVehicleModelById(
      req.params.id,
    );

    return res.status(200).json({
      success: true,
      message: 'Vehicle model fetched successfully',
      data: model,
    });
  },
);

export const getVehicleStats = asyncHandler(
  async (req, res) => {
    const stats = await vehicleService.getVehicleStats();

    return res.status(200).json({
      success: true,
      message: 'Vehicle statistics fetched successfully',
      data: stats,
    });
  },
);

export const getVehicleSyncStatus = asyncHandler(
  async (req, res) => {
    const lastSync =
      await vehicleService.getVehicleSyncStatus();

    return res.status(200).json({
      success: true,
      message: 'Vehicle sync status fetched successfully',

      data: {
        isRunning: isVehicleSyncRunning(),
        lastSync,
      },
    });
  },
);

export const startVehicleSync = asyncHandler(
  async (req, res) => {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }

    if (isVehicleSyncRunning()) {
      return res.status(409).json({
        success: false,
        message: 'Vehicle sync is already running',
      });
    }

    void syncVehicles().catch((error) => {
      console.error(
        'Manual vehicle sync failed:',
        error.message,
      );
    });

    return res.status(202).json({
      success: true,
      message: 'Vehicle synchronization started',
    });
  },
);