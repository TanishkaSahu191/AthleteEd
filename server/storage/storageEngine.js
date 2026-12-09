const fs = require('fs');
const path = require('path');
const initialData = require('../data/demoData');

const STORE_DIR = path.join(__dirname, '../data/store');

function assertJsonFallbackAllowed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JSON-file fallback is disabled in production (NODE_ENV=production).');
  }
}

// Ensure directory exists in non-production
if (process.env.NODE_ENV !== 'production' && !fs.existsSync(STORE_DIR)) {
  fs.mkdirSync(STORE_DIR, { recursive: true });
}

// Helper to get file path
const getFilePath = (collection) => path.join(STORE_DIR, `${collection}.json`);

// Generic read with automatic initial seed fallback (development only)
function readCollection(collection, fallbackData = []) {
  assertJsonFallbackAllowed();
  const filePath = getFilePath(collection);
  try {
    if (!fs.existsSync(filePath)) {
      writeCollection(collection, fallbackData);
      return fallbackData;
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading ${collection} from store:`, err);
    return fallbackData;
  }
}

// Generic atomic write (development only)
function writeCollection(collection, data) {
  assertJsonFallbackAllowed();
  if (!fs.existsSync(STORE_DIR)) {
    fs.mkdirSync(STORE_DIR, { recursive: true });
  }
  const filePath = getFilePath(collection);
  const tempPath = `${filePath}.tmp`;
  try {
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempPath, filePath);
  } catch (err) {
    console.error(`Error writing ${collection} to store:`, err);
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error(`Fatal write error for ${collection}:`, e);
    }
  }
}

// Initial Seed Datasets for Academy Entities
const defaultAthletes = [
  { id: 'ATH-101', name: 'Aarav Sharma', sport: 'Football', team: 'Football · U-16', ageGroup: 'U-16', age: 15, coach: 'Coach David Miller', attendance: 96, status: 'Active', guardian: 'Rajesh Sharma', guardianPhone: '+91 98201 44521', admissionDate: '2026-01-15' },
  { id: 'ATH-102', name: 'Rohan Verma', sport: 'Football', team: 'Football · U-16', ageGroup: 'U-16', age: 15, coach: 'Coach David Miller', attendance: 94, status: 'Active', guardian: 'Vikram Verma', guardianPhone: '+91 98202 55632', admissionDate: '2026-01-18' },
  { id: 'ATH-103', name: 'Aditya Singh', sport: 'Cricket', team: 'Cricket · U-18', ageGroup: 'U-18', age: 17, coach: 'Coach Rajesh Sharma', attendance: 91, status: 'Conditional', guardian: 'Sunita Singh', guardianPhone: '+91 98203 66743', admissionDate: '2025-11-10' },
  { id: 'ATH-104', name: 'Kabir Patel', sport: 'Basketball', team: 'Basketball · U-14', ageGroup: 'U-14', age: 13, coach: 'Coach Sarah Jenkins', attendance: 98, status: 'Active', guardian: 'Manish Patel', guardianPhone: '+91 98204 77854', admissionDate: '2026-02-01' },
  { id: 'ATH-105', name: 'Arjun Mehta', sport: 'Football', team: 'Football · U-16', ageGroup: 'U-16', age: 15, coach: 'Coach David Miller', attendance: 88, status: 'Active', guardian: 'Neha Mehta', guardianPhone: '+91 98205 88965', admissionDate: '2026-01-20' },
  { id: 'ATH-106', name: 'Vivaan Gupta', sport: 'Athletics', team: 'Athletics · Elite', ageGroup: 'Elite', age: 16, coach: 'Coach Elena Rostova', attendance: 99, status: 'Active', guardian: 'Sanjay Gupta', guardianPhone: '+91 98206 99076', admissionDate: '2025-08-14' },
  { id: 'ATH-107', name: 'Ishaan Rao', sport: 'Tennis', team: 'Tennis · U-16', ageGroup: 'U-16', age: 15, coach: 'Coach Carlos Ortiz', attendance: 92, status: 'Active', guardian: 'Priya Rao', guardianPhone: '+91 98207 11287', admissionDate: '2025-10-05' },
  { id: 'ATH-108', name: 'Reyansh Jain', sport: 'Swimming', team: 'Swimming · Junior', ageGroup: 'U-14', age: 14, coach: 'Coach Rebecca Vance', attendance: 95, status: 'Active', guardian: 'Amit Jain', guardianPhone: '+91 98208 22398', admissionDate: '2026-01-10' },
  { id: 'ATH-109', name: 'Ayaan Khan', sport: 'Cricket', team: 'Cricket · U-18', ageGroup: 'U-18', age: 17, coach: 'Coach Rajesh Sharma', attendance: 87, status: 'Injured', guardian: 'Tariq Khan', guardianPhone: '+91 98209 33409', admissionDate: '2025-09-22' },
  { id: 'ATH-110', name: 'Krish Malhotra', sport: 'Basketball', team: 'Basketball · U-14', ageGroup: 'U-14', age: 13, coach: 'Coach Sarah Jenkins', attendance: 93, status: 'Active', guardian: 'Alok Malhotra', guardianPhone: '+91 98210 44510', admissionDate: '2026-02-12' },
  { id: 'ATH-111', name: 'Dev Shah', sport: 'Tennis', team: 'Tennis · U-16', ageGroup: 'U-16', age: 15, coach: 'Coach Carlos Ortiz', attendance: 96, status: 'Active', guardian: 'Bina Shah', guardianPhone: '+91 98211 55621', admissionDate: '2025-12-01' },
  { id: 'ATH-112', name: 'Atharv Das', sport: 'Football', team: 'Football · U-16', ageGroup: 'U-16', age: 15, coach: 'Coach David Miller', attendance: 97, status: 'Active', guardian: 'Pradip Das', guardianPhone: '+91 98212 66732', admissionDate: '2026-01-25' }
];

const defaultCoaches = [
  { id: 'COACH-01', name: 'Coach David Miller', sport: 'Football & Tennis', assignedTeam: 'Football · U-16', experience: '12 Years', qualification: 'UEFA A License · PTR Master Pro', athletesCount: 32, availability: 'Mon - Fri (8:00 AM - 6:00 PM)', sessionsCompleted: 148, rating: 4.9, status: 'Active' },
  { id: 'COACH-02', name: 'Coach Rajesh Sharma', sport: 'Cricket', assignedTeam: 'Cricket · U-18', experience: '15 Years', qualification: 'BCCI Level 3 High Performance Coach', athletesCount: 28, availability: 'Tue - Sat (7:00 AM - 5:30 PM)', sessionsCompleted: 162, rating: 4.8, status: 'Active' },
  { id: 'COACH-03', name: 'Coach Sarah Jenkins', sport: 'Basketball', assignedTeam: 'Basketball · U-14', experience: '8 Years', qualification: 'FIBA Level 2 Certified Coach', athletesCount: 24, availability: 'Mon - Sat (2:00 PM - 7:00 PM)', sessionsCompleted: 120, rating: 4.9, status: 'Active' },
  { id: 'COACH-04', name: 'Coach Carlos Ortiz', sport: 'Tennis', assignedTeam: 'Tennis · U-16', experience: '11 Years', qualification: 'ITF Level 3 · ATP Certified Coach', athletesCount: 18, availability: 'Mon - Fri (7:00 AM - 4:00 PM)', sessionsCompleted: 135, rating: 4.7, status: 'Active' },
  { id: 'COACH-05', name: 'Coach Elena Rostova', sport: 'Athletics & Sprints', assignedTeam: 'Athletics · Elite', experience: '14 Years', qualification: 'World Athletics Level 3 High Performance', athletesCount: 16, availability: 'Mon - Sat (6:00 AM - 12:00 PM)', sessionsCompleted: 140, rating: 5.0, status: 'Active' },
  { id: 'COACH-06', name: 'Coach Rebecca Vance', sport: 'Swimming & Aquatics', assignedTeam: 'Swimming · Junior', experience: '9 Years', qualification: 'ASCA Level 4 · FINA Certified', athletesCount: 20, availability: 'Mon - Fri (6:00 AM - 1:00 PM)', sessionsCompleted: 110, rating: 4.8, status: 'Active' }
];

const defaultPrograms = [
  { id: 'PROG-01', program: 'Football', ageGroup: 'U-16', assignedCoach: 'Coach David Miller', enrolledAthletes: 32, capacity: 36, venue: 'Main Ground Turf (Pitch 1)', fee: '₹18,000 / term', status: 'Active' },
  { id: 'PROG-02', program: 'Cricket', ageGroup: 'U-18', assignedCoach: 'Coach Rajesh Sharma', enrolledAthletes: 28, capacity: 30, venue: 'Cricket Oval & Nets', fee: '₹20,000 / term', status: 'Active' },
  { id: 'PROG-03', program: 'Basketball', ageGroup: 'U-14', assignedCoach: 'Coach Sarah Jenkins', enrolledAthletes: 24, capacity: 25, venue: 'Indoor Arena Court 1', fee: '₹15,000 / term', status: 'Active' },
  { id: 'PROG-04', program: 'Tennis', ageGroup: 'U-16', assignedCoach: 'Coach Carlos Ortiz', enrolledAthletes: 18, capacity: 20, venue: 'Clay Tennis Courts 1-4', fee: '₹25,000 / term', status: 'Active' },
  { id: 'PROG-05', program: 'Athletics', ageGroup: 'Elite', assignedCoach: 'Coach Elena Rostova', enrolledAthletes: 16, capacity: 20, venue: 'Synthetic 8-Lane Track', fee: '₹12,000 / term', status: 'Active' },
  { id: 'PROG-06', program: 'Swimming', ageGroup: 'Junior', assignedCoach: 'Coach Rebecca Vance', enrolledAthletes: 20, capacity: 24, venue: 'Olympic Aquatic Center', fee: '₹16,000 / term', status: 'Active' }
];

const defaultInvoices = [
  { id: 'INV-2026-001', athlete: 'Aarav Sharma', studentId: 'ATH-101', sport: 'Football · U-16', amount: 18000, term: 'Term 2 (2026)', status: 'Paid', dueDate: '2026-02-15', paidDate: '2026-02-10', discount: 'None' },
  { id: 'INV-2026-002', athlete: 'Rohan Verma', studentId: 'ATH-102', sport: 'Football · U-16', amount: 18000, term: 'Term 2 (2026)', status: 'Paid', dueDate: '2026-02-15', paidDate: '2026-02-12', discount: 'None' },
  { id: 'INV-2026-003', athlete: 'Aditya Singh', studentId: 'ATH-103', sport: 'Cricket · U-18', amount: 20000, term: 'Term 2 (2026)', status: 'Pending', dueDate: '2026-03-05', paidDate: null, discount: 'None' },
  { id: 'INV-2026-004', athlete: 'Kabir Patel', studentId: 'ATH-104', sport: 'Basketball · U-14', amount: 15000, term: 'Term 2 (2026)', status: 'Paid', dueDate: '2026-02-15', paidDate: '2026-02-14', discount: 'Sibling Discount (10%)' },
  { id: 'INV-2026-005', athlete: 'Arjun Mehta', studentId: 'ATH-105', sport: 'Football · U-16', amount: 18000, term: 'Term 2 (2026)', status: 'Overdue', dueDate: '2026-02-01', paidDate: null, discount: 'None' },
  { id: 'INV-2026-006', athlete: 'Vivaan Gupta', studentId: 'ATH-106', sport: 'Athletics · Elite', amount: 6000, term: 'Term 2 (2026)', status: 'Paid', dueDate: '2026-02-15', paidDate: '2026-02-08', discount: '50% Athletic Merit Scholarship' },
  { id: 'INV-2026-007', athlete: 'Ishaan Rao', studentId: 'ATH-107', sport: 'Tennis · U-16', amount: 25000, term: 'Term 2 (2026)', status: 'Pending', dueDate: '2026-03-10', paidDate: null, discount: 'None' },
  { id: 'INV-2026-008', athlete: 'Ayaan Khan', studentId: 'ATH-109', sport: 'Cricket · U-18', amount: 20000, term: 'Term 2 (2026)', status: 'Overdue', dueDate: '2026-01-30', paidDate: null, discount: 'None' }
];

const defaultAttendanceLogs = [
  {
    sessionId: 'SESS-2026-01',
    date: new Date().toISOString().split('T')[0],
    sport: 'Football',
    team: 'Football · U-16',
    venue: 'Main Ground Turf (Pitch 1)',
    recordedBy: 'Coach David Miller',
    records: [
      { id: 1, name: 'Aarav Sharma', status: 'Present', position: 'Striker', jersey: '10' },
      { id: 2, name: 'Rohan Verma', status: 'Present', position: 'Midfielder', jersey: '08' },
      { id: 3, name: 'Aditya Singh', status: 'Absent', position: 'Defender', jersey: '04' },
      { id: 4, name: 'Kabir Patel', status: 'Present', position: 'Winger', jersey: '07' },
      { id: 5, name: 'Arjun Mehta', status: 'Late', position: 'Goalkeeper', jersey: '01' },
      { id: 6, name: 'Vivaan Gupta', status: 'Present', position: 'Center Back', jersey: '05' },
      { id: 7, name: 'Ishaan Rao', status: 'Present', position: 'Full Back', jersey: '03' },
      { id: 8, name: 'Reyansh Jain', status: 'Present', position: 'Defensive Mid', jersey: '06' },
      { id: 9, name: 'Ayaan Khan', status: 'Absent', position: 'Forward', jersey: '11' },
      { id: 10, name: 'Krish Malhotra', status: 'Present', position: 'Attacking Mid', jersey: '18' },
      { id: 11, name: 'Dev Shah', status: 'Present', position: 'Right Back', jersey: '02' },
      { id: 12, name: 'Atharv Das', status: 'Present', position: 'Left Winger', jersey: '17' }
    ]
  }
];

const defaultAuditLogs = [
  { id: 'AUD-01', timestamp: new Date().toISOString(), actor: 'Admin', action: 'System Initialized & Permanent Storage Mounted', category: 'System' }
];

const defaultFacilities = [
  { id: 'FAC-01', name: 'Main Ground Turf (Pitch 1)', type: 'Outdoor Grass / FIFA Grade', currentAllocation: 'Football · U-16', coach: 'Coach David Miller', timeSlot: '4:00 PM – 5:30 PM', status: 'In Use' },
  { id: 'FAC-02', name: 'Indoor Basketball Arena', type: 'Hardwood Court / FIBA Spec', currentAllocation: 'Basketball · U-14', coach: 'Coach Sarah Jenkins', timeSlot: '2:30 PM – 4:00 PM', status: 'In Use' },
  { id: 'FAC-03', name: 'Cricket Oval & Practice Nets', type: 'Turf Wickets & 6 Practice Nets', currentAllocation: 'Cricket · U-18', coach: 'Coach Rajesh Sharma', timeSlot: '4:30 PM – 6:30 PM', status: 'Scheduled' },
  { id: 'FAC-04', name: 'Olympic Aquatic Center', type: '50m 10-Lane Heated Pool', currentAllocation: 'Swimming · Junior', coach: 'Coach Rebecca Vance', timeSlot: '6:00 AM – 7:30 AM', status: 'Available' },
  { id: 'FAC-05', name: 'Clay Tennis Courts (1–4)', type: 'Red Clay Courts', currentAllocation: 'Tennis · U-16', coach: 'Coach Carlos Ortiz', timeSlot: '3:30 PM – 5:30 PM', status: 'Scheduled' },
  { id: 'FAC-06', name: 'High-Performance Gym & Science Lab', type: 'Strength & Conditioning / Cryo', currentAllocation: 'All Squads Recovery', coach: 'Coach Marcus Vance', timeSlot: 'All Day (8:00 AM – 7:00 PM)', status: 'In Use' }
];

const defaultTelemetryProfiles = [
  {
    id: 'TEL-101',
    athleteId: 'stu_101',
    athleteName: 'Aarav Sharma',
    sport: 'Football',
    team: 'Football · U-16',
    age: 15,
    jersey: '10',
    attendance: 96,
    metrics: { sprint: '4.82s (40m)', accuracy: '84%', stamina: '88 VO2' },
    sportMetrics: {
      Football: { m1: '4.82s (40m)', m2: '84%', m3: '88 VO2', trend: '+4.2%' },
      Cricket: { m1: '54.2 avg', m2: '136 km/h', m3: '94%', trend: '+6.1%' },
      Basketball: { m1: '58%', m2: '31.2 in', m3: '7.8 APG', trend: '+5.3%' },
      Athletics: { m1: '10.94s', m2: '15.8 km', m3: '0.141s', trend: '+4.4%' }
    },
    observation: 'Elite acceleration on transition attacks. Clinical in 1v1 finishing inside the penalty box.',
    goals: 'Improve weak-foot shot power and defensive pressing intensity.',
    kpis: { attendanceRate: 92, attendedSessions: 22, totalSessions: 24, performanceScore: 85, performanceChange: 8, trainingLoad: 620, loadChange: 12, wellnessScore: 7.8, wellnessStatus: 'Good' },
    speedSeries: [78, 83, 80, 82, 85, 77, 86],
    powerSeries: [46, 60, 62, 59, 68, 56, 64],
    agilitySeries: [23, 25, 27, 24, 28, 25, 27],
    trainingLoad: [
      { day: 'May 12', load: 450 }, { day: 'May 13', load: 620 }, { day: 'May 14', load: 510 },
      { day: 'May 15', load: 700 }, { day: 'May 16', load: 880 }, { day: 'May 17', load: 650 }, { day: 'May 18', load: 620 }
    ],
    metricBreakdown: [
      { label: 'Top Speed', value: '31.4 km/h', change: '+5%', isPositive: true },
      { label: 'Average Power', value: '618 W', change: '+7%', isPositive: true },
      { label: 'Agility (5-10-5)', value: '4.32 s', change: '-3%', isPositive: true },
      { label: 'Endurance Index', value: '79', change: '+4%', isPositive: true },
      { label: 'Sprint Recovery', value: '18 s', change: '-2%', isPositive: true }
    ],
    recentSessions: [
      { id: 1, type: 'Strength Training', dateTime: 'May 18, 2024 • 09:00 AM', status: 'Attended', icon: 'dumbbell' },
      { id: 2, type: 'Speed & Agility', dateTime: 'May 16, 2024 • 04:00 PM', status: 'Attended', icon: 'activity' },
      { id: 3, type: 'Endurance Training', dateTime: 'May 15, 2024 • 09:00 AM', status: 'Attended', icon: 'bike' },
      { id: 4, type: 'Power Training', dateTime: 'May 13, 2024 • 04:00 PM', status: 'Missed', icon: 'zap' }
    ]
  },
  {
    id: 'TEL-102',
    athleteId: 'stu_102',
    athleteName: 'Rohan Verma',
    sport: 'Football',
    team: 'Football · U-16',
    age: 15,
    jersey: '08',
    attendance: 92,
    metrics: { sprint: '5.01s (40m)', accuracy: '89%', stamina: '91 VO2' },
    sportMetrics: {
      Football: { m1: '5.01s (40m)', m2: '89%', m3: '91 VO2', trend: '+4.8%' },
      Cricket: { m1: '49.8 avg', m2: '131 km/h', m3: '93%', trend: '+4.5%' },
      Basketball: { m1: '54%', m2: '29.8 in', m3: '6.9 APG', trend: '+4.7%' },
      Athletics: { m1: '11.12s', m2: '15.2 km', m3: '0.144s', trend: '+3.9%' }
    },
    observation: 'Playmaker with exceptional spatial vision and through-ball distribution.',
    goals: 'Increase physical strength for midfield duel retention.',
    kpis: { attendanceRate: 96, attendedSessions: 23, totalSessions: 24, performanceScore: 89, performanceChange: 10, trainingLoad: 645, loadChange: 9, wellnessScore: 8.4, wellnessStatus: 'Peak' },
    speedSeries: [82, 85, 84, 86, 89, 84, 90],
    powerSeries: [52, 62, 66, 63, 71, 61, 69],
    agilitySeries: [25, 26, 28, 27, 30, 28, 31],
    trainingLoad: [
      { day: 'May 12', load: 500 }, { day: 'May 13', load: 640 }, { day: 'May 14', load: 590 },
      { day: 'May 15', load: 730 }, { day: 'May 16', load: 810 }, { day: 'May 17', load: 670 }, { day: 'May 18', load: 645 }
    ]
  },
  {
    id: 'TEL-103',
    athleteId: 'stu_103',
    athleteName: 'Kabir Patel',
    sport: 'Football',
    team: 'Football · U-16',
    age: 16,
    jersey: '07',
    attendance: 94,
    metrics: { sprint: '4.78s (40m)', accuracy: '81%', stamina: '86 VO2' },
    sportMetrics: {
      Football: { m1: '4.78s (40m)', m2: '81%', m3: '86 VO2', trend: '+5.1%' },
      Cricket: { m1: '51.0 avg', m2: '128 km/h', m3: '95%', trend: '+5.2%' },
      Basketball: { m1: '52%', m2: '30.4 in', m3: '6.4 APG', trend: '+4.1%' },
      Athletics: { m1: '11.05s', m2: '14.9 km', m3: '0.138s', trend: '+4.8%' }
    },
    observation: 'Pacey left winger with dangerous crossing accuracy. Consistently beats fullback.',
    goals: 'Improve cut-back decision making under high pressure.',
    kpis: { attendanceRate: 94, attendedSessions: 21, totalSessions: 22, performanceScore: 87, performanceChange: 7, trainingLoad: 580, loadChange: 6, wellnessScore: 8.1, wellnessStatus: 'Good' },
    speedSeries: [79, 84, 83, 81, 86, 82, 88],
    powerSeries: [48, 56, 58, 55, 63, 57, 61],
    agilitySeries: [22, 24, 25, 24, 27, 26, 28]
  },
  {
    id: 'TEL-104',
    athleteId: 'stu_104',
    athleteName: 'Arjun Mehta',
    sport: 'Football',
    team: 'Football · U-16',
    age: 15,
    jersey: '01',
    attendance: 88,
    metrics: { sprint: '5.20s (40m)', accuracy: '78%', stamina: '82 VO2' },
    sportMetrics: {
      Football: { m1: '5.20s (40m)', m2: '78%', m3: '82 VO2', trend: '+3.1%' },
      Cricket: { m1: '46.4 avg', m2: '134 km/h', m3: '91%', trend: '+3.8%' },
      Basketball: { m1: '50%', m2: '27.9 in', m3: '5.5 APG', trend: '+3.4%' },
      Athletics: { m1: '11.38s', m2: '14.4 km', m3: '0.152s', trend: '+2.9%' }
    },
    observation: 'Quick reflexes and command of the six-yard box. High penalty save percentage.',
    goals: 'Work on long-distance goal kick accuracy and box communication.',
    kpis: { attendanceRate: 88, attendedSessions: 21, totalSessions: 24, performanceScore: 81, performanceChange: 5, trainingLoad: 540, loadChange: 4, wellnessScore: 7.5, wellnessStatus: 'Good' },
    speedSeries: [72, 74, 75, 76, 78, 74, 79],
    powerSeries: [50, 54, 57, 56, 62, 58, 60],
    agilitySeries: [21, 22, 23, 22, 24, 23, 25]
  },
  {
    id: 'TEL-105',
    athleteId: 'stu_105',
    athleteName: 'Vivaan Gupta',
    sport: 'Football',
    team: 'Football · U-16',
    age: 16,
    jersey: '05',
    attendance: 98,
    metrics: { sprint: '4.95s (40m)', accuracy: '86%', stamina: '90 VO2' },
    sportMetrics: {
      Football: { m1: '4.95s (40m)', m2: '86%', m3: '90 VO2', trend: '+4.5%' },
      Cricket: { m1: '48.9 avg', m2: '130 km/h', m3: '92%', trend: '+4.9%' },
      Basketball: { m1: '55%', m2: '28.6 in', m3: '6.1 APG', trend: '+4.9%' },
      Athletics: { m1: '11.24s', m2: '16.4 km', m3: '0.146s', trend: '+5.1%' }
    },
    observation: 'Stalwart central defender. Dominates aerial duels and organizes offside trap.',
    goals: 'Refine progressive forward passes out of the backline.',
    kpis: { attendanceRate: 98, attendedSessions: 24, totalSessions: 24, performanceScore: 88, performanceChange: 9, trainingLoad: 690, loadChange: 11, wellnessScore: 8.6, wellnessStatus: 'Peak' },
    speedSeries: [76, 80, 79, 81, 84, 80, 85],
    powerSeries: [58, 64, 66, 65, 73, 68, 72],
    agilitySeries: [24, 25, 26, 25, 27, 26, 28]
  },
  {
    id: 'TEL-106',
    athleteId: 'stu_106',
    athleteName: 'Ishaan Rao',
    sport: 'Football',
    team: 'Football · U-16',
    age: 15,
    jersey: '03',
    attendance: 90,
    metrics: { sprint: '4.88s (40m)', accuracy: '83%', stamina: '89 VO2' },
    sportMetrics: {
      Football: { m1: '4.88s (40m)', m2: '83%', m3: '89 VO2', trend: '+4.0%' },
      Cricket: { m1: '52.1 avg', m2: '129 km/h', m3: '96%', trend: '+5.7%' },
      Basketball: { m1: '53%', m2: '29.1 in', m3: '6.7 APG', trend: '+4.6%' },
      Athletics: { m1: '11.18s', m2: '15.5 km', m3: '0.143s', trend: '+3.7%' }
    },
    observation: 'High work-rate wingback. Excellent overlapping runs and defensive recovery.',
    goals: 'Maintain positional discipline during opposing counterattacks.',
    kpis: { attendanceRate: 90, attendedSessions: 22, totalSessions: 24, performanceScore: 84, performanceChange: 6, trainingLoad: 610, loadChange: 8, wellnessScore: 7.9, wellnessStatus: 'Good' },
    speedSeries: [77, 81, 80, 82, 84, 79, 84],
    powerSeries: [49, 58, 60, 58, 65, 60, 63],
    agilitySeries: [23, 24, 26, 25, 27, 25, 27]
  }
];

// Database Engine Object
const StorageEngine = {
  // Athletes
  getAthletes: () => readCollection('athletes', defaultAthletes),
  saveAthletes: (data) => writeCollection('athletes', data),
  addAthlete: (athlete) => {
    const list = StorageEngine.getAthletes();
    list.unshift(athlete);
    StorageEngine.saveAthletes(list);
    return athlete;
  },
  updateAthlete: (id, updates) => {
    const list = StorageEngine.getAthletes();
    const idx = list.findIndex(a => a.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      StorageEngine.saveAthletes(list);
      return list[idx];
    }
    return null;
  },

  // Coaches
  getCoaches: () => readCollection('coaches', defaultCoaches),
  saveCoaches: (data) => writeCollection('coaches', data),
  addCoach: (coach) => {
    const list = StorageEngine.getCoaches();
    list.unshift(coach);
    StorageEngine.saveCoaches(list);
    return coach;
  },

  // Programs
  getPrograms: () => readCollection('programs', defaultPrograms),
  savePrograms: (data) => writeCollection('programs', data),
  addProgram: (program) => {
    const list = StorageEngine.getPrograms();
    list.push(program);
    StorageEngine.savePrograms(list);
    return program;
  },

  // Invoices & Payments
  getInvoices: () => readCollection('invoices', defaultInvoices),
  getInvoiceById: (id) => StorageEngine.getInvoices().find(inv => inv.id === id) || null,
  saveInvoices: (data) => writeCollection('invoices', data),
  markInvoicePaid: (id, paymentDetails) => {
    const list = StorageEngine.getInvoices();
    const idx = list.findIndex(inv => inv.id === id);
    if (idx !== -1) {
      list[idx].status = 'Paid';
      list[idx].paidDate = new Date().toISOString().split('T')[0];
      list[idx].paymentMethod = paymentDetails?.method || 'Online Payment Gateway';
      list[idx].transactionRef = paymentDetails?.transactionRef || `TXN-${Date.now()}`;
      StorageEngine.saveInvoices(list);
      return list[idx];
    }
    return null;
  },

  // Attendance
  getAttendanceLogs: () => readCollection('attendance', defaultAttendanceLogs),
  saveAttendanceLogs: (data) => writeCollection('attendance', data),
  recordAttendanceSession: (sessionData) => {
    const list = StorageEngine.getAttendanceLogs();
    const session = {
      sessionId: `SESS-${Date.now()}`,
      recordedAt: new Date().toISOString(),
      ...sessionData
    };
    list.unshift(session);
    StorageEngine.saveAttendanceLogs(list);
    return session;
  },

  // Applications
  getApplications: () => readCollection('applications', initialData.applications || []),
  saveApplications: (data) => writeCollection('applications', data),
  addApplication: (application) => {
    const list = StorageEngine.getApplications();
    list.unshift(application);
    StorageEngine.saveApplications(list);
    return application;
  },
  updateApplicationStatus: (id, statusOrUpdates) => {
    const list = StorageEngine.getApplications();
    const idx = list.findIndex(a => a.id === id);
    if (idx !== -1) {
      if (typeof statusOrUpdates === 'string') {
        list[idx].status = statusOrUpdates;
      } else if (statusOrUpdates && typeof statusOrUpdates === 'object') {
        Object.assign(list[idx], statusOrUpdates);
      }
      StorageEngine.saveApplications(list);
      return list[idx];
    }
    return null;
  },

  // Timetable Entries
  getTimetableEntries: () => readCollection('timetableEntries', initialData.timetableEntries || []),
  saveTimetableEntries: (data) => writeCollection('timetableEntries', data),

  // Medical Records, Students, Fees & Leave Requests
  getMedicalRecords: () => readCollection('medicalRecords', initialData.medicalRecords || []),
  saveMedicalRecords: (data) => writeCollection('medicalRecords', data),
  getStudents: () => readCollection('students', initialData.students || []),
  saveStudents: (data) => writeCollection('students', data),
  getFees: () => readCollection('fees', initialData.fees || []),
  saveFees: (data) => writeCollection('fees', data),
  getLeaveRequests: () => readCollection('leaveRequests', initialData.leaveRequests || []),
  saveLeaveRequests: (data) => writeCollection('leaveRequests', data),

  // Facilities
  getFacilities: () => readCollection('facilities', defaultFacilities),
  saveFacilities: (data) => writeCollection('facilities', data),
  updateFacility: (id, updates) => {
    const list = StorageEngine.getFacilities();
    const idx = list.findIndex(f => f.id === id || f.name === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      StorageEngine.saveFacilities(list);
      return list[idx];
    }
    return null;
  },

  // Telemetry Profiles
  getTelemetryProfiles: () => readCollection('telemetryProfiles', defaultTelemetryProfiles),
  saveTelemetryProfiles: (data) => writeCollection('telemetryProfiles', data),

  // Audit Logs
  getAuditLogs: () => readCollection('auditLogs', defaultAuditLogs),
  saveAuditLogs: (data) => writeCollection('auditLogs', data),
  logAction: (actor, action, category = 'General') => {
    const list = StorageEngine.getAuditLogs();
    const entry = {
      id: `AUD-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor,
      action,
      category
    };
    list.unshift(entry);
    StorageEngine.saveAuditLogs(list);
    return entry;
  },

  // Users (Synced with Auth)
  getUsers: () => readCollection('users', initialData.users || []),
  saveUsers: (data) => writeCollection('users', data),
  addUser: (user) => {
    const list = StorageEngine.getUsers();
    list.push(user);
    StorageEngine.saveUsers(list);
    return user;
  },
  updateUser: (idOrUid, updates) => {
    const list = StorageEngine.getUsers();
    const idx = list.findIndex(u => u.id === idOrUid || u.uid === idOrUid);
    if (idx !== -1) {
      Object.assign(list[idx], updates);
      StorageEngine.saveUsers(list);
      return list[idx];
    }
    return null;
  }
};

module.exports = StorageEngine;
