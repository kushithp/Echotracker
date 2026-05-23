/**
 * EcoTrack - User Model
 * Defines database queries related to User operations.
 */

import { query } from '../db.js';

export const UserModel = {
  // Create a new user in the database
  create: async (name, email, passwordHash) => {
    const sql = `INSERT INTO users (name, email, password) VALUES (?, ?, ?)`;
    const result = await query(sql, [name, email, passwordHash]);
    return result.insertId;
  },

  // Find a user by email
  findByEmail: async (email) => {
    const sql = `SELECT * FROM users WHERE email = ?`;
    const results = await query(sql, [email]);
    return results[0] || null;
  },

  // Find a user by primary key id
  findById: async (id) => {
    const sql = `SELECT * FROM users WHERE id = ?`;
    const results = await query(sql, [id]);
    return results[0] || null;
  }
};
