import { env } from './config/env.js';

import app from './app.js';

import connectDB from './database/index.js';

import {
  startVehicleSyncJob,
  stopVehicleSyncJob,
} from './jobs/vehicleSync.job.js';

(async () => {
  try {
    await connectDB();

    const server = app.listen(env.PORT, () => {
      console.log(
        `Server running on http://localhost:${env.PORT}`,
      );

      startVehicleSyncJob();
    });

    const shutdown = () => {
      stopVehicleSyncJob();

      server.close(() => {
        process.exit(0);
      });

      setTimeout(() => {
        process.exit(1);
      }, 10000).unref();
    };

    process.once('SIGINT', shutdown);
    process.once('SIGTERM', shutdown);
  } catch (error) {
    console.error('Server startup failed:', error);

    process.exit(1);
  }
})();