import {
  syncVehicles,
} from '../services/vehicleSync.service.js';

const IST_OFFSET = 330 * 60 * 1000;

let timer = null;
let started = false;

const getNextSyncTime = () => {
  const now = Date.now();

  const indiaTime = new Date(now + IST_OFFSET);

  indiaTime.setUTCHours(2, 0, 0, 0);

  if (indiaTime.getTime() <= now + IST_OFFSET) {
    indiaTime.setUTCDate(
      indiaTime.getUTCDate() + 1,
    );
  }

  return indiaTime.getTime() - IST_OFFSET;
};

const runSync = async () => {
  try {
    const result = await syncVehicles();

    console.log('Vehicle sync result:', result);
  } catch (error) {
    console.error(
      'Vehicle sync job failed:',
      error.message,
    );
  }
};

const scheduleNextSync = () => {
  if (!started) return;

  const nextSync = getNextSyncTime();

  const delay = Math.max(
    nextSync - Date.now(),
    0,
  );

  console.log(
    'Next vehicle sync:',
    new Date(nextSync).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
    }),
  );

  timer = setTimeout(async () => {
    await runSync();

    scheduleNextSync();
  }, delay);
};

export const startVehicleSyncJob = () => {
  if (started) return;

  started = true;

  console.log('Vehicle synchronization job started');

  void runSync();

  scheduleNextSync();
};

export const stopVehicleSyncJob = () => {
  started = false;

  if (timer) {
    clearTimeout(timer);
    timer = null;
  }

  console.log('Vehicle synchronization job stopped');
};