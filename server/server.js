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

// Middleware: Production Security Headers & CORS
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

const isProd = process.env.NODE_ENV === 'production';

app.use(cors({
  origin(origin, callback) {
    // Allow non-browser requests (curl, health probes, server-to-server)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    if (!isProd && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return callback(null, true);
    }
    if (!isProd && allowedOrigins.length === 0) {
      return callback(null, true);
    }
    const corsErr = new Error(`CORS origin denied: ${origin}`);
    corsErr.status = 403;
    return callback(corsErr);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
// Preserve raw body for FinTech webhook signature verification BEFORE express.json()
app.use('/api/v1/payments/webhook', express.raw({ type: 'application/json' }));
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
  const databaseConnected = getDBStatus();
  const statusCode = databaseConnected ? 200 : 503;

  res.status(statusCode).json({
    status: databaseConnected ? 'healthy' : 'degraded',
    platform: 'AthleteEd API - Sports Academy Academic Boarding School Platform',
    version: '2.0.0 (Production Core)',
    environment: process.env.NODE_ENV || 'development',
    databaseConnected,
    storageEngine: databaseConnected
      ? 'MongoDB (Mongoose)'
      : 'Development JSON Fallback (server/data/store)',
    timestamp: new Date().toISOString()
  });
});

// Root route
app.get('/', (req, res) => {
  res.send('AthleteEd REST API is active. Access endpoints via /api/v1/...');
});

// Global Error Handler
app.use((err, req, res, next) => {
  const status = err.status || 500;
  console.error(`API Error [${req.method} ${req.originalUrl}] (${status}):`, err.stack || err.message);
  const safeMessage =
    status >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal Server Error'
      : (err.message || 'Internal Server Error');
  res.status(status).json({
    success: false,
    message: safeMessage
  });
});

async function startServer() {
  await connectDB();
  return new Promise((resolve) => {
    const server = app.listen(PORT, () => {
      console.log(`=================================================`);
      console.log(` AthleteEd Express Server running on port ${PORT}`);
      console.log(` API Endpoint: http://localhost:${PORT}/api/v1/health`);
      console.log(`=================================================`);
      resolve(server);
    });
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('[Fatal] Server startup failed:', err);
    process.exit(1);
  });
}

app.startServer = startServer;
module.exports = app;
