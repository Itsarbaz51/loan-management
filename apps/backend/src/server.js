import app from './app.js';
import { env } from './config/env.js';
import connectDB from './database/index.js';

(async () => {
  try {
    await connectDB();

    app.listen(env.PORT, () => {
      console.log(`Server running on http://localhost:${env.PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error);
    process.exit(1);
  }
})();
