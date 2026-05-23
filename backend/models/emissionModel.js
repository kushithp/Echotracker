/**
 * EcoTrack - Emission Model
 * Defines database queries related to Carbon Activities and Emissions.
 */

import { query } from '../db.js';

export const EmissionModel = {
  // Create a new daily activity record
  createActivity: async (userId, data) => {
    const { distance, electricity, fuel, waste, vehicleType, fuelType } = data;
    const sql = `INSERT INTO activities (user_id, distance, electricity, fuel, waste, vehicle_type, fuel_type) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const result = await query(sql, [
      userId,
      distance || 0.0,
      electricity || 0.0,
      fuel || 0.0,
      waste || 0.0,
      vehicleType || 'Petrol Car',
      fuelType || 'Petrol'
    ]);
    return result.insertId;
  },

  // Save the calculated emissions
  createEmission: async (activityId, data) => {
    const { transportCo2, electricityCo2, fuelCo2, wasteCo2, totalCo2, ecoScore } = data;
    const sql = `INSERT INTO emissions (activity_id, transport_co2, electricity_co2, fuel_co2, waste_co2, total_co2, eco_score) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const result = await query(sql, [
      activityId,
      transportCo2 || 0.0,
      electricityCo2 || 0.0,
      fuelCo2 || 0.0,
      wasteCo2 || 0.0,
      totalCo2 || 0.0,
      ecoScore || 100
    ]);
    return result.insertId;
  },

  // Get full emission history joined with activities for a specific user
  getHistory: async (userId) => {
    // Select all details from the join of emissions and activities
    const sql = `
      SELECT 
        e.id AS emission_id,
        e.transport_co2,
        e.electricity_co2,
        e.fuel_co2,
        e.waste_co2,
        e.total_co2,
        e.eco_score,
        e.created_at,
        a.id AS activity_id,
        a.distance,
        a.electricity,
        a.fuel,
        a.waste,
        a.vehicle_type,
        a.fuel_type
      FROM emissions e
      INNER JOIN activities a ON e.activity_id = a.id
      WHERE a.user_id = ?
      ORDER BY e.created_at DESC
    `;
    const results = await query(sql, [userId]);
    return results;
  }
};
