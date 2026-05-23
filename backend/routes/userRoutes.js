/**
 * EcoTrack - User Routes
 * Routes for retrieving profile data.
 */

import express from 'express';
import { userController } from '../controllers/userController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/profile', authenticateToken, userController.getProfile);

export default router;
