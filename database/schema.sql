-- EcoTrack Database Schema
-- Use this file to set up your MySQL database.

CREATE DATABASE IF NOT EXISTS ecotrack_db;
USE ecotrack_db;

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. ACTIVITIES TABLE
CREATE TABLE IF NOT EXISTS activities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    distance DECIMAL(10, 2) DEFAULT 0.00,
    electricity DECIMAL(10, 2) DEFAULT 0.00,
    fuel DECIMAL(10, 2) DEFAULT 0.00,
    waste DECIMAL(10, 2) DEFAULT 0.00,
    vehicle_type VARCHAR(50) DEFAULT 'Petrol Car',
    fuel_type VARCHAR(50) DEFAULT 'Petrol',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. EMISSIONS TABLE
CREATE TABLE IF NOT EXISTS emissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    activity_id INT NOT NULL,
    transport_co2 DECIMAL(10, 2) DEFAULT 0.00,
    electricity_co2 DECIMAL(10, 2) DEFAULT 0.00,
    fuel_co2 DECIMAL(10, 2) DEFAULT 0.00,
    waste_co2 DECIMAL(10, 2) DEFAULT 0.00,
    total_co2 DECIMAL(10, 2) DEFAULT 0.00,
    eco_score INT DEFAULT 100,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE CASCADE
);
