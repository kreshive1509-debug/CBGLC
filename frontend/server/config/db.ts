import mongoose from 'mongoose';

let isConnected = false;
let connectionPromise: Promise<boolean> | null = null;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('YOUR_MONGODB_URI')) {
    console.warn('MONGODB_URI not set or is a placeholder.');
    return false;
  }

  if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
    console.error('MONGODB_URI has an invalid scheme. It must start with mongodb:// or mongodb+srv://');
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    isConnected = true;
    return true;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    try {
      console.log('Attempting to connect to MongoDB...');
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 10,
        minPoolSize: 0,
      });
      isConnected = true;
      console.log('Connected to MongoDB successfully.');
      return true;
    } catch {
      console.error('MongoDB connection failed');
      isConnected = false;
      return false;
    } finally {
      connectionPromise = null;
    }
  })();

  return connectionPromise;
};

export const isMongoConnected = () => {
  return isConnected && mongoose.connection.readyState === 1;
};
