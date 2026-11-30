const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const { connectDB, getDBStatus } = require('./config/db');

// Route imports
const authRoutes = require('./routes/authRoutes');
const admissionsRoutes = require('./routes/admissionsRoutes');
const timetableRoutes = require('./routes/timetableRoutes');
const parentRoutes = require('./routes/parentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const medicalRoutes = require('./routes/medicalRoutes');
const academyRoutes = require('./routes/academyRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB / Initialize Storage
connectDB();

// Middleware: Production Security Headers & CORS
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

app.use(cors({
  origin: '*', // Allow Next.js frontend dev & production
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admissions', admissionsRoutes);
app.use('/api/v1/applications', admissionsRoutes);
app.use('/api/v1/timetable', timetableRoutes);
app.use('/api/v1/parent', parentRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/medical', medicalRoutes);
app.use('/api/v1/academy', academyRoutes);
app.use('/api/v1/payments', paymentRoutes);

// Health check & System info
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    platform: 'AthleteEd API - Sports Academy Academic Boarding School Platform',
    version: '2.0.0 (Production Core)',
    databaseConnected: getDBStatus(),
    storageEngine: 'Persistent Disk Store (server/data/store)',
    timestamp: new Date().toISOString()
  });
});

// Root route
app.get('/', (req, res) => {
  res.send('AthleteEd REST API is active. Access endpoints via /api/v1/...');
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('API Error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(` AthleteEd Express Server running on port ${PORT}`);
  console.log(` API Endpoint: http://localhost:${PORT}/api/v1/health`);
  console.log(`=================================================`);
});

module.exports = app;
