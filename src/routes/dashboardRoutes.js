import express from 'express';
import { protect } from '../middleware/auth.js';
import { 
  getDashboardData, 
} from '../controllers/dashboardController.js';

const router = express.Router();

/**
 * @swagger
 * /dashboard:
 *   get:
 *     summary: Get dashboard data
 *     description: Retrieve personalized dashboard data including weather, health profile, and recommendations
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
 *       401:
 *         description: Not authorized
 */
router.get('/', protect, getDashboardData);

export default router;
