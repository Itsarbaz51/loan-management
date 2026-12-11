import mongoose from 'mongoose';
import { env } from '../config/env.js';
import dns from 'node:dns';

const connectDB = async () => {
  dns.setServers(['8.8.8.8', '8.8.4.4', '0.0.0.0']);

  const records = await dns.promises.resolveSrv(
    '_mongodb._tcp.cluster0.v1cuzdk.mongodb.net',
  );
  try {
    const connection = await mongoose.connect(env.MONGODB_URI);

    console.log(`MongoDB Connected: ${connection.connection.host}`);
  } catch (error) {
    console.error('MongoDB Connection Failed:', error.message);
    process.exit(1);
  }
};

export default connectDB;
