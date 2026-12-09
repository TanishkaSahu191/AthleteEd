const mongoose = require('mongoose');

const telemetryProfileSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  athleteId: { type: String },
  athleteName: { type: String, required: true },
  sport: { type: String, required: true },
  team: { type: String },
  age: { type: Number, default: 15 },
  jersey: { type: String },
  attendance: { type: Number, default: 95 },
  metrics: { type: mongoose.Schema.Types.Mixed, default: {} },
  sportMetrics: { type: mongoose.Schema.Types.Mixed, default: {} },
  observation: { type: String },
  goals: { type: String },
  kpis: { type: mongoose.Schema.Types.Mixed, default: {} },
  speedSeries: { type: [Number], default: [] },
  powerSeries: { type: [Number], default: [] },
  agilitySeries: { type: [Number], default: [] },
  trainingLoad: { type: [mongoose.Schema.Types.Mixed], default: [] },
  metricBreakdown: { type: [mongoose.Schema.Types.Mixed], default: [] },
  recentSessions: { type: [mongoose.Schema.Types.Mixed], default: [] },
  attendanceMonths: { type: [mongoose.Schema.Types.Mixed], default: [] }
}, { strict: false, id: false, versionKey: false });

module.exports = mongoose.models.TelemetryProfile || mongoose.model('TelemetryProfile', telemetryProfileSchema);
