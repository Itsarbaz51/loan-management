export const VEHICLE_TYPES = Object.freeze({
  CAR: 'Car',
  SUV: 'SUV',
  MUV: 'Multi Utility Vehicle',
  MPV: 'Multi Purpose Vehicle',
  HATCHBACK: 'Hatchback',
  SEDAN: 'Sedan',
  COUPE: 'Coupe',
  CONVERTIBLE: 'Convertible',
  VAN: 'Van',

  TWO_WHEELER: 'Two Wheeler',
  BIKE: 'Bike',
  SCOOTER: 'Scooter',
  MOPED: 'Moped',

  THREE_WHEELER: 'Three Wheeler',
  AUTO_RICKSHAW: 'Auto Rickshaw',
  E_RICKSHAW: 'Electric Rickshaw',
  E_CART: 'Electric Cart',

  TRUCK: 'Truck / Goods Carrier',
  MINI_TRUCK: 'Mini Truck',
  PICKUP: 'Pickup Truck',
  TANKER: 'Tanker',
  TIPPER: 'Tipper',
  DUMPER: 'Dumper',
  TRAILER: 'Trailer',

  BUS: 'Bus',
  MINI_BUS: 'Mini Bus',
  SCHOOL_BUS: 'School Bus',

  TRACTOR: 'Tractor',
  AGRICULTURAL: 'Agricultural Vehicle',
  HARVESTER: 'Harvester',

  CONSTRUCTION: 'Construction Vehicle',
  BACKHOE_LOADER: 'Backhoe Loader',
  EXCAVATOR: 'Excavator',
  CRANE: 'Crane',
  ROAD_ROLLER: 'Road Roller',

  AMBULANCE: 'Ambulance',
  FIRE_ENGINE: 'Fire Engine',

  COMMERCIAL: 'Commercial Vehicle',
  EV: 'Electric Vehicle',
  OTHER: 'Other Vehicle',
});

export const VEHICLE_TYPE_VALUES = Object.freeze(
  Object.keys(VEHICLE_TYPES),
);

export const VEHICLE_SOURCES = Object.freeze({
  TCO_INDIA: 'TCO_INDIA',
  INDIA_RTO_SAMPLE: 'INDIA_RTO_SAMPLE',
});

export const VEHICLE_SOURCE = VEHICLE_SOURCES.TCO_INDIA;

export const VEHICLE_SOURCE_URL =
  'https://huggingface.co/datasets/bhavabhuthi/tco-india';

export const REGISTRATION_SOURCE_URL =
  'https://huggingface.co/datasets/jason1966/aatifahmad123_indian-vehicle-registration-data-202025';

export const VEHICLE_SYNC_INTERVAL =
  24 * 60 * 60 * 1000;