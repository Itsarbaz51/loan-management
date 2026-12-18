import express from 'express';

import {
  getVehicleTypes,
  getVehicleBrands,
  getVehicleModels,
  getVehicleModelById,
  getVehicleStats,
  getVehicleSyncStatus,
  startVehicleSync,
} from '../controllers/vehicle.controller.js';

const router = express.Router();

router.get('/types', getVehicleTypes);

router.get('/brands', getVehicleBrands);

router.get('/models', getVehicleModels);

router.get('/models/:id', getVehicleModelById);

router.get('/stats', getVehicleStats);

router.get('/sync-status', getVehicleSyncStatus);

router.post('/sync', startVehicleSync);

export default router;