// Database connection configuration
import mongoose from 'mongoose';
import config from './config.js';

// Function to connect to MongoDB
const connectDB = async () => {
  try {
    const dbName = "weatherHealth";
    const conn = await mongoose.connect(config.MONGO_URI, {
      dbName,
    });

    console.log(`MongoDB Connected:  ${dbName}`);
    return conn;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
