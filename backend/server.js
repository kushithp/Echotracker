/**
 * EcoTrack - Main Express Server
 * Serves static frontend files and proxies API requests.
 */

import 'dotenv/config'; // loads .env automatically
import express from 'express';
import cors from 'cors';
import path from 'path';

// Route Imports
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import emissionRoutes from './routes/emissionRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/emissions', emissionRoutes);

// Database Health Check Endpoint
app.use('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// Serve frontend static assets
const frontendPath = path.join(process.cwd(), 'frontend');
app.use(express.static(frontendPath));

// Clean URLs for Frontend Pages
app.get('/', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(frontendPath, 'login.html'));
});

app.get('/signup', (req, res) => {
  res.sendFile(path.join(frontendPath, 'signup.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(frontendPath, 'dashboard.html'));
});

// Wildcard fallback serves index.html to support simple SPA redirects
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Start Express Server (configured to bind to host 0.0.0.0 and port 3000)
app.listen(PORT, '0.0.0.0', () => {
  console.log('==================================================');
  console.log(` EcoTrack - Server running on port ${PORT}`);
  console.log(` Developer Preview URL: http://localhost:${PORT}`);
  console.log('==================================================');
});
