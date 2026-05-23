/**
 * EcoTrack - Emission Controller
 * Under MVC, calculates carbon footprint based on proper scientific factors,
 * saves them in the database, and reports metrics, trends, and eco recommendations.
 */

import { EmissionModel } from '../models/emissionModel.js';

// EMISSION FACTORS (kg CO2 / unit)
const FACTORS = {
  transport: {
    'Petrol Car': 0.192,  // kg CO2 per km
    'Diesel Car': 0.171,  // kg CO2 per km
    'Bike': 0.103,        // kg CO2 per km
    'Bus': 0.089          // kg CO2 per km
  },
  electricity: 0.82,      // kg CO2 per kWh unit
  fuel: {
    'Petrol': 2.31,       // kg CO2 per liter
    'Diesel': 2.68        // kg CO2 per liter
  },
  waste: 0.5              // kg CO2 per kg of waste
};

export const emissionController = {
  // POST /api/emissions/save
  save: async (req, res) => {
    try {
      const {
        distance,
        electricity,
        fuel,
        waste,
        vehicleType,
        fuelType
      } = req.body;

      const userId = req.user.id;

      // 1. Convert input strings to floats
      const numDistance = parseFloat(distance) || 0.0;
      const numElectricity = parseFloat(electricity) || 0.0;
      const numFuel = parseFloat(fuel) || 0.0;
      const numWaste = parseFloat(waste) || 0.0;

      // 2. Calculate transport carbon
      const transportFactor = FACTORS.transport[vehicleType] || FACTORS.transport['Petrol Car'];
      const transportCo2 = numDistance * transportFactor;

      // 3. Calculate electricity carbon
      const electricityCo2 = numElectricity * FACTORS.electricity;

      // 4. Calculate fuel carbon
      const fuelFactor = FACTORS.fuel[fuelType] || FACTORS.fuel['Petrol'];
      const fuelCo2 = numFuel * fuelFactor;

      // 5. Calculate waste carbon
      const wasteCo2 = numWaste * FACTORS.waste;

      // 6. Calculate total
      const totalCo2 = transportCo2 + electricityCo2 + fuelCo2 + wasteCo2;

      // 7. Calculate custom Eco Score (range 0 to 100)
      // Standard target emission limit might be around 10kg/day. Let's penalize based on CO2 generated.
      let ecoScore = 100;
      if (totalCo2 > 0) {
        // Daily average target is 5-8 kg. A footprint above 25kg begins to yield a score near 10.
        ecoScore = Math.max(10, Math.min(100, Math.round(100 - (totalCo2 * 3.5))));
      }

      // Save user activity in DB
      const activityId = await EmissionModel.createActivity(userId, {
        distance: numDistance,
        electricity: numElectricity,
        fuel: numFuel,
        waste: numWaste,
        vehicleType,
        fuelType
      });

      // Save calculated emissions in DB
      const emissionId = await EmissionModel.createEmission(activityId, {
        transportCo2,
        electricityCo2,
        fuelCo2,
        wasteCo2,
        totalCo2,
        ecoScore
      });

      // 8. Generate suggestions based on categories
      const suggestions = [];
      if (transportCo2 > 5.0) {
        suggestions.push('Your transport emissions are high today. Consider walking, cycling, or utilizing public transit (buses or trains) to lower your carbon footprint.');
      }
      if (electricityCo2 > 4.0) {
        suggestions.push('Your electricity-related emissions are elevated. Remember to turn off appliances when not in use, switch to energy-efficient LED bulbs, or invest in renewable power.');
      }
      if (fuelCo2 > 5.0) {
        suggestions.push('Your direct fuel emissions are significant. Consolidate your trips, drive at steady speeds, or transition to electric alternatives to reduce fossil-fuel reliance.');
      }
      if (wasteCo2 > 2.0) {
        suggestions.push('Your waste emissions are noteworthy today. Focus on composting organic waste, recycling paper/plastics, and reducing single-use materials.');
      }

      if (totalCo2 <= 5) {
        suggestions.push('Excellent job! Your daily emissions are remarkably low, displaying high ecological mindfulness. Keep up this wonderful green momentum!');
      } else if (suggestions.length === 0) {
        suggestions.push('Great day! Your carbon values are well balanced. Try reducing heating/cooling hours to achieve an even higher score tomorrow.');
      }

      res.status(201).json({
        message: 'Daily activity and emission metrics saved successfully!',
        data: {
          emission_id: emissionId,
          activity_id: activityId,
          distance: numDistance,
          electricity: numElectricity,
          fuel: numFuel,
          waste: numWaste,
          vehicle_type: vehicleType,
          fuel_type: fuelType,
          calculated_emissions: {
            transport: parseFloat(transportCo2.toFixed(3)),
            electricity: parseFloat(electricityCo2.toFixed(3)),
            fuel: parseFloat(fuelCo2.toFixed(3)),
            waste: parseFloat(wasteCo2.toFixed(3)),
            total: parseFloat(totalCo2.toFixed(3)),
            eco_score: ecoScore
          },
          suggestions
        }
      });
    } catch (err) {
      console.error('Save Emission Error:', err);
      res.status(500).json({ error: 'Internal Server Error saving carbon entry.' });
    }
  },

  // GET /api/emissions/history
  history: async (req, res) => {
    try {
      const userId = req.user.id;
      const results = await EmissionModel.getHistory(userId);
      res.json(results);
    } catch (err) {
      console.error('History Query Error:', err);
      res.status(500).json({ error: 'Internal Server Error retrieving footprint history.' });
    }
  },

  // GET /api/emissions/summary
  summary: async (req, res) => {
    try {
      const userId = req.user.id;
      const history = await EmissionModel.getHistory(userId);

      if (history.length === 0) {
        return res.json({
          total_emissions: 0,
          average_eco_score: 100,
          category_totals: { transport: 0, electricity: 0, fuel: 0, waste: 0 },
          weekly_emissions: [],
          recent_logs: [],
          suggestions: ['Welcome! Log your first carbon activity below to calculate your daily footprint and receive recommendations!']
        });
      }

      // Calc Totals and Averages
      let totalSum = 0;
      let scoreSum = 0;
      let transportSum = 0;
      let electricitySum = 0;
      let fuelSum = 0;
      let wasteSum = 0;

      history.forEach(item => {
        totalSum += parseFloat(item.total_co2) || 0;
        scoreSum += parseInt(item.eco_score) || 100;
        transportSum += parseFloat(item.transport_co2) || 0;
        electricitySum += parseFloat(item.electricity_co2) || 0;
        fuelSum += parseFloat(item.fuel_co2) || 0;
        wasteSum += parseFloat(item.waste_co2) || 0;
      });

      const averageScore = Math.round(scoreSum / history.length);

      // Create Category Distribution Matrix
      const categoryTotals = {
        transport: parseFloat(transportSum.toFixed(2)),
        electricity: parseFloat(electricitySum.toFixed(2)),
        fuel: parseFloat(fuelSum.toFixed(2)),
        waste: parseFloat(wasteSum.toFixed(2))
      };

      // Form weekly historical logging charts (accumulated by date string)
      // Group by date (truncated to YYYY-MM-DD or readable weekday names)
      const groupedByDay = {};
      const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

      // Process last 7 entries for high fidelity or filter past 7 days
      // Let's take up to the last 7 logged days
      const weeklyData = [];
      const tempHistory = [...history].reverse(); // reverse to chronological order
      
      const last7Records = tempHistory.slice(-7);
      last7Records.forEach(item => {
        const d = new Date(item.created_at);
        const dayName = weekdays[d.getDay()];
        const dateString = `${d.getMonth() + 1}/${d.getDate()}`;
        
        weeklyData.push({
          day: dayName,
          date: dateString,
          total: parseFloat((parseFloat(item.total_co2) || 0).toFixed(2))
        });
      });

      // Generate dynamic context-aware dashboard suggestions based on aggregated totals
      const aggregateSuggestions = [];
      if (categoryTotals.transport > categoryTotals.electricity && categoryTotals.transport > categoryTotals.fuel) {
        aggregateSuggestions.push('Transport remains your largest emission source. Try carpooling, cycling, or working remotely twice a week.');
      } else if (categoryTotals.electricity > categoryTotals.transport && categoryTotals.electricity > categoryTotals.waste) {
        aggregateSuggestions.push('Electricity emissions dominate your footprint. Transitioning to energy-efficient bulbs and reducing HVAC runtime will benefit your wallet and the planet.');
      } else if (categoryTotals.fuel > categoryTotals.transport) {
        aggregateSuggestions.push('Heating fuel emissions are significant. Check your insulation and weather stripping to conserve gas/diesel usage.');
      } else {
        aggregateSuggestions.push('Reduce kitchen waste by shopping intentionally and setting up a backyard composting plan.');
      }

      if (averageScore >= 80) {
        aggregateSuggestions.push('Your aggregate Eco Score is excellent! You are an exemplary environmental steward. Share your habits with friends!');
      } else {
        aggregateSuggestions.push('Small switches add up! Choose one high-emission utility today and decrease its use by 10% this week.');
      }

      res.json({
        total_emissions: parseFloat(totalSum.toFixed(2)),
        average_eco_score: averageScore,
        category_totals: categoryTotals,
        weekly_emissions: weeklyData,
        recent_logs: history.slice(0, 5), // return up to 5 recent logs
        suggestions: aggregateSuggestions
      });
    } catch (err) {
      console.error('Summary Calculation Error:', err);
      res.status(500).json({ error: 'Internal Server Error calculating dashboard summary.' });
    }
  }
};
