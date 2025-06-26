import express from 'express';
import healthRecommendationController from '../controllers/healthRecommendationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Protect all routes
router.use(protect);

/**
 * @swagger
 * /health-recommendations/generate:
 *   post:
 *     summary: Generate a new health recommendation based on user's health profile and current weather
 *     tags: [HealthRecommendations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - location
 *             properties:
 *               location:
 *                 type: object
 *                 properties:
 *                   name:
 *                     type: string
 *                   coordinates:
 *                     type: object
 *                     properties:
 *                       longitude:
 *                         type: number
 *                       latitude:
 *                         type: number
 *     responses:
 *       201:
 *         description: Health recommendation generated successfully
 *       400:
 *         description: Bad request
 *       404:
 *         description: Health profile or location not found
 *       500:
 *         description: Unable to retrieve weather data
 */
/**
 * @swagger
 * /health-recommendations/history:
 *   get:
 *     summary: Get paginated health recommendations history for a user
 *     tags: [HealthRecommendations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of records per page
 *     responses:
 *       200:
 *         description: Health recommendations history retrieved successfully
 *       401:
 *         description: Not authorized
 */

// Generate new health recommendation
router.post('/generate', healthRecommendationController.generateRecommendation);

// Get health recommendations history
router.get('/history', healthRecommendationController.getRecommendationsHistory);


export default router;
