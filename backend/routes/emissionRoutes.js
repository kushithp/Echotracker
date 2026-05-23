/**
 * EcoTrack - Emission Routes
 * Handles saving individual carbon logs, fetching full history, and calculating aggregated metrics.
 */

import express from 'express';
import { emissionController } from '../controllers/emissionController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protect all emission routes with our JWT Authentication Middleware
router.use(authenticateToken);

router.post('/save', emissionController.save);
router.get('/history', emissionController.history);
router.get('/summary', emissionController.summary);

export default router;
