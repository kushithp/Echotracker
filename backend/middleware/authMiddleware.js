/**
 * EcoTrack - Authentication Middleware
 * Decodes and validates JWT JSON Web Tokens.
 */

import jwt from 'jsonwebtoken';

export const authenticateToken = (req, res, next) => {
  // Check authorization header or query token
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. Token missing.' });
  }

  try {
    const secret = process.env.JWT_SECRET || 'supersecret_ecotrack_jwt_key_12345';
    const decoded = jwt.verify(token, secret);
    
    // Attach decoded user information (id, email) to the request object
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token.' });
  }
};
