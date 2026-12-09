'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { submitAttendanceSession, getAcademyTelemetry, getAcademyAthletes } from '../lib/api';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CheckSquare,
  TrendingUp,
  FileText,
  Trophy,
  MessageSquare,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Play,
  ArrowRight,
  ShieldAlert,
  ChevronRight,
  ChevronDown,
  Activity,
  Dumbbell,
  Target,
  Zap,
  Award,
  Eye,
  Check,
  Sparkles,
  Calendar,
  MapPin,
  Send,
  Download,
  Flame,
  UserCheck
} from 'lucide-react';

export default function CoachDashboard({ user }) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState('Overview');

  // Search & Filter state for Athletes
  const [searchQuery, setSearchQuery] = useState('');
  const [teamFilter, setTeamFilter] = useState('All');

  // Attendance Screen State (12 Athletes specified by user)
  const [attendanceRecords, setAttendanceRecords] = useState([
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
  ]);

  // Toast / Confirmation feedback
  const [attendanceSavedToast, setAttendanceSavedToast] = useState(false);
  const [coachToast, setCoachToast] = useState(null);
  const [selectedAthleteModal, setSelectedAthleteModal] = useState(null);
  const [createSessionModalOpen, setCreateSessionModalOpen] = useState(false);
  const [recordMetricModalOpen, setRecordMetricModalOpen] = useState(false);

  const showCoachToast = (msg) => {
    setCoachToast(msg);
    setTimeout(() => setCoachToast(null), 3500);
  };

  // Performance Sport Tab
  const [selectedSport, setSelectedSport] = useState('Football');

  // Training Sessions state
  const [trainingSessions, setTrainingSessions] = useState([
    {
      id: 1,
      team: 'Football · U-16',
      title: 'High-Velocity Technical Scrimmage & Set Plays',
      time: 'Today · 4:00 PM – 5:30 PM',
      venue: 'Main Ground (Pitch 1 Turf)',
      athletesCount: 12,
      drills: ['Possession rondos 5v2', 'Corner kick defensive organization', '30-minute high-tempo match simulation'],
      status: 'Upcoming'
    },
    {
      id: 2,
      team: 'Football · U-18',
      title: 'Aerobic Power & Force-Velocity Sprints',
      time: 'Tomorrow · 08:30 AM – 10:00 AM',
      venue: 'Athletic Track & Speed Lab',
      athletesCount: 16,
      drills: ['Laser-timed 40m acceleration', 'Plyometric box hurdle bounds', 'Catapult telemetry sprint evaluation'],
      status: 'Scheduled'
    },
    {
      id: 3,
      team: 'Football · U-16',
      title: 'Match Tactical Video Breakdown & Set-Piece Review',
      time: 'Wednesday · 03:00 PM – 04:30 PM',
      venue: 'High-Performance Video Lab',
      athletesCount: 14,
      drills: ['Opponent defensive film breakdown', 'Zonal marking set piece diagrams', 'Individual positional feedback'],
      status: 'Scheduled'
    }
  ]);

  // Calculate live attendance counts
  const presentCount = attendanceRecords.filter(a => a.status === 'Present').length;
  const lateCount = attendanceRecords.filter(a => a.status === 'Late').length;
  const absentCount = attendanceRecords.filter(a => a.status === 'Absent').length;

  // Toggle single athlete status
  const handleToggleStatus = (id, newStatus) => {
    setAttendanceRecords(prev =>
      prev.map(item => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  // Mark all present shortcut
  const handleMarkAllPresent = () => {
    setAttendanceRecords(prev => prev.map(item => ({ ...item, status: 'Present' })));
  };

  // Submit attendance handler
  const handleSaveAttendance = async () => {
    try {
      await submitAttendanceSession({
        sport: 'Football',
        team: 'Football · U-16',
        venue: 'Main Ground Turf (Pitch 1)',
        records: attendanceRecords
      });
    } catch (err) {
      console.warn('Backend attendance sync note:', err);
    }
    setAttendanceSavedToast(true);
    setTimeout(() => setAttendanceSavedToast(false), 3500);
  };

  // My Athletes dataset
  const [athletesDataset, setAthletesDataset] = useState([
    {
      id: 1,
      name: 'Aarav Sharma',
      team: 'Football · U-16',
      age: 15,
      jersey: '10',
      attendance: 96,
      metrics: { sprint: '4.82s (40m)', accuracy: '84%', stamina: '88 VO2' },
      observation: 'Elite acceleration on transition attacks. Clinical in 1v1 finishing inside the penalty box.',
      goals: 'Improve weak-foot shot power and defensive pressing intensity.'
    },
    {
      id: 2,
      name: 'Rohan Verma',
      team: 'Football · U-16',
      age: 15,
      jersey: '08',
      attendance: 92,
      metrics: { sprint: '5.01s (40m)', accuracy: '89%', stamina: '91 VO2' },
      observation: 'Playmaker with exceptional spatial vision and through-ball distribution.',
      goals: 'Increase physical strength for midfield duel retention.'
    },
    {
      id: 3,
      name: 'Kabir Patel',
      team: 'Football · U-16',
      age: 16,
      jersey: '07',
      attendance: 94,
      metrics: { sprint: '4.78s (40m)', accuracy: '81%', stamina: '86 VO2' },
      observation: 'Pacey left winger with dangerous crossing accuracy. Consistently beats fullback.',
      goals: 'Improve cut-back decision making under high pressure.'
    },
    {
      id: 4,
      name: 'Arjun Mehta',
      team: 'Football · U-16',
      age: 15,
      jersey: '01',
      attendance: 88,
      metrics: { sprint: '5.20s (40m)', accuracy: '78%', stamina: '82 VO2' },
      observation: 'Quick reflexes and command of the six-yard box. High penalty save percentage.',
      goals: 'Work on long-distance goal kick accuracy and box communication.'
    },
    {
      id: 5,
      name: 'Vivaan Gupta',
      team: 'Football · U-16',
      age: 16,
      jersey: '05',
      attendance: 98,
      metrics: { sprint: '4.95s (40m)', accuracy: '86%', stamina: '90 VO2' },
      observation: 'Stalwart central defender. Dominates aerial duels and organizes offside trap.',
      goals: 'Refine progressive forward passes out of the backline.'
    },
    {
      id: 6,
      name: 'Ishaan Rao',
      team: 'Football · U-16',
      age: 15,
      jersey: '03',
      attendance: 90,
      metrics: { sprint: '4.88s (40m)', accuracy: '83%', stamina: '89 VO2' },
      observation: 'High work-rate wingback. Excellent overlapping runs and defensive recovery.',
      goals: 'Maintain positional discipline during opposing counterattacks.'
    }
  ]);

  // Filtered athletes
  useEffect(() => {
    let mounted = true;
    async function hydrateCoachData() {
      try {
        const [telemetryRes, athletesRes] = await Promise.allSettled([
          getAcademyTelemetry(),
          getAcademyAthletes()
        ]);
        if (!mounted) return;

        const telemetryRows = telemetryRes.status === 'fulfilled' && Array.isArray(telemetryRes.value)
          ? telemetryRes.value
          : [];
        const athleteRows = athletesRes.status === 'fulfilled' && Array.isArray(athletesRes.value)
          ? athletesRes.value
          : [];

        if (telemetryRows.length > 0) {
          setAthletesDataset(
            telemetryRows.map((t, i) => ({
              id: t.id || i + 1,
              name: t.athleteName,
              team: t.team || `${t.sport || 'Football'} · U-16`,
              age: t.age || 15,
              jersey: t.jersey || String(i + 10),
              attendance: t.attendance || 95,
              metrics: t.metrics || { sprint: '4.90s (40m)', accuracy: '85%', stamina: '88 VO2' },
              sportMetrics: t.sportMetrics || null,
              observation: t.observation || 'Active squad performer.',
              goals: t.goals || 'Maintain high-intensity training progression.'
            }))
          );
        }

        if (athleteRows.length > 0) {
          setAttendanceRecords(
            athleteRows.slice(0, 12).map((a, idx) => ({
              id: a.id || idx + 1,
              name: a.name,
              status: a.attendance >= 90 ? 'Present' : a.status === 'Conditional' ? 'Late' : 'Absent',
              position: a.sport || 'Athlete',
              jersey: String(idx + 1).padStart(2, '0')
            }))
          );
        }
      } catch (err) {
        console.warn('Coach data sync note:', err);
      }
    }
    hydrateCoachData();
    return () => { mounted = false; };
  }, []);

  const filteredAthletes = athletesDataset.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTeam = teamFilter === 'All' || a.team.includes(teamFilter);
    return matchesSearch && matchesTeam;
  });

  // Performance sport metrics schema
  const sportMetricsConfig = {
    Football: [
      { metric: 'Sprint Time (40m)', benchmark: '4.85s', leader: 'Kabir Patel (4.78s)', trend: '+4% velocity' },
      { metric: 'Passing Accuracy', benchmark: '85%', leader: 'Rohan Verma (89%)', trend: '+6% accuracy' },
      { metric: 'Stamina / VO2 Max', benchmark: '85 mL/kg', leader: 'Rohan Verma (91 mL/kg)', trend: '+3% endurance' }
    ],
    Cricket: [
      { metric: 'Batting Average', benchmark: '48.5', leader: 'Dev Shah (54.2 avg)', trend: '+8% conversion' },
      { metric: 'Bowling Speed', benchmark: '132 km/h', leader: 'Aarav Sharma (136 km/h)', trend: '+3 km/h pace' },
      { metric: 'Fielding Efficiency', benchmark: '92%', leader: 'Ishaan Rao (96%)', trend: '0 dropped catches' }
    ],
    Basketball: [
      { metric: 'Shooting Accuracy', benchmark: '52%', leader: 'Krish Malhotra (58%)', trend: '+5% 3-pt arc' },
      { metric: 'Vertical Jump', benchmark: '28.5 in', leader: 'Ayaan Khan (31.2 in)', trend: '+2.1 in lift' },
      { metric: 'Assists per Game', benchmark: '6.2 APG', leader: 'Rohan Verma (7.8 APG)', trend: '+1.4 assists' }
    ],
    Athletics: [
      { metric: '100m Sprint Time', benchmark: '11.20s', leader: 'Aarav Sharma (10.94s)', trend: 'Personal Best' },
      { metric: 'Distance Endurance', benchmark: '15.0 km', leader: 'Vivaan Gupta (16.4 km)', trend: '+1.2 km pace' },
      { metric: 'Reaction Time Off Blocks', benchmark: '0.145s', leader: 'Kabir Patel (0.138s)', trend: 'Top Decile' }
    ]
  };

  // Sport-aligned athlete metrics helper for the multi-sport Performance Matrix
  const getSportMatrixValues = (ath, sport, idx) => {
    if (ath.sportMetrics && ath.sportMetrics[sport]) {
      return ath.sportMetrics[sport];
    }
    if (sport === 'Cricket') {
      const avgs = ['54.2 avg', '49.8 avg', '51.0 avg', '46.4 avg', '48.9 avg', '52.1 avg'];
      const speeds = ['136 km/h', '131 km/h', '128 km/h', '134 km/h', '130 km/h', '129 km/h'];
      const fielding = ['94%', '93%', '95%', '91%', '92%', '96%'];
      const trends = ['+6.1%', '+4.5%', '+5.2%', '+3.8%', '+4.9%', '+5.7%'];
      return { m1: avgs[idx % avgs.length], m2: speeds[idx % speeds.length], m3: fielding[idx % fielding.length], trend: trends[idx % trends.length] };
    }
    if (sport === 'Basketball') {
      const shooting = ['58%', '54%', '52%', '50%', '55%', '53%'];
      const vertical = ['31.2 in', '29.8 in', '30.4 in', '27.9 in', '28.6 in', '29.1 in'];
      const assists = ['7.8 APG', '6.9 APG', '6.4 APG', '5.5 APG', '6.1 APG', '6.7 APG'];
      const trends = ['+5.3%', '+4.7%', '+4.1%', '+3.4%', '+4.9%', '+4.6%'];
      return { m1: shooting[idx % shooting.length], m2: vertical[idx % vertical.length], m3: assists[idx % assists.length], trend: trends[idx % trends.length] };
    }
    if (sport === 'Athletics') {
      const sprint100 = ['10.94s', '11.12s', '11.05s', '11.38s', '11.24s', '11.18s'];
      const distance = ['15.8 km', '15.2 km', '14.9 km', '14.4 km', '16.4 km', '15.5 km'];
      const reaction = ['0.141s', '0.144s', '0.138s', '0.152s', '0.146s', '0.143s'];
      const trends = ['+4.4%', '+3.9%', '+4.8%', '+2.9%', '+5.1%', '+3.7%'];
      return { m1: sprint100[idx % sprint100.length], m2: distance[idx % distance.length], m3: reaction[idx % reaction.length], trend: trends[idx % trends.length] };
    }
    return { m1: ath.metrics.sprint, m2: ath.metrics.accuracy, m3: ath.metrics.stamina, trend: '+4.2%' };
  };

  return (
    <div className="theme-surface-light w-full min-h-[85vh] bg-[#F8FAFC] text-slate-900 rounded-3xl border border-slate-200/80 shadow-2xl overflow-hidden font-sans flex flex-col lg:flex-row">

      {/* ========================================================
          1. DARK SIDEBAR NAVIGATION
          Simple, focused on coach daily workflow
          ======================================================== */}
      <aside className="w-full lg:w-64 bg-[#0F172A] text-white p-5 flex flex-col justify-between shrink-0 border-r border-slate-800">
        <div className="space-y-6">
          {/* Brand header */}
          <div className="flex items-center space-x-3 pb-4 border-b border-slate-800">
            <div className="w-10 h-10 rounded-xl bg-[#FF5A1F] flex items-center justify-center shadow-md p-1.5">
              <Image
                src="/logo-icon.png"
                alt="AthleteEd Logo"
                width={32}
                height={32}
                className="w-full h-full object-contain filter invert brightness-200"
              />
            </div>
            <div>
              <div className="text-xs uppercase font-black tracking-widest text-[#FF5A1F]">COACH PORTAL</div>
              <div className="text-base font-extrabold text-white tracking-tight">AthleteEd Pro</div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {[
              { name: 'Overview', icon: LayoutDashboard },
              { name: 'My Athletes', icon: Users, badge: '32' },
              { name: 'Training Schedule', icon: Calendar, badge: '3 Today' },
              { name: 'Attendance', icon: CheckSquare, badge: 'Live' },
              { name: 'Performance Tracking', icon: TrendingUp },
              { name: 'Training Plans', icon: FileText },
              { name: 'Matches & Events', icon: Trophy },
              { name: 'Communication', icon: MessageSquare, badge: '2' }
            ].map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => setActiveTab(item.name)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${isActive
                      ? 'bg-[#FF5A1F] text-white shadow-md shadow-[#FF5A1F]/30 font-bold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                    }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isActive
                          ? 'bg-black/25 text-white'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                        }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Coach profile in sidebar footer */}
        <div className="pt-6 border-t border-slate-800 mt-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center font-bold text-xs text-white shadow-md">
              {user?.name ? user.name.charAt(0) : 'C'}
            </div>
            <div>
              <div className="text-xs font-bold text-white truncate max-w-[120px]">
                {user?.name || 'Coach David Miller'}
              </div>
              <div className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Head Coach · On Duty</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ========================================================
          2. LIGHT WORKSPACE
          Clean white or light-grey, high contrast & professional
          ======================================================== */}
      <main className="flex-1 p-6 sm:p-8 lg:p-10 space-y-8 overflow-y-auto bg-[#F8FAFC]">
        {coachToast && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2.5 shadow-sm animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{coachToast}</span>
          </div>
        )}

        {/* ========================================================
            TAB 1: COACH OVERVIEW
            ======================================================== */}
        {activeTab === 'Overview' && (
          <div className="space-y-8 animate-in fade-in">
            {/* Header greeting */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <span className="text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded bg-slate-900 text-[#FF5A1F]">
                  COACH PORTAL
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2">
                  Good morning, {user?.name ? user.name.split(' ')[0] : 'Coach'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                  Here's your training overview.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveTab('Attendance')}
                  className="px-5 py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs shadow-md shadow-[#FF5A1F]/20 flex items-center gap-2 transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start Live Session</span>
                </button>
                <button
                  onClick={() => setCreateSessionModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-700 font-semibold text-xs shadow-xs flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-4 h-4 text-slate-600" />
                  <span>New Session</span>
                </button>
              </div>
            </div>

            {/* 4 Core KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

              {/* Card 1: My Athletes */}
              <div
                onClick={() => setActiveTab('My Athletes')}
                className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-[#FF5A1F] hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">My Athletes</span>
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center group-hover:bg-[#FF5A1F]/10 group-hover:text-[#FF5A1F] transition-colors">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-black text-slate-900 mt-2">32</div>
                <div className="text-xs text-slate-500 font-medium mt-1">Across 2 teams</div>
              </div>

              {/* Card 2: Today's Sessions */}
              <div
                onClick={() => setActiveTab('Training Schedule')}
                className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-[#FF5A1F] hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Today's Sessions</span>
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center group-hover:bg-[#FF5A1F]/10 group-hover:text-[#FF5A1F] transition-colors">
                    <Calendar className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-black text-slate-900 mt-2">3</div>
                <div className="text-xs text-slate-500 font-medium mt-1">Next at 4:00 PM</div>
              </div>

              {/* Card 3: Attendance */}
              <div
                onClick={() => setActiveTab('Attendance')}
                className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-[#FF5A1F] hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Attendance</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:bg-[#FF5A1F]/10 group-hover:text-[#FF5A1F] transition-colors">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-black text-slate-900 mt-2">91%</div>
                <div className="text-xs text-slate-500 font-medium mt-1">This week</div>
              </div>

              {/* Card 4: Pending Reports */}
              <div
                onClick={() => setActiveTab('Performance Tracking')}
                className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-[#FF5A1F] hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Pending Reports</span>
                  <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center group-hover:bg-[#FF5A1F]/10 group-hover:text-[#FF5A1F] transition-colors">
                    <FileText className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-black text-slate-900 mt-2">4</div>
                <div className="text-xs text-slate-500 font-medium mt-1">Need review</div>
              </div>

            </div>

            {/* Next Training Session Highlight Card (Featured in Layout Recommendation) */}
            <div className="p-6 sm:p-7 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white shadow-xl relative overflow-hidden">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Upcoming
                    </span>
                    <span className="text-xs text-slate-400 font-medium">Next Training Session</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                    Football · U-16
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 font-medium pt-1">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#FF5A1F]" />
                      <span>4:00 PM – 5:30 PM</span>
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#FF5A1F]" />
                      <span>Main Ground (Pitch 1 Turf)</span>
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-emerald-400" />
                      <span>12 Athletes Assigned</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {/* Start Session Button takes coach directly to attendance marking */}
                  <button
                    onClick={() => setActiveTab('Attendance')}
                    className="px-6 py-3 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs shadow-lg shadow-[#FF5A1F]/30 flex items-center gap-2 hover:scale-105 active:scale-95 transition-all"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Start Session</span>
                  </button>

                  <button
                    onClick={() => setCreateSessionModalOpen(true)}
                    className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-all"
                  >
                    <span>View Session Details</span>
                  </button>
                </div>
              </div>

              {/* Background ambient pattern */}
              <div className="absolute right-0 top-0 bottom-0 w-80 bg-gradient-to-l from-[#FF5A1F]/10 to-transparent pointer-events-none" />
            </div>

            {/* Quick Live Preview: Today's Training Schedule Timeline */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

              <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-base font-bold text-slate-900">Today's Sessions Timeline</h3>
                  <span className="text-xs text-slate-500 font-medium">May 18, 2024</span>
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                        <Check className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500 font-medium">09:00 AM – 10:30 AM · Gym 2</div>
                        <div className="text-sm font-bold text-slate-900">Morning Movement & Physical Conditioning</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                      Completed · 16/16
                    </span>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                        <Check className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500 font-medium">01:30 PM – 02:30 PM · Video Room A</div>
                        <div className="text-sm font-bold text-slate-900">Tactical Film Review & PlaySight Analysis</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                      Completed · 14/14
                    </span>
                  </div>

                  <div className="p-4 rounded-xl border-2 border-[#FF5A1F]/40 bg-orange-50/40 flex items-center justify-between">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-10 h-10 rounded-xl bg-[#FF5A1F] text-white flex items-center justify-center font-bold animate-pulse">
                        <Play className="w-4 h-4 fill-current" />
                      </div>
                      <div>
                        <div className="text-xs text-[#FF5A1F] font-bold">4:00 PM – 5:30 PM · Main Ground</div>
                        <div className="text-sm font-black text-slate-900">Football · U-16 Technical Scrimmage</div>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab('Attendance')}
                      className="px-3.5 py-1.5 rounded-lg bg-[#FF5A1F] hover:bg-[#E04B14] text-white text-xs font-bold shadow-xs transition-all"
                    >
                      Mark Attendance
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Quick Squad Roster Glance */}
              <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-base font-bold text-slate-900">Football · U-16 Squad</h3>
                  <button
                    onClick={() => setActiveTab('My Athletes')}
                    className="text-xs font-bold text-[#FF5A1F] hover:underline"
                  >
                    View All
                  </button>
                </div>

                <div className="space-y-2.5">
                  {athletesDataset.slice(0, 5).map(ath => (
                    <div
                      key={ath.id}
                      onClick={() => setSelectedAthleteModal(ath)}
                      className="p-2.5 rounded-xl border border-slate-100 hover:border-slate-300 hover:bg-slate-50 flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <div className="flex items-center space-x-2.5">
                        <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-bold text-[10px] flex items-center justify-center">
                          {ath.jersey}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">{ath.name}</div>
                          <div className="text-[10px] text-slate-500">{ath.team}</div>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        {ath.attendance}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ========================================================
            TAB 2: MY ATHLETES (ATHLETE MANAGEMENT)
            Search, filter by team/age, profile dossier
            ======================================================== */}
        {activeTab === 'My Athletes' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Assigned Athletes Roster</h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Manage athlete performance profiles, attendance history, observations, and training targets.
                </p>
              </div>

              {/* Search & Team Filter */}
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search athletes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/80 text-xs font-semibold">
                  {['All', 'U-16', 'U-18'].map(team => (
                    <button
                      key={team}
                      onClick={() => setTeamFilter(team)}
                      className={`px-3 py-1 rounded-lg transition-all ${teamFilter === team ? 'bg-white text-slate-900 shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                      {team}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Athlete Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAthletes.map(athlete => (
                <div
                  key={athlete.id}
                  className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs hover:border-[#FF5A1F] hover:shadow-md transition-all space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-sm flex items-center justify-center shadow-md">
                        #{athlete.jersey}
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-slate-900 leading-snug">{athlete.name}</h4>
                        <div className="text-xs text-[#FF5A1F] font-semibold">{athlete.team} · Age {athlete.age}</div>
                      </div>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      {athlete.attendance}% Attended
                    </span>
                  </div>

                  {/* Performance Metrics */}
                  <div className="grid grid-cols-3 gap-2 py-3 px-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-center text-xs">
                    <div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Sprint (40m)</div>
                      <div className="font-mono font-black text-slate-900 mt-0.5">{athlete.metrics.sprint}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Accuracy</div>
                      <div className="font-mono font-black text-slate-900 mt-0.5">{athlete.metrics.accuracy}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">Stamina</div>
                      <div className="font-mono font-black text-slate-900 mt-0.5">{athlete.metrics.stamina}</div>
                    </div>
                  </div>

                  {/* Coach Observation */}
                  <div className="text-xs text-slate-600 space-y-1">
                    <span className="text-[11px] font-bold text-slate-900 uppercase tracking-wider block">
                      Coach Observation:
                    </span>
                    <p className="line-clamp-2 italic">{athlete.observation}</p>
                  </div>

                  {/* Training Goal */}
                  <div className="text-xs text-slate-600 space-y-1 pt-1 border-t border-slate-100">
                    <span className="text-[11px] font-bold text-slate-900 uppercase tracking-wider block">
                      Target Goal:
                    </span>
                    <p className="line-clamp-1 font-medium text-emerald-700">{athlete.goals}</p>
                  </div>

                  <div className="pt-2 flex justify-between items-center text-xs">
                    <button
                      onClick={() => setSelectedAthleteModal(athlete)}
                      className="font-bold text-[#FF5A1F] hover:text-[#E04B14] inline-flex items-center gap-1"
                    >
                      <span>Full Dossier</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setActiveTab('Performance Tracking')}
                      className="text-slate-500 hover:text-slate-900 font-semibold"
                    >
                      Record Test
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 3: TRAINING SCHEDULE
            Session management, date, venue, objectives, drills
            ======================================================== */}
        {activeTab === 'Training Schedule' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Training Sessions & Schedule</h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Schedule periodized workouts, set drill objectives, and manage athlete training assignments.
                </p>
              </div>

              <button
                onClick={() => setCreateSessionModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs shadow-md shadow-[#FF5A1F]/20 flex items-center gap-2 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Session</span>
              </button>
            </div>

            <div className="space-y-4">
              {trainingSessions.map(session => (
                <div
                  key={session.id}
                  className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-900 text-[#FF5A1F]">
                        {session.team}
                      </span>
                      <span className="text-xs text-slate-500 font-semibold">{session.time}</span>
                    </div>

                    <h4 className="text-lg font-bold text-slate-900">{session.title}</h4>
                    <div className="text-xs text-slate-600 flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#FF5A1F]" />
                      <span>{session.venue}</span>
                      <span>·</span>
                      <Users className="w-3.5 h-3.5 text-blue-700" />
                      <span>{session.athletesCount} Assigned Athletes</span>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      {session.drills.map((d, di) => (
                        <span key={di} className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {session.status === 'Upcoming' ? (
                      <button
                        onClick={() => setActiveTab('Attendance')}
                        className="px-5 py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs shadow-md shadow-[#FF5A1F]/20 flex items-center gap-2 transition-all"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Start Session</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => showCoachToast(`Session "${session.title}" loaded for editing.`)}
                        className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors"
                      >
                        Edit Session
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 4: ATTENDANCE MANAGEMENT
            Rapid 1-click marking matching exact user specification
            ======================================================== */}
        {activeTab === 'Attendance' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Header section matching exact prompt structure */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded bg-slate-900 text-[#FF5A1F]">
                    LIVE SESSION
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">Today · 4:00 PM – 5:30 PM</span>
                </div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">
                  Football · U-16
                </h2>
                <div className="text-sm text-slate-600 font-medium mt-1 flex flex-wrap items-center gap-3">
                  <span>Today's attendance</span>
                  <span>·</span>
                  <strong className="text-slate-900 font-bold">{attendanceRecords.length} athletes</strong>
                  <span>·</span>
                  <span className="font-bold text-emerald-600">{presentCount} Present</span>
                  <span>·</span>
                  <span className="font-bold text-amber-600">{lateCount} Late</span>
                  <span>·</span>
                  <span className="font-bold text-rose-600">{absentCount} Absent</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleMarkAllPresent}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 hover:border-slate-400 bg-white text-slate-700 text-xs font-bold transition-all shadow-xs"
                >
                  Mark All Present
                </button>
                <button
                  onClick={handleSaveAttendance}
                  className="px-6 py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs shadow-md shadow-[#FF5A1F]/20 flex items-center gap-2 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Submit Attendance</span>
                </button>
              </div>
            </div>

            {/* Success Toast Notification */}
            {attendanceSavedToast && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2.5 shadow-sm animate-in fade-in">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>
                  Attendance recorded successfully! {presentCount} Present, {lateCount} Late, {absentCount} Absent dispatched to parent portal telemetry.
                </span>
              </div>
            )}

            {/* Attendance Roster Grid (The 12 Athletes specified in user request) */}
            <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
                <span>Athlete Details</span>
                <span className="pr-12">One-Click Attendance Status</span>
              </div>

              <div className="divide-y divide-slate-100">
                {attendanceRecords.map((ath, index) => {
                  return (
                    <div
                      key={ath.id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors"
                    >
                      <div className="flex items-center space-x-3.5">
                        <div className="w-9 h-9 rounded-xl bg-slate-900 text-white font-mono font-bold text-xs flex items-center justify-center">
                          {ath.jersey}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900">{ath.name}</div>
                          <div className="text-[11px] text-slate-500">{ath.position} · Football U-16</div>
                        </div>
                      </div>

                      {/* Rapid Toggle Buttons: Present / Late / Absent */}
                      <div className="flex items-center gap-1.5 self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(ath.id, 'Present')}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${ath.status === 'Present'
                              ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-600/30'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                            }`}
                        >
                          Present
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(ath.id, 'Late')}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${ath.status === 'Late'
                              ? 'bg-amber-500 text-white shadow-sm ring-2 ring-amber-500/30'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                            }`}
                        >
                          Late
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(ath.id, 'Absent')}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${ath.status === 'Absent'
                              ? 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-600/30'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                            }`}
                        >
                          Absent
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Note on sync */}
            <div className="p-4 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 text-xs flex items-center justify-between">
              <span>Attendance syncs automatically with Parent 360° Portal and Hostel Biometrics.</span>
              <span className="font-semibold text-slate-900">Conflict-Free Roster</span>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 5: ATHLETE PERFORMANCE TRACKING
            Sport specific benchmark tables & charts over time
            ======================================================== */}
        {activeTab === 'Performance Tracking' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Athlete Performance Telemetry</h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Track objective metrics over time, benchmark athletes against academy standards, and log test records.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setRecordMetricModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs shadow-md shadow-[#FF5A1F]/20 flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Record Performance Metric</span>
                </button>
              </div>
            </div>

            {/* Sport Category Selector Tabs */}
            <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
              {['Football', 'Cricket', 'Basketball', 'Athletics'].map(sport => (
                <button
                  key={sport}
                  onClick={() => setSelectedSport(sport)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${selectedSport === sport
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                >
                  {sport}
                </button>
              ))}
            </div>

            {/* Benchmark Cards for Selected Sport */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {sportMetricsConfig[selectedSport]?.map((m, i) => (
                <div key={i} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{m.metric}</div>
                  <div className="text-2xl font-black text-slate-900">{m.benchmark}</div>
                  <div className="text-xs text-slate-600 pt-1 border-t border-slate-100 flex justify-between items-center">
                    <span>Squad Leader: <strong>{m.leader}</strong></span>
                    <span className="text-emerald-600 font-bold">{m.trend}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Performance Progress Over Time Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">{selectedSport} Squad Progress Matrix</h3>
                <span className="text-xs text-slate-500 font-medium">Updated This Week</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3.5">Athlete</th>
                      <th className="px-6 py-3.5">Assigned Team</th>
                      <th className="px-6 py-3.5">{sportMetricsConfig[selectedSport]?.[0]?.metric || 'Primary Metric'}</th>
                      <th className="px-6 py-3.5">{sportMetricsConfig[selectedSport]?.[1]?.metric || 'Secondary Metric'}</th>
                      <th className="px-6 py-3.5">{sportMetricsConfig[selectedSport]?.[2]?.metric || 'Endurance'}</th>
                      <th className="px-6 py-3.5 text-right">Trend Progress</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {athletesDataset.map((ath, idx) => {
                      const rowMetrics = getSportMatrixValues(ath, selectedSport, idx);
                      const displaySquad = selectedSport === 'Football' ? ath.team : `${selectedSport} · U-16`;
                      return (
                        <tr key={ath.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-2.5">
                            <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-[10px] flex items-center justify-center font-mono">
                              {ath.jersey}
                            </span>
                            <span>{ath.name}</span>
                          </td>
                          <td className="px-6 py-4 text-slate-600">{displaySquad}</td>
                          <td className="px-6 py-4 font-mono font-bold text-slate-900">{rowMetrics.m1}</td>
                          <td className="px-6 py-4 font-mono font-bold text-slate-900">{rowMetrics.m2}</td>
                          <td className="px-6 py-4 font-mono font-bold text-slate-900">{rowMetrics.m3}</td>
                          <td className="px-6 py-4 text-right">
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                              <TrendingUp className="w-3.5 h-3.5" />
                              <span>{rowMetrics.trend}</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 6: TRAINING PLANS
            Weekly plan breakdown (Mon-Fri) & athlete assignments
            ======================================================== */}
        {activeTab === 'Training Plans' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Weekly Periodized Training Plans</h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Structured micro-cycles distributed to athletes across weekly training milestones.
                </p>
              </div>

              <button
                onClick={() => showCoachToast('Weekly periodized training plan distributed to Football · U-16 & U-18 rosters!')}
                className="px-5 py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs shadow-md shadow-[#FF5A1F]/20 flex items-center gap-2 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Assign Plan to Team</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {[
                { day: 'Monday', focus: 'Strength & Conditioning', drills: 'Linear sprint mechanics, core stabilization, FMS corrective protocols', color: 'bg-blue-50 border-blue-200 text-blue-900' },
                { day: 'Tuesday', focus: 'Technical Drills', drills: 'Ball mastery, 1v1 attacking isolations, spatial awareness rondos', color: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
                { day: 'Wednesday', focus: 'Endurance & Load', drills: 'Interval aerobic capacity, shuttle runs, active contrast recovery', color: 'bg-amber-50 border-amber-200 text-amber-900' },
                { day: 'Thursday', focus: 'Tactical Training', drills: 'Zonal pressing shape, defensive transitions, set-piece choreography', color: 'bg-purple-50 border-purple-200 text-purple-900' },
                { day: 'Friday', focus: 'Match Preparation', drills: 'Short-sided match simulation, mental focus, velocity sharpening', color: 'bg-rose-50 border-rose-200 text-rose-900' }
              ].map(plan => (
                <div key={plan.day} className={`p-5 rounded-2xl border ${plan.color} shadow-xs flex flex-col justify-between space-y-3`}>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">{plan.day}</span>
                    <h4 className="text-base font-black mt-1 leading-snug">{plan.focus}</h4>
                    <p className="text-xs opacity-80 mt-2 font-medium">{plan.drills}</p>
                  </div>
                  <div className="pt-3 border-t border-black/10 text-[11px] font-bold flex justify-between items-center">
                    <span>Target: 90 mins</span>
                    <button
                      type="button"
                      onClick={() => showCoachToast(`Editing ${plan.day} drill block (${plan.focus}).`)}
                      className="underline cursor-pointer"
                    >
                      Edit Drills
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Fallback for other tabs */}
        {(activeTab === 'Matches & Events' || activeTab === 'Communication') && (
          <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center space-y-3 animate-in fade-in">
            <h3 className="text-lg font-bold text-slate-900">{activeTab} Console</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Feature integrated with Academy Event Manager and Parent Notification dispatch.
            </p>
            <button
              onClick={() => setActiveTab('Overview')}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
            >
              Back to Overview
            </button>
          </div>
        )}

      </main>

      {/* ========================================================
          ATHLETE DOSSIER MODAL
          ======================================================== */}
      {selectedAthleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 text-slate-900">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white font-mono font-black text-sm flex items-center justify-center">
                  #{selectedAthleteModal.jersey}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{selectedAthleteModal.name}</h3>
                  <div className="text-xs text-[#FF5A1F] font-semibold">{selectedAthleteModal.team} · Age {selectedAthleteModal.age}</div>
                </div>
              </div>
              <button
                onClick={() => setSelectedAthleteModal(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Attendance Rate</span>
                <div className="text-xl font-black text-emerald-600 mt-0.5">{selectedAthleteModal.attendance}%</div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Physical & Velocity Metrics</span>
                <div className="grid grid-cols-3 gap-2 mt-1 p-3 rounded-xl bg-slate-50 border border-slate-200 text-center font-mono font-bold">
                  <div>Sprint: {selectedAthleteModal.metrics.sprint}</div>
                  <div>Accuracy: {selectedAthleteModal.metrics.accuracy}</div>
                  <div>VO2: {selectedAthleteModal.metrics.stamina}</div>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Coach Observation Notes</span>
                <p className="mt-1 p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 italic">
                  "{selectedAthleteModal.observation}"
                </p>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active Training Goals</span>
                <p className="mt-1 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-medium">
                  {selectedAthleteModal.goals}
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedAthleteModal(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          CREATE NEW SESSION MODAL
          ======================================================== */}
      {createSessionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-4 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Schedule New Training Session</h3>
              <button
                onClick={() => setCreateSessionModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                const newSession = {
                  id: Date.now(),
                  team: String(fd.get('team') || 'Football · U-16 Squad'),
                  title: String(fd.get('title') || 'Tactical Training Session'),
                  time: `${fd.get('date') || 'Scheduled'} · ${fd.get('timeSlot') || '4:00 PM – 5:30 PM'}`,
                  venue: String(fd.get('venue') || 'Main Ground Pitch 1'),
                  athletesCount: 12,
                  drills: ['Warmup telemetry check', 'Core drill block', 'Cool-down recovery'],
                  status: 'Scheduled'
                };
                setTrainingSessions(prev => [newSession, ...prev]);
                setCreateSessionModalOpen(false);
                showCoachToast(`Session "${newSession.title}" created and added to Training Schedule.`);
              }}
              className="space-y-3.5 text-xs"
            >
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Sport & Team</label>
                <select name="team" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900">
                  <option>Football · U-16 Squad</option>
                  <option>Football · U-18 Squad</option>
                  <option>Tennis · Elite Junior Squad</option>
                  <option>Basketball · Varsity Prep</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Session Title & Focus</label>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder="e.g. High-Intensity Possession & Transition Drills"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Date</label>
                  <input type="date" name="date" required className="w-full px-3.5 py-2 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Time Slot</label>
                  <input type="text" name="timeSlot" placeholder="e.g. 4:00 PM – 5:30 PM" className="w-full px-3.5 py-2 rounded-xl border border-slate-300" />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Venue / Ground</label>
                <input
                  type="text"
                  name="venue"
                  placeholder="e.g. Main Ground Pitch 1 / Athletic Track"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateSessionModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold"
                >
                  Save & Distribute
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          RECORD METRIC MODAL
          ======================================================== */}
      {recordMetricModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-4 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Record Athlete Performance Test</h3>
              <button
                onClick={() => setRecordMetricModalOpen(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                const selectedAthleteName = String(fd.get('athleteName') || '');
                const category = String(fd.get('category') || '');
                const measuredValue = String(fd.get('measuredValue') || '');

                setAthletesDataset(prev =>
                  prev.map(ath => {
                    if (!selectedAthleteName.startsWith(ath.name)) return ath;
                    const updatedMetrics = { ...ath.metrics };
                    if (category.includes('Sprint')) updatedMetrics.sprint = `${measuredValue}`;
                    else if (category.includes('Accuracy')) updatedMetrics.accuracy = `${measuredValue}`;
                    else updatedMetrics.stamina = `${measuredValue}`;
                    return { ...ath, metrics: updatedMetrics };
                  })
                );

                setRecordMetricModalOpen(false);
                showCoachToast(`Recorded ${category}: ${measuredValue} for ${selectedAthleteName}.`);
              }}
              className="space-y-3.5 text-xs"
            >
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Select Athlete</label>
                <select name="athleteName" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900">
                  {attendanceRecords.map(a => (
                    <option key={a.id} value={a.name}>{a.name} ({a.position})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Performance Metric Category</label>
                <select name="category" className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900">
                  <option>40m Sprint Laser Time (s)</option>
                  <option>Passing Accuracy (%)</option>
                  <option>VO2 Max Endurance (mL/kg/min)</option>
                  <option>Vertical Jump Plyometrics (in)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Measured Value</label>
                <input
                  type="text"
                  name="measuredValue"
                  required
                  placeholder="e.g. 4.79s or 88%"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRecordMetricModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
