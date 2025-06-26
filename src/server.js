import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';

import config from './config/config.js';
import connectDB from './config/db.js';
import setupSwagger from './config/swagger.js';
import errorHandler from './middleware/error.js';
import apiRoutes from './routes/index.js';

// Create Express app
const app = express();

// // Connect to database
connectDB();

// // Middleware
app.use(helmet());
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); 

// Rate limiting
const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX,
  message: 'Too many requests from this IP, please try again later'
});
app.use('/api', limiter);

// Setup Swagger
setupSwagger(app);

// Mount API routes
app.use('/api', apiRoutes);

// Error handler
app.use(errorHandler);

// Start server
const PORT = config.PORT;

app.listen(PORT, () => {
  console.log(`Server running in ${config.NODE_ENV} mode on port ${PORT}`);
});

