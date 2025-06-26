import express from 'express';
import { protect } from '../middleware/auth.js';
import { 
  getLocationWeather,
} from '../controllers/locationController.js';

const router = express.Router();

/**
 * @swagger
 * /location/weather:
 *   post:
 *     summary: Get weather data for a particular location
 *     description: Retrieve weather data based on latitude and longitude or name of the location.
 *     tags: [Location]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               latitude:
 *                 type: number
 *                 example: 40.7128
 *               longitude:
 *                 type: number
 *                 example: -74.0060
 *               locationName:
 *                 type: string
 *                 example: "New York"
 *     responses:
 *       200:
 *         description: Weather data retrieved successfully
 *       400:
 *         description: Invalid request parameters
 *       401:
 *         description: Not authorized
 */
router.post('/weather', protect, getLocationWeather);


export default router;
