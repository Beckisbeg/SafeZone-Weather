import express from 'express';
import healthProfileController from '../controllers/healthProfileController.js';
import { protect } from '../middleware/auth.js';

/**
 * @swagger
 * components:
 *   schemas:
 *     EmergencyContact:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         relationship:
 *           type: string
 *         phone:
 *           type: string
 *         email:
 *           type: string
 *         isEmergencyContact:
 *           type: boolean
 *     HealthProfileInput:
 *       type: object
 *       properties:
 *         respiratoryConditions:
 *           type: object
 *           properties:
 *             asthma:
 *               type: boolean
 *             copd:
 *               type: boolean
 *             allergies:
 *               type: array
 *               items:
 *                 type: string
 *             other:
 *               type: array
 *               items:
 *                 type: string
 *         emergencyContacts:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/EmergencyContact'
 *     HealthProfile:
 *       allOf:
 *         - $ref: '#/components/schemas/HealthProfileInput'
 *         - type: object
 *           properties:
 *             id:
 *               type: string
 *             user:
 *               type: string
 *             createdAt:
 *               type: string
 *               format: date-time
 *             updatedAt:
 *               type: string
 *               format: date-time
 */

const router = express.Router();

/**
 * @swagger
 * /health-profile:
 *   get:
 *     summary: Get user's health profile
 *     tags: [HealthProfile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Health profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthProfile'
 *       401:
 *         description: Not authorized
 */
/**
 * @swagger
 * /health-profile:
 *   post:
 *     summary: Create or update user's health profile
 *     tags: [HealthProfile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/HealthProfileInput'
 *     responses:
 *       200:
 *         description: Health profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthProfile'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 */
// Protect all routes
router.use(protect);

// Get and create health profile
router.route('/')
  .get(healthProfileController.getHealthProfile)
  .post(healthProfileController.createOrUpdateHealthProfile);

export default router;
