// Configuration for environment variables
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export default {
  // Server configuration
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: process.env.PORT || 5000,
  
  // MongoDB connection
  MONGO_URI: process.env.MONGO_URI || 'mongodb+srv://mountain:mountain2402@cluster0.yqvrf18.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0',
  
  // JWT configuration
  JWT_SECRET: process.env.JWT_SECRET || 'your_jwt_secret_key',
  JWT_EXPIRE: process.env.JWT_EXPIRE || '1h',
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET || 'your_refresh_token_secret',
  REFRESH_TOKEN_EXPIRE: process.env.REFRESH_TOKEN_EXPIRE || '7d',
  
  // API rate limiting
  RATE_LIMIT_WINDOW_MS: process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX: process.env.RATE_LIMIT_MAX || 100, // 100 requests per window
  
  // Third-party APIs
  WEATHER_API_KEY: process.env.WEATHER_API_KEY || 'your_weather_api_key',
  GOOGLE_MAPS_API_KEY: process.env.GOOGLE_MAPS_API_KEY || 'your_google_maps_api_key',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || 'your_openai_api_key',
};
