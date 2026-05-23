/**
 * EcoTrack - User Profile Controller
 * Retrieves currently logged-in user profile details safely.
 */

import { UserModel } from '../models/userModel.js';

export const userController = {
  // GET /api/users/profile
  getProfile: async (req, res) => {
    try {
      // req.user is set by authMiddleware from JWT token decoding
      const user = await UserModel.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ error: 'User profile not found.' });
      }

      // Return user details without password
      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at
      });
    } catch (err) {
      console.error('getProfile Error:', err);
      res.status(500).json({ error: 'Internal Server Error fetching profile.' });
    }
  }
};
