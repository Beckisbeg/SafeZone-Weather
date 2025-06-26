import express from 'express';
import authRoutes from './authRoutes.js';
import locationRoutes from './locationRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import healthRecommendationRoutes from './healthRecommendationRoutes.js';
import healthProfileRoutes from './healthProfileRoutes.js';

const router = express.Router();

// Health check route
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'API is up and running',
    timestamp: new Date().toISOString()
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/location', locationRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/notifications', notificationRoutes);
router.use('/health-recommendations', healthRecommendationRoutes);
router.use('/health-profile', healthProfileRoutes);

// Export router
export default router;
