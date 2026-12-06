import mongoose from 'mongoose';

// In the deployed task, credentials arrive as separate secrets rather than a full URI.
function buildMongoUri(): string {
  const { MONGODB_URI, MONGO_USER, MONGO_PASSWORD } = process.env;
  if (MONGODB_URI) return MONGODB_URI;
  if (MONGO_USER && MONGO_PASSWORD) {
    const host = process.env.MONGO_HOST || '127.0.0.1:27017';
    const auth = `${encodeURIComponent(MONGO_USER)}:${encodeURIComponent(MONGO_PASSWORD)}`;
    return `mongodb://${auth}@${host}/rental-connect?authSource=admin`;
  }
  return 'mongodb://127.0.0.1:27017/rental-connect';
}

export const connectDB = async () => {
  try {
    const uri = buildMongoUri();
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
};
