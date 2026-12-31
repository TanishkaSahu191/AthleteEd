export const COURSES = [
  {
    id: 'tennis-academy',
    title: 'Tennis Academy',
    level: 'ITF Junior / UTR / ATP Pathway',
    director: 'Coach David Miller (Ex-ATP)',
    facilities: '12 Clay Courts, 8 Hard Courts, Indoor Arena',
    trainingHours: '22 hrs / week',
    desc: '12 clay and hard courts, smart-court video analytics, and tour-proven coaching.',
    badge: 'Championship Track',
    stats: '48 Athletes · 14 National Titles',
    price: 25000,
    currency: 'INR',
    period: 'term',
    image: '/images/tennis.jpg',
    features: [
      'High-speed video biomechanics (PlaySight)',
      'Customized racket stringing & equipment lab',
      'Tactical match psychology & tournament travel coaching'
    ]
  },
  {
    id: 'elite-football',
    title: 'Elite Football (Soccer)',
    level: 'UEFA Pro Methodology',
    director: 'Coach Marcus Vance (UEFA Pro License)',
    facilities: '3 FIFA Quality Pro Turf pitches, 2 Natural Grass',
    trainingHours: '20 hrs / week',
    desc: 'FIFA-grade turf, GPS load monitoring, and European academy showcase tours.',
    badge: 'Pro Pathway',
    stats: '52 Athletes · 6 Pro Signings',
    price: 18000,
    currency: 'INR',
    period: 'term',
    image: '/images/football.jpg',
    features: [
      'GPS load monitoring (Catapult sports tracking)',
      'Positional tactical analysis & set-piece mastery',
      'Goalkeeping specialist squad training'
    ]
  },
  {
    id: 'basketball-prep',
    title: 'Basketball Prep',
    level: 'FIBA & NCAA Division I Prep',
    director: 'Coach Jamal Harris (Former D1 Coach)',
    facilities: '4 NCAA Regulation Hardwood Courts',
    trainingHours: '20 hrs / week',
    desc: 'Regulation hardwood courts, shooting telemetry labs, and national prep showcases.',
    badge: 'NCAA Division I Track',
    stats: '36 Athletes · 100% College Placed',
    price: 15000,
    currency: 'INR',
    period: 'term',
    image: '/images/basketball.jpg',
    features: [
      'Dr. Dish shooting machines with real-time arc analytics',
      'Plyometric vertical jump enhancement program',
      'Film breakdown & defensive schemes'
    ]
  },
  {
    id: 'olympic-swimming',
    title: 'Olympic Swimming',
    level: '50m Olympic Aquatic Center',
    director: 'Coach Rebecca Vance (ASCA Level 4)',
    facilities: '50m 10-Lane Heated Olympic Pool',
    trainingHours: '18 hrs / week',
    desc: 'Underwater stroke analysis, physiological testing, and race optimization.',
    badge: 'National Qualifying',
    stats: '28 Athletes · 3 Olympic Trials',
    price: 16000,
    currency: 'INR',
    period: 'term',
    image: '/images/swimming.jpg',
    features: [
      'Underwater high-speed stroke biomechanics cameras',
      'Lactate threshold & aerobic conditioning testing',
      'Starts, turns, and race-pace telemetry optimization'
    ]
  },
  {
    id: 'track-field-athletics',
    title: 'Track & Field Athletics',
    level: 'IAAF Certified Mondo Track',
    director: 'Coach Elena Rostova (World Athletics L3)',
    facilities: '8-Lane Synthetic Track & Sprint Lab',
    trainingHours: '18 hrs / week',
    desc: 'Laser sprint timing, reactive agility gates, and personalized load tracking.',
    badge: 'Peak Velocity',
    stats: '24 Athletes · 8 State Records',
    price: 12000,
    currency: 'INR',
    period: 'term',
    image: '/images/athletics.jpg',
    features: [
      'Laser sprint timing & force-plate block analysis',
      'Reactive agility gates & speed mechanics coaching',
      'Periodized load tracking to prevent overuse injuries'
    ]
  },
  {
    id: 'golf-performance',
    title: 'Golf Performance',
    level: 'TrackMan 4 Radar & PGA Faculty',
    director: 'Coach Aryan Mehta (PGA Certified)',
    facilities: '18-Hole Championship Course & TrackMan Bays',
    trainingHours: '20 hrs / week',
    desc: '18-hole championship access, 3D swing kinematics, and junior tour exemptions.',
    badge: 'Junior Tour Track',
    stats: '16 Athletes · AJGA Exemptions',
    price: 22000,
    currency: 'INR',
    period: 'term',
    image: '/images/golf.jpg',
    features: [
      'TrackMan 4 radar launch & spin analytics bays',
      '3D swing kinematics & short-game precision lab',
      'Tournament preparation & mental performance coaching'
    ]
  }
];

export function formatINRPrice(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}
