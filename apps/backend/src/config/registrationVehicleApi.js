import { REGISTRATION_SOURCE_URL } from './vehicleTypes.js';

const CSV_URL =
  `${REGISTRATION_SOURCE_URL}/resolve/main/vehicle_registrations_500k.csv`;

let cachedRecords = null;
let cachedETag = null;

const parseCsv = async function* (body) {
  let row = [];
  let field = '';
  let quoted = false;
  let closedQuote = false;

  for await (const chunk of body.pipeThrough(
    new TextDecoderStream(),
  )) {
    for (const char of chunk) {
      if (quoted) {
        if (char === '"') {
          quoted = false;
          closedQuote = true;
        } else {
          field += char;
        }

        continue;
      }

      if (closedQuote) {
        closedQuote = false;

        if (char === '"') {
          field += '"';
          quoted = true;
          continue;
        }

        if (![',', '\r', '\n'].includes(char)) {
          throw new Error('Invalid CSV format');
        }
      }

      if (char === '"') {
        if (field.length) {
          throw new Error('Invalid CSV quotation');
        }

        quoted = true;
      } else if (char === ',') {
        row.push(field);
        field = '';
      } else if (char === '\n') {
        row.push(field);

        if (row.some(Boolean)) {
          yield row;
        }

        row = [];
        field = '';
      } else if (char !== '\r') {
        field += char;
      }
    }
  }

  if (quoted) {
    throw new Error('Incomplete CSV file');
  }

  if (field.length || row.length || closedQuote) {
    row.push(field);
    yield row;
  }
};

const detectVehicleTypes = (vehicleClass, category, fuel) => {
  const text = `${vehicleClass} ${category}`.toLowerCase();

  const types = new Set();

  const add = (...values) => {
    values.forEach((value) => types.add(value));
  };

  const motorcycle = /motor\s*cycle|m[- ]?cycle|motorbike|\bbike\b/.test(text);
  const scooter = /scooter/.test(text);

  if (motorcycle || scooter || /two.?wheeler/.test(text)) {
    add('TWO_WHEELER');

    if (motorcycle && !scooter) add('BIKE');

    if (scooter && !motorcycle) add('SCOOTER');
  }

  if (/moped/.test(text)) {
    add('MOPED', 'TWO_WHEELER');
  }

  if (/motor car|passenger car|\bcar\b/.test(text)) {
    add('CAR');
  }

  if (/\bsuv\b/.test(text)) add('SUV', 'CAR');
  if (/\bmuv\b/.test(text)) add('MUV', 'CAR');
  if (/\bmpv\b/.test(text)) add('MPV', 'CAR');

  if (/hatchback/.test(text)) add('HATCHBACK', 'CAR');
  if (/sedan/.test(text)) add('SEDAN', 'CAR');
  if (/coupe/.test(text)) add('COUPE', 'CAR');
  if (/convertible/.test(text)) add('CONVERTIBLE', 'CAR');

  if (/\bvan\b/.test(text)) add('VAN');

  if (/three.?wheeler|3.?wheeler|rickshaw/.test(text)) {
    add('THREE_WHEELER');
  }

  if (/auto.?rickshaw/.test(text)) {
    add('AUTO_RICKSHAW', 'THREE_WHEELER');
  }

  if (/e[- ]?rickshaw|electric rickshaw/.test(text)) {
    add('E_RICKSHAW', 'THREE_WHEELER', 'EV');
  }

  if (/e[- ]?cart|electric cart/.test(text)) {
    add('E_CART', 'EV', 'COMMERCIAL');
  }

  if (/\bbus\b|omnibus/.test(text)) {
    add('BUS');
  }

  if (/mini.?bus/.test(text)) {
    add('MINI_BUS', 'BUS');
  }

  if (/school.?bus/.test(text)) {
    add('SCHOOL_BUS', 'BUS');
  }

  if (
    /truck|lorry|goods carrier|goods vehicle/.test(text) &&
    !/three.?wheeler|3.?wheeler|rickshaw|trailer/.test(text)
  ) {
    add('TRUCK', 'COMMERCIAL');
  }

  if (/mini.?truck/.test(text)) {
    add('MINI_TRUCK', 'TRUCK', 'COMMERCIAL');
  }

  if (/pick.?up/.test(text)) {
    add('PICKUP', 'TRUCK', 'COMMERCIAL');
  }

  if (/tanker/.test(text)) {
    add('TANKER', 'TRUCK', 'COMMERCIAL');
  }

  if (/tipper/.test(text)) {
    add('TIPPER', 'TRUCK', 'COMMERCIAL');
  }

  if (/dumper/.test(text)) {
    add('DUMPER', 'COMMERCIAL');
  }

  if (/trailer/.test(text)) {
    add('TRAILER');
  }

  if (/tractor/.test(text) && !/trailer/.test(text)) {
    add('TRACTOR');
  }

  if (/agricultur/.test(text)) {
    add('AGRICULTURAL');
  }

  if (/harvester/.test(text)) {
    add('HARVESTER', 'AGRICULTURAL');
  }

  if (/construction|earth.?mov/.test(text)) {
    add('CONSTRUCTION');
  }

  if (/backhoe/.test(text)) {
    add('BACKHOE_LOADER', 'CONSTRUCTION');
  }

  if (/excavator/.test(text)) {
    add('EXCAVATOR', 'CONSTRUCTION');
  }

  if (/crane/.test(text)) {
    add('CRANE', 'CONSTRUCTION');
  }

  if (/road.?roller/.test(text)) {
    add('ROAD_ROLLER', 'CONSTRUCTION');
  }

  if (/ambulance/.test(text)) {
    add('AMBULANCE');
  }

  if (/fire engine|fire fighting/.test(text)) {
    add('FIRE_ENGINE');
  }

  if (/commercial|goods carrier|goods vehicle/.test(text)) {
    add('COMMERCIAL');
  }

  if (
    /electric|battery operated|^ev$|^bev$/i.test(fuel) &&
    !/hybrid/i.test(fuel)
  ) {
    add('EV');
  }

  if (!types.size) {
    add('OTHER');
  }

  return [...types];
};

export const fetchRegistrationVehicles = async () => {
  const headers = {};

  if (cachedETag && cachedRecords) {
    headers['If-None-Match'] = cachedETag;
  }

  const response = await fetch(CSV_URL, {
    headers,
    signal: AbortSignal.timeout(300000),
  });

  if (response.status === 304 && cachedRecords) {
    return cachedRecords;
  }

  if (!response.ok || !response.body) {
    throw new Error(
      `Registration dataset failed: ${response.status}`,
    );
  }

  const records = new Map();

  let indexes = null;

  for await (const row of parseCsv(response.body)) {
    if (!indexes) {
      indexes = Object.fromEntries(
        row.map((name, index) => [
          name.trim().toLowerCase(),
          index,
        ]),
      );

      const required = [
        'makername',
        'vehiclemodelname',
        'vehicleclassname',
        'vehiclecategoryname',
        'fuelname',
      ];

      if (required.some((key) => indexes[key] === undefined)) {
        throw new Error('Registration dataset columns missing');
      }

      continue;
    }

    const brand = row[indexes.makername]?.trim();
    const model = row[indexes.vehiclemodelname]?.trim();

    if (!brand || !model) continue;

    const vehicleClass =
      row[indexes.vehicleclassname] || '';

    const category =
      row[indexes.vehiclecategoryname] || '';

    const fuel = row[indexes.fuelname]?.trim() || '';

    const types = detectVehicleTypes(
      vehicleClass,
      category,
      fuel,
    );

    const key = JSON.stringify([
      brand.toUpperCase(),
      model.toUpperCase(),
    ]);

    if (!records.has(key)) {
      records.set(key, {
        brand,
        model,
        vehicleTypes: [],
        fuelTypes: [],
      });
    }

    const record = records.get(key);

    record.vehicleTypes = [
      ...new Set([...record.vehicleTypes, ...types]),
    ];

    if (fuel) {
      record.fuelTypes = [
        ...new Set([...record.fuelTypes, fuel]),
      ];
    }
  }

  if (!records.size) {
    throw new Error('Registration dataset is empty');
  }

  cachedRecords = [...records.values()];
  cachedETag = response.headers.get('etag');

  return cachedRecords;
};