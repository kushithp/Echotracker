/**
 * EcoTrack - Database Connector
 * Connects to MySQL with connection pooling.
 * Falls back transparently to a simulated JSON file-based database
 * if MySQL is offline or not configured, allowing the application
 * to run flawlessly in the Google AI Studio sandbox preview.
 */

import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

let pool = null;
let useMock = false;
const mockFilePath = path.join(process.cwd(), 'backend', 'mock_database.json');

// Initialize mock storage if it doesn't exist
function initMockDb() {
  if (!fs.existsSync(mockFilePath)) {
    const defaultData = {
      users: [],
      activities: [],
      emissions: []
    };
    fs.writeFileSync(mockFilePath, JSON.stringify(defaultData, null, 2), 'utf8');
  }
}

// Read mock database
function readMockDb() {
  initMockDb();
  try {
    const data = fs.readFileSync(mockFilePath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return { users: [], activities: [], emissions: [] };
  }
}

// Write mock database
function writeMockDb(data) {
  initMockDb();
  fs.writeFileSync(mockFilePath, JSON.stringify(data, null, 2), 'utf8');
}

// Try initializing MySQL pool
try {
  const host = process.env.DB_HOST || '127.0.0.1';
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || 'your_password_here';
  const database = process.env.DB_NAME || 'ecotrack_db';

  // If password or host is placeholder, don't waste time on long TCP timeouts
  if (password === 'your_password_here' || host === '127.0.0.1' || !password) {
    console.warn('[EcoTrack DB] Using default/incomplete credentials. Falling back to Simulated JSON Database.');
    useMock = true;
  } else {
    pool = mysql.createPool({
      host,
      user,
      password,
      database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Test connection
    const connection = await pool.getConnection();
    console.log('[EcoTrack DB] Successfully connected to MySQL Database!');
    connection.release();
  }
} catch (err) {
  console.warn(`[EcoTrack DB] MySQL Database connection failed: ${err.message}`);
  console.warn('[EcoTrack DB] Falling back to Simulated JSON Database for local/sandbox run.');
  useMock = true;
  pool = null;
}

// Execute queries (supports MySQL and fellback Simulated SQL parser)
export async function query(sql, params = []) {
  if (!useMock && pool) {
    try {
      const [results] = await pool.execute(sql, params);
      return results;
    } catch (err) {
      console.error(`[EcoTrack DB] Query execution error: ${err.message}`);
      throw err;
    }
  } else {
    // Run Simulated SQL Parser for SQLite-like simple operations
    return executeMockQuery(sql, params);
  }
}

/**
 * A highly resilient, lightweight SQL runner for our JSON-file database.
 * Supports INSERT, SELECT, JOIN, WHERE, and orderings required by our controllers.
 */
function executeMockQuery(sql, params) {
  const db = readMockDb();
  const sqlClean = sql.replace(/\s+/g, ' ').trim();

  // 1. INSERT INTO users (name, email, password) VALUES (?, ?, ?)
  if (sqlClean.match(/INSERT INTO users/i)) {
    const [name, email, password] = params;
    const newUser = {
      id: db.users.length + 1,
      name,
      email,
      password,
      created_at: new Date().toISOString()
    };
    db.users.push(newUser);
    writeMockDb(db);
    return { insertId: newUser.id };
  }

  // 2. INSERT INTO activities (user_id, distance, electricity, fuel, waste, vehicle_type, fuel_type) VALUES (?, ?, ?, ?, ?, ?, ?)
  if (sqlClean.match(/INSERT INTO activities/i)) {
    const [user_id, distance, electricity, fuel, waste, vehicle_type, fuel_type] = params;
    const newActivity = {
      id: db.activities.length + 1,
      user_id: Number(user_id),
      distance: Number(distance) || 0,
      electricity: Number(electricity) || 0,
      fuel: Number(fuel) || 0,
      waste: Number(waste) || 0,
      vehicle_type: vehicle_type || 'Petrol Car',
      fuel_type: fuel_type || 'Petrol',
      created_at: new Date().toISOString()
    };
    db.activities.push(newActivity);
    writeMockDb(db);
    return { insertId: newActivity.id };
  }

  // 3. INSERT INTO emissions (activity_id, transport_co2, electricity_co2, fuel_co2, waste_co2, total_co2, eco_score) VALUES (?, ?, ?, ?, ?, ?, ?)
  if (sqlClean.match(/INSERT INTO emissions/i)) {
    const [activity_id, transport_co2, electricity_co2, fuel_co2, waste_co2, total_co2, eco_score] = params;
    const newEmission = {
      id: db.emissions.length + 1,
      activity_id: Number(activity_id),
      transport_co2: Number(transport_co2) || 0,
      electricity_co2: Number(electricity_co2) || 0,
      fuel_co2: Number(fuel_co2) || 0,
      waste_co2: Number(waste_co2) || 0,
      total_co2: Number(total_co2) || 0,
      eco_score: Number(eco_score) || 100,
      created_at: new Date().toISOString()
    };
    db.emissions.push(newEmission);
    writeMockDb(db);
    return { insertId: newEmission.id };
  }

  // 4. SELECT * FROM users WHERE email = ?
  if (sqlClean.match(/SELECT \* FROM users WHERE email =/i)) {
    const [email] = params;
    const results = db.users.filter(u => u.email.toLowerCase() === String(email).toLowerCase());
    return results;
  }

  // 5. SELECT * FROM users WHERE id = ?
  if (sqlClean.match(/SELECT \* FROM users WHERE id =/i)) {
    const [id] = params;
    const results = db.users.filter(u => u.id === Number(id));
    return results;
  }

  // 6. SELECT * FROM emissions JOIN activities ON ... WHERE activities.user_id = ? ORDER BY emissions.created_at DESC
  if (sqlClean.match(/SELECT \* FROM emissions JOIN activities/i) || sqlClean.match(/FROM emissions.*JOIN.*activities/i)) {
    const [user_id] = params;
    // Join emissions and activities
    const results = [];
    db.emissions.forEach(e => {
      const act = db.activities.find(a => a.id === e.activity_id);
      if (act && act.user_id === Number(user_id)) {
        // Flatten the join results
        results.push({
          id: e.id,
          activity_id: e.activity_id,
          transport_co2: e.transport_co2,
          electricity_co2: e.electricity_co2,
          fuel_co2: e.fuel_co2,
          waste_co2: e.waste_co2,
          total_co2: e.total_co2,
          eco_score: e.eco_score,
          created_at: e.created_at,
          user_id: act.user_id,
          distance: act.distance,
          electricity: act.electricity,
          fuel: act.fuel,
          waste: act.waste,
          vehicle_type: act.vehicle_type,
          fuel_type: act.fuel_type,
          activity_created_at: act.created_at
        });
      }
    });

    // Sort by created_at DESC
    results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return results;
  }

  // Default fallback for any unhandled queries
  return [];
}

export function isMockDatabase() {
  return useMock;
}
