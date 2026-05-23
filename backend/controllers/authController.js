/**
 * EcoTrack - Auth Controller
 * Handles user signup, login, and token generation.
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/userModel.js';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret_ecotrack_jwt_key_12345';

export const authController = {
  // POST /api/auth/signup
  signup: async (req, res) => {
    try {
      const { name, email, password } = req.body;

      // Basic Validation
      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Please enter all fields (name, email, password).' });
      }

      if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      }

      // Check if user already exists
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: 'This email is already registered.' });
      }

      // Hash password using bcryptjs
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      // Create user
      const userId = await UserModel.create(name, email, passwordHash);

      // Generate JWT Token
      const token = jwt.sign(
        { id: userId, email: email, name: name },
        JWT_SECRET,
        { expiresIn: '30d' } // Token valid for 30 days
      );

      res.status(201).json({
        message: 'Account created successfully!',
        token,
        user: {
          id: userId,
          name,
          email
        }
      });
    } catch (err) {
      console.error('Signup Error:', err);
      res.status(500).json({ error: 'Internal Server Error during registration.' });
    }
  },

  // POST /api/auth/login
  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      // Basic Validation
      if (!email || !password) {
        return res.status(400).json({ error: 'Please provide both email and password.' });
      }

      // Find user by email
      const user = await UserModel.findByEmail(email);
      if (!user) {
        return res.status(400).json({ error: 'Invalid email or password.' });
      }

      // Validate password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ error: 'Invalid email or password.' });
      }

      // Generate JWT Token
      const token = jwt.sign(
        { id: user.id, email: user.email, name: user.name },
        JWT_SECRET,
        { expiresIn: '30d' }
      );

      res.json({
        message: 'Logged in successfully!',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email
        }
      });
    } catch (err) {
      console.error('Login Error:', err);
      res.status(500).json({ error: 'Internal Server Error during login.' });
    }
  }
};
