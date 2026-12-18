import {
  VehicleBrand,
  VehicleModel,
  VehicleSync,
} from '../Model/vehicle.model.js';

import {
  VEHICLE_SOURCES,
  VEHICLE_TYPE_VALUES,
} from '../config/vehicleTypes.js';

import { fetchTcoVehicles } from '../config/vehicleApi.js';

import {
  fetchRegistrationVehicles,
} from '../config/registrationVehicleApi.js';

const BATCH_SIZE = 500;

let runningSync = null;

const normalizeName = (value) =>
  String(value || '')
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ');

const generateCode = (value) =>
  normalizeName(value)
    .toUpperCase()
    .replace(/[^\p{L}\p{N}]+/gu, '_')
    .replace(/^_+|_+$/g, '');

const isValidName = (name) =>
  Boolean(name) &&
  !/^(unknown|undefined|null|n\/a|na|none|other|not available)$/i.test(
    name,
  );

const prepareRecords = (records) => {
  const uniqueRecords = new Map();

  for (const record of records) {
    const brand = normalizeName(record.brand);
    const model = normalizeName(record.model);

    if (!isValidName(brand) || !isValidName(model)) {
      continue;
    }

    const brandCode = generateCode(brand);
    const modelCode = generateCode(model);

    if (!brandCode || !modelCode) continue;

    const key = JSON.stringify([brandCode, modelCode]);

    const types = (record.vehicleTypes || []).filter(
      (type) => VEHICLE_TYPE_VALUES.includes(type),
    );

    const fuelTypes = [
      ...(record.fuelTypes || []),
      record.fuelType,
    ]
      .filter(Boolean)
      .map((fuel) => normalizeName(fuel).toUpperCase());

    if (!uniqueRecords.has(key)) {
      uniqueRecords.set(key, {
        brand,
        model,
        brandCode,
        modelCode,
        vehicleTypes: [],
        fuelTypes: [],
      });
    }

    const existing = uniqueRecords.get(key);

    existing.vehicleTypes = [
      ...new Set([
        ...existing.vehicleTypes,
        ...(types.length ? types : ['OTHER']),
      ]),
    ];

    existing.fuelTypes = [
      ...new Set([
        ...existing.fuelTypes,
        ...fuelTypes,
      ]),
    ];
  }

  return [...uniqueRecords.values()];
};

const bulkWriteInBatches = async (Model, operations) => {
  for (
    let index = 0;
    index < operations.length;
    index += BATCH_SIZE
  ) {
    await Model.bulkWrite(
      operations.slice(index, index + BATCH_SIZE),
      {
        ordered: false,
      },
    );
  }
};

const saveVehicles = async (records, source) => {
  const vehicles = prepareRecords(records);

  if (!vehicles.length) {
    throw new Error('No valid vehicles found');
  }

  const brandMap = new Map();
  const syncDate = new Date();

  for (const vehicle of vehicles) {
    if (!brandMap.has(vehicle.brandCode)) {
      brandMap.set(vehicle.brandCode, {
        name: vehicle.brand,
        code: vehicle.brandCode,
        vehicleTypes: new Set(),
      });
    }

    const brand = brandMap.get(vehicle.brandCode);

    vehicle.vehicleTypes.forEach((type) => {
      brand.vehicleTypes.add(type);
    });
  }

  const brandOperations = [...brandMap.values()].map(
    (brand) => ({
      updateOne: {
        filter: {
          code: brand.code,
        },

        update: {
          $set: {
            country: 'IN',
            lastSyncedAt: syncDate,
          },

          $setOnInsert: {
            name: brand.name,
            code: brand.code,
            isActive: true,
          },

          $addToSet: {
            vehicleTypes: {
              $each: [...brand.vehicleTypes],
            },
            sources: source,
          },
        },

        upsert: true,
        setDefaultsOnInsert: false,
      },
    }),
  );

  await bulkWriteInBatches(
    VehicleBrand,
    brandOperations,
  );

  const brands = await VehicleBrand.find({
    code: {
      $in: [...brandMap.keys()],
    },
  })
    .select('_id code')
    .lean();

  const brandIds = new Map(
    brands.map((brand) => [
      brand.code,
      brand._id,
    ]),
  );

  const modelOperations = vehicles.map((vehicle) => {
    const brandId = brandIds.get(vehicle.brandCode);

    if (!brandId) {
      throw new Error(
        `Brand not available: ${vehicle.brand}`,
      );
    }

    return {
      updateOne: {
        filter: {
          brandId,
          code: vehicle.modelCode,
        },

        update: {
          $set: {
            country: 'IN',
            lastSyncedAt: syncDate,
          },

          $setOnInsert: {
            name: vehicle.model,
            code: vehicle.modelCode,
            brandId,
            isActive: true,
          },

          $addToSet: {
            vehicleTypes: {
              $each: vehicle.vehicleTypes,
            },

            fuelTypes: {
              $each: vehicle.fuelTypes,
            },

            sources: source,
          },
        },

        upsert: true,
        setDefaultsOnInsert: false,
      },
    };
  });

  await bulkWriteInBatches(
    VehicleModel,
    modelOperations,
  );

  return {
    brands: brandMap.size,
    models: vehicles.length,
  };
};

const performSync = async () => {
  await Promise.all([
    VehicleBrand.init(),
    VehicleModel.init(),
    VehicleSync.init(),
  ]);

  const syncLog = await VehicleSync.create({
    status: 'RUNNING',
    startedAt: new Date(),
  });

  const results = [];

  const sources = [
    {
      name: VEHICLE_SOURCES.INDIA_RTO_SAMPLE,
      fetchData: fetchRegistrationVehicles,
    },
  ];

  if (process.env.ENABLE_TCO_INDIA === 'true') {
    sources.push({
      name: VEHICLE_SOURCES.TCO_INDIA,
      fetchData: fetchTcoVehicles,
    });
  }

  try {
    for (const source of sources) {
      try {
        console.log(`Vehicle sync started: ${source.name}`);

        const records = await source.fetchData();

        const saved = await saveVehicles(
          records,
          source.name,
        );

        results.push({
          source: source.name,
          status: 'SUCCESS',
          records: saved.models,
        });

        console.log(
          `${source.name}: ${saved.brands} brands, ${saved.models} models processed`,
        );
      } catch (error) {
        results.push({
          source: source.name,
          status: 'FAILED',
          error: error.message,
        });

        console.error(
          `${source.name} sync failed:`,
          error.message,
        );
      }
    }

    const successCount = results.filter(
      (result) => result.status === 'SUCCESS',
    ).length;

    const status =
      successCount === sources.length
        ? 'SUCCESS'
        : successCount > 0
          ? 'PARTIAL'
          : 'FAILED';

    const [totalBrands, totalModels] = await Promise.all([
      VehicleBrand.countDocuments({
        country: 'IN',
      }),

      VehicleModel.countDocuments({
        country: 'IN',
      }),
    ]);

    syncLog.status = status;
    syncLog.completedAt = new Date();
    syncLog.totalBrands = totalBrands;
    syncLog.totalModels = totalModels;
    syncLog.results = results;

    await syncLog.save();

    return {
      status,
      totalBrands,
      totalModels,
      results,
    };
  } catch (error) {
    syncLog.status = 'FAILED';
    syncLog.completedAt = new Date();
    syncLog.error = error.message;
    syncLog.results = results;

    await syncLog.save();

    throw error;
  }
};

export const syncVehicles = () => {
  if (!runningSync) {
    runningSync = performSync().finally(() => {
      runningSync = null;
    });
  }

  return runningSync;
};

export const isVehicleSyncRunning = () =>
  Boolean(runningSync);