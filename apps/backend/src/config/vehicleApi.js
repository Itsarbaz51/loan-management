const DATASET = 'bhavabhuthi/tco-india';

const BASE_URL = 'https://datasets-server.huggingface.co/rows';

const PAGE_SIZE = 100;

const fetchRows = async (config) => {
  const rows = [];
  let offset = 0;

  while (true) {
    const params = new URLSearchParams({
      dataset: DATASET,
      config,
      split: 'train',
      offset: String(offset),
      length: String(PAGE_SIZE),
    });

    const response = await fetch(`${BASE_URL}?${params}`, {
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      throw new Error(
        `${config} API failed: ${response.status}`,
      );
    }

    const data = await response.json();

    if (!Array.isArray(data.rows)) {
      throw new Error(`Invalid response for ${config}`);
    }

    const currentRows = data.rows.map((item) => item.row);

    rows.push(...currentRows);

    offset += currentRows.length;

    if (
      currentRows.length === 0 ||
      offset >= data.num_rows_total ||
      currentRows.length < PAGE_SIZE
    ) {
      break;
    }

    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  return rows;
};

const detectCarTypes = (row) => {
  const body = String(
    row.body_type || row.vehicle_type || row.segment || '',
  ).toLowerCase();

  const types = new Set(['CAR']);

  if (body.includes('suv')) types.add('SUV');
  if (body.includes('muv')) types.add('MUV');
  if (body.includes('mpv')) types.add('MPV');
  if (body.includes('sedan')) types.add('SEDAN');
  if (body.includes('hatchback')) types.add('HATCHBACK');
  if (body.includes('coupe')) types.add('COUPE');
  if (body.includes('convertible')) types.add('CONVERTIBLE');
  if (body.includes('van')) types.add('VAN');

  if (
    /electric|^ev$|^bev$/i.test(row.fuel_type || '')
  ) {
    types.add('EV');
  }

  return [...types];
};

const detectBikeTypes = (row) => {
  const bikeType = String(row.bike_type || '').toLowerCase();

  const types = new Set(['TWO_WHEELER']);

  if (bikeType.includes('scooter')) {
    types.add('SCOOTER');
  } else if (bikeType.includes('moped')) {
    types.add('MOPED');
  } else {
    types.add('BIKE');
  }

  if (
    bikeType.includes('electric') ||
    /electric|^ev$|^bev$/i.test(row.fuel_type || '')
  ) {
    types.add('EV');
  }

  return [...types];
};

export const fetchTcoVehicles = async () => {
  const [brands, cars, bikes] = await Promise.all([
    fetchRows('car_brands'),
    fetchRows('car_models'),
    fetchRows('bike_models'),
  ]);

  const brandMap = new Map();

  for (const row of brands) {
    const name = row.brand_name || row.brand || row.name;

    const keys = [
      row.brand_id,
      row.brand_code,
      row.id,
      row.slug,
      row.brand,
    ];

    if (!name) continue;

    for (const key of keys) {
      if (key !== undefined && key !== null) {
        brandMap.set(String(key).toLowerCase(), name);
      }
    }
  }

  const carRecords = cars.map((row) => {
    const brandKey =
      row.brand_id || row.brand_code || row.brand || '';

    return {
      brand:
        row.brand_name ||
        brandMap.get(String(brandKey).toLowerCase()) ||
        row.brand,

      model: row.model_name || row.model || row.name,

      vehicleTypes: detectCarTypes(row),
      fuelType: row.fuel_type || null,
    };
  });

  const bikeRecords = bikes.map((row) => ({
    brand: row.brand || row.brand_name,
    model: row.model_name || row.model,
    vehicleTypes: detectBikeTypes(row),
    fuelType: row.fuel_type || null,
  }));

  const validCars = carRecords.filter(
    (row) => row.brand && row.model,
  );

  const validBikes = bikeRecords.filter(
    (row) => row.brand && row.model,
  );

  if (!validCars.length || !validBikes.length) {
    throw new Error('TCO vehicle dataset schema or data invalid');
  }

  return [...validCars, ...validBikes];
};