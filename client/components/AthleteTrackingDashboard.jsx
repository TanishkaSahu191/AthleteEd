'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { getAcademyTelemetry, logTelemetrySessionApi } from '../lib/api';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  TrendingUp,
  Activity,
  CalendarDays,
  BarChart2,
  AlertTriangle,
  Settings,
  ChevronDown,
  Download,
  Bell,
  Calendar,
  CheckCircle,
  Clock,
  Dumbbell,
  Zap,
  Bike,
  Plus,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Flame,
  Heart,
  LineChart,
  ShieldCheck,
  Award,
  X,
  FileCheck
} from 'lucide-react';

export default function AthleteTrackingDashboard({ currentUser }) {
  const [activeNav, setActiveNav] = useState('Athletes');
  const [selectedTimeframe, setSelectedTimeframe] = useState('This Week');
  const [timeframeDropdownOpen, setTimeframeDropdownOpen] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [hoveredBar, setHoveredBar] = useState(null);
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [exportToast, setExportToast] = useState(null);

  const timeframeMeta = {
    'This Week': { label: 'May 12 – May 18, 2024', factor: 1.0 },
    'Last Week': { label: 'May 05 – May 11, 2024', factor: 0.94 },
    'May 2024': { label: 'May 01 – May 31, 2024', factor: 1.05 },
    'Year to Date': { label: 'Jan 01 – May 18, 2024', factor: 1.08 }
  };

  // Storage key for user persistence
  const storageKey = `athleteed_tracking_${currentUser?.uid || currentUser?.email || 'default'}`;

  // Athlete selector (hydrated from MongoDB telemetry when available)
  const [athleteList, setAthleteList] = useState([
    { id: '1', name: currentUser?.name || 'John Smith', sport: currentUser?.sport || 'Elite Football', avatar: '/logo-icon.png' },
    { id: '2', name: 'Leo Jenkins', sport: 'Tennis Academy', avatar: '/logo-icon.png' },
    { id: '3', name: 'Maya Lin', sport: 'Olympic Swimming', avatar: '/logo-icon.png' },
    { id: '4', name: 'Marcus Vance', sport: 'Basketball Prep', avatar: '/logo-icon.png' }
  ]);
  const [telemetryProfiles, setTelemetryProfiles] = useState([]);
  const [currentAthlete, setCurrentAthlete] = useState(athleteList[0]);
  const [athleteDropdownOpen, setAthleteDropdownOpen] = useState(false);

  // Main Dashboard Metrics State
  const [kpis, setKpis] = useState({
    attendanceRate: 92,
    attendedSessions: 22,
    totalSessions: 24,
    performanceScore: 85,
    performanceChange: 8,
    trainingLoad: 620,
    loadChange: 12,
    wellnessScore: 7.8,
    wellnessStatus: 'Good'
  });

  // Performance Multi-line Data (Speed, Power, Agility across 7 days)
  const lineChartDays = ['May 12', 'May 13', 'May 14', 'May 15', 'May 16', 'May 17', 'May 18'];
  const [metricsData, setMetricsData] = useState({
    speed: [78, 83, 80, 82, 85, 77, 86],
    power: [46, 60, 62, 59, 68, 56, 64],
    agility: [23, 25, 27, 24, 28, 25, 27]
  });

  // Training Load Bar Chart Data (Daily Load in AU)
  const [trainingLoadData, setTrainingLoadData] = useState([
    { day: 'May 12', load: 450 },
    { day: 'May 13', load: 620 },
    { day: 'May 14', load: 510 },
    { day: 'May 15', load: 700 },
    { day: 'May 16', load: 880 },
    { day: 'May 17', load: 650 },
    { day: 'May 18', load: 620 }
  ]);
  const optimalRange = 700;

  // Attendance Heatmap matrix (5 weeks x 7 days)
  // 1 = attended (green), 2 = missed (red), 0 = not scheduled (dark)
  const attendanceMonths = [
    {
      label: 'March 2024',
      matrix: [
        [1, 1, 1, 0, 1, 0, 0],
        [1, 2, 1, 1, 1, 0, 0],
        [1, 1, 1, 1, 1, 1, 0],
        [1, 1, 2, 1, 1, 0, 0],
        [1, 1, 1, 0, 0, 0, 0]
      ]
    },
    {
      label: 'April 2024',
      matrix: [
        [1, 1, 1, 1, 1, 0, 0],
        [1, 1, 1, 2, 1, 0, 0],
        [1, 1, 1, 1, 1, 1, 0],
        [1, 1, 1, 1, 1, 0, 0],
        [1, 1, 1, 0, 0, 0, 0]
      ]
    },
    {
      label: 'May 2024',
      matrix: [
        [1, 1, 1, 1, 1, 0, 0],
        [1, 1, 2, 1, 1, 2, 0],
        [1, 1, 1, 1, 1, 1, 0],
        [1, 1, 1, 1, 1, 0, 0],
        [1, 1, 0, 0, 0, 0, 0]
      ]
    }
  ];
  const [selectedMonthIdx, setSelectedMonthIdx] = useState(2);
  const [attendanceMatrix, setAttendanceMatrix] = useState(attendanceMonths[2].matrix);

  const activeMatrix = selectedMonthIdx === 2 ? attendanceMatrix : attendanceMonths[selectedMonthIdx].matrix;
  const attendedCount = activeMatrix.flat().filter(c => c === 1).length;
  const missedCount = activeMatrix.flat().filter(c => c === 2).length;
  const notScheduledCount = activeMatrix.flat().slice(0, 28).filter(c => c === 0).length;

  // Recent Sessions list
  const [recentSessions, setRecentSessions] = useState([
    {
      id: 1,
      type: 'Strength Training',
      dateTime: 'May 18, 2024 • 09:00 AM',
      status: 'Attended',
      icon: 'dumbbell'
    },
    {
      id: 2,
      type: 'Speed & Agility',
      dateTime: 'May 16, 2024 • 04:00 PM',
      status: 'Attended',
      icon: 'activity'
    },
    {
      id: 3,
      type: 'Endurance Training',
      dateTime: 'May 15, 2024 • 09:00 AM',
      status: 'Attended',
      icon: 'bike'
    },
    {
      id: 4,
      type: 'Power Training',
      dateTime: 'May 13, 2024 • 04:00 PM',
      status: 'Missed',
      icon: 'zap'
    }
  ]);

  // Metric Breakdown
  const [metricBreakdown, setMetricBreakdown] = useState([
    { label: 'Top Speed', value: '31.4 km/h', change: '+5%', isPositive: true, icon: TrendingUp },
    { label: 'Average Power', value: '618 W', change: '+7%', isPositive: true, icon: Zap },
    { label: 'Agility (5-10-5)', value: '4.32 s', change: '-3%', isPositive: true, icon: Activity },
    { label: 'Total Distance', value: '28.6 km', change: '+10%', isPositive: true, icon: Bike },
    { label: 'Jump Height', value: '54.2 cm', change: '+6%', isPositive: true, icon: Dumbbell }
  ]);

  // Modal Form State
  const [newSessionType, setNewSessionType] = useState('Speed & Agility');
  const [newSessionStatus, setNewSessionStatus] = useState('Attended');
  const [newSpeed, setNewSpeed] = useState('');
  const [newPower, setNewPower] = useState('');
  const [newAgility, setNewAgility] = useState('');
  const [newLoad, setNewLoad] = useState('');

  const breakdownIconFor = (label = '') => {
    if (label.includes('Speed')) return TrendingUp;
    if (label.includes('Power')) return Zap;
    if (label.includes('Agility')) return Activity;
    if (label.includes('Distance') || label.includes('Endurance')) return Bike;
    return Dumbbell;
  };

  const applyTelemetryProfile = (profile) => {
    if (!profile) return;
    if (profile.kpis) setKpis(prev => ({ ...prev, ...profile.kpis }));
    if (Array.isArray(profile.speedSeries) && profile.speedSeries.length > 0) {
      setMetricsData({
        speed: profile.speedSeries,
        power: profile.powerSeries || metricsData.power,
        agility: profile.agilitySeries || metricsData.agility
      });
    }
    if (Array.isArray(profile.trainingLoad) && profile.trainingLoad.length > 0) {
      setTrainingLoadData(profile.trainingLoad);
    }
    if (Array.isArray(profile.recentSessions) && profile.recentSessions.length > 0) {
      setRecentSessions(profile.recentSessions);
    }
    if (Array.isArray(profile.metricBreakdown) && profile.metricBreakdown.length > 0) {
      setMetricBreakdown(
        profile.metricBreakdown.map(item => ({
          ...item,
          icon: item.icon || breakdownIconFor(item.label)
        }))
      );
    }
  };

  // Load live telemetry from MongoDB API (fallback to localStorage cache)
  useEffect(() => {
    let mounted = true;
    async function loadTelemetry() {
      try {
        const profiles = await getAcademyTelemetry();
        if (mounted && Array.isArray(profiles) && profiles.length > 0) {
          setTelemetryProfiles(profiles);
          const mappedAthletes = profiles.map(p => ({
            id: p.id,
            athleteId: p.athleteId,
            name: p.athleteName,
            sport: p.team || p.sport,
            avatar: '/logo-icon.png'
          }));
          setAthleteList(mappedAthletes);
          const preferred = profiles.find(p => p.athleteId === currentUser?.studentId) || profiles[0];
          setCurrentAthlete({
            id: preferred.id,
            athleteId: preferred.athleteId,
            name: preferred.athleteName,
            sport: preferred.team || preferred.sport,
            avatar: '/logo-icon.png'
          });
          applyTelemetryProfile(preferred);
          return;
        }
      } catch (err) {
        console.warn('Live telemetry unavailable, loading local cache');
      }

      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (parsed.kpis) setKpis(parsed.kpis);
            if (parsed.metricsData) setMetricsData(parsed.metricsData);
            if (parsed.trainingLoadData) setTrainingLoadData(parsed.trainingLoadData);
            if (parsed.recentSessions) setRecentSessions(parsed.recentSessions);
            if (parsed.metricBreakdown) setMetricBreakdown(parsed.metricBreakdown);
          } catch (e) {
            // ignore corrupted JSON
          }
        }
      }
    }
    loadTelemetry();
    return () => { mounted = false; };
  }, [storageKey, currentUser?.studentId]);

  const saveToStorage = (newKpis, newMetrics, newLoad, newSessions, newBreakdown) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(storageKey, JSON.stringify({
        kpis: newKpis,
        metricsData: newMetrics,
        trainingLoadData: newLoad,
        recentSessions: newSessions,
        metricBreakdown: newBreakdown
      }));
    }
  };

  const handleLogSubmit = async (e) => {
    e.preventDefault();

    const speedVal = parseFloat(newSpeed) || 86;
    const powerVal = parseFloat(newPower) || 64;
    const agilityVal = parseFloat(newAgility) || 27;
    const loadVal = parseInt(newLoad, 10) || 650;

    try {
      const apiRes = await logTelemetrySessionApi({
        profileId: currentAthlete.id,
        sessionType: newSessionType,
        status: newSessionStatus,
        speed: speedVal,
        power: powerVal,
        agility: agilityVal,
        load: loadVal
      });
      if (apiRes?.data) {
        applyTelemetryProfile(apiRes.data);
        setTelemetryProfiles(prev => prev.map(p => (p.id === apiRes.data.id ? apiRes.data : p)));
      }
    } catch (err) {
      console.warn('Telemetry API fallback:', err);
    }

    // Update metrics series
    const updatedMetrics = {
      speed: [...metricsData.speed.slice(1), speedVal],
      power: [...metricsData.power.slice(1), powerVal],
      agility: [...metricsData.agility.slice(1), agilityVal]
    };

    // Update load bar
    const updatedLoad = [
      ...trainingLoadData.slice(1),
      { day: 'Today', load: loadVal }
    ];

    // Add session
    const iconType = newSessionType.toLowerCase().includes('strength') ? 'dumbbell'
      : newSessionType.toLowerCase().includes('endurance') ? 'bike'
        : newSessionType.toLowerCase().includes('power') ? 'zap' : 'activity';

    const newSessionObj = {
      id: Date.now(),
      type: newSessionType,
      dateTime: 'Just Now',
      status: newSessionStatus,
      icon: iconType
    };
    const updatedSessions = [newSessionObj, ...recentSessions.slice(0, 3)];

    // Update KPIs
    const updatedKpis = {
      ...kpis,
      trainingLoad: loadVal,
      attendedSessions: newSessionStatus === 'Attended' ? kpis.attendedSessions + 1 : kpis.attendedSessions,
      totalSessions: kpis.totalSessions + 1
    };

    // Update Breakdown
    const updatedBreakdown = metricBreakdown.map(item => {
      if (item.label.includes('Speed') && newSpeed) return { ...item, value: `${newSpeed} km/h` };
      if (item.label.includes('Power') && newPower) return { ...item, value: `${newPower} W` };
      if (item.label.includes('Agility') && newAgility) return { ...item, value: `${newAgility} s` };
      return item;
    });

    setKpis(updatedKpis);
    setMetricsData(updatedMetrics);
    setTrainingLoadData(updatedLoad);
    setRecentSessions(updatedSessions);
    setMetricBreakdown(updatedBreakdown);

    saveToStorage(updatedKpis, updatedMetrics, updatedLoad, updatedSessions, updatedBreakdown);
    setLogModalOpen(false);
    setNewSpeed('');
    setNewPower('');
    setNewAgility('');
    setNewLoad('');
  };

  // Helper to generate SVG polyline points for 0-100 values
  const getPolylinePoints = (values, width = 460, height = 180, padX = 20, padY = 20) => {
    const usableW = width - padX * 2;
    const usableH = height - padY * 2;
    return values.map((val, idx) => {
      const x = padX + (idx / (values.length - 1)) * usableW;
      const y = height - padY - (val / 100) * usableH;
      return `${x},${y}`;
    }).join(' ');
  };

  const getCoordinates = (values, width = 460, height = 180, padX = 20, padY = 20) => {
    const usableW = width - padX * 2;
    const usableH = height - padY * 2;
    return values.map((val, idx) => ({
      x: padX + (idx / (values.length - 1)) * usableW,
      y: height - padY - (val / 100) * usableH,
      value: val,
      day: lineChartDays[idx]
    }));
  };

  const speedCoords = getCoordinates(metricsData.speed);
  const powerCoords = getCoordinates(metricsData.power);
  const agilityCoords = getCoordinates(metricsData.agility);

  return (
    <div className="theme-surface-dark w-full bg-[#0B0F17] text-white rounded-3xl border border-[#1E2638] shadow-2xl overflow-hidden font-sans">

      {/* ========================================================
          1. HEADER / TOP BAR
          Logo + Title + Athlete Picker + Date Filter + User Pill
          ======================================================== */}
      <header className="px-6 py-4 border-b border-[#1A2234] flex flex-wrap items-center justify-between gap-4 bg-[#0E1420]/80 backdrop-blur-md">
        <div className="flex items-center space-x-6">
          {/* Brand Logo in orange badge matching reference screenshot */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-[#FF5A1F] flex items-center justify-center shadow-lg shadow-[#FF5A1F]/30 p-1.5">
              <Image
                src="/logo-icon.png"
                alt="AthleteEd Logo"
                width={28}
                height={28}
                className="w-full h-full object-contain filter invert brightness-200"
              />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">Athlete Tracking</h1>
          </div>

          {/* Athlete Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setAthleteDropdownOpen(!athleteDropdownOpen)}
              className="flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full bg-[#161D2B] border border-[#252F45] text-xs font-semibold text-white hover:bg-[#1C2537] transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-[#2A364F] flex items-center justify-center text-[10px] font-bold text-[#FF5A1F]">
                {currentAthlete.name.charAt(0)}
              </div>
              <span>{currentAthlete.name}</span>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
            </button>

            {athleteDropdownOpen && (
              <div className="absolute top-full left-0 mt-1.5 w-52 rounded-2xl bg-[#141B29] border border-[#263148] shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                  Select Student-Athlete
                </div>
                {athleteList.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => {
                      setCurrentAthlete(a);
                      setAthleteDropdownOpen(false);
                      const matchedProfile = telemetryProfiles.find(p => p.id === a.id);
                      if (matchedProfile) {
                        applyTelemetryProfile(matchedProfile);
                      } else {
                        const offsets = { '1': 0, '2': 3, '3': -2, '4': 2 };
                        const delta = offsets[a.id] ?? 0;
                        setKpis(prev => ({
                          ...prev,
                          attendanceRate: Math.min(100, 92 + delta),
                          performanceScore: Math.min(100, 85 + delta),
                          trainingLoad: 620 + delta * 25
                        }));
                      }
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center space-x-2.5 hover:bg-[#1F293D] transition-colors ${currentAthlete.id === a.id ? 'bg-[#1F293D] text-[#FF5A1F] font-bold' : 'text-zinc-300'
                      }`}
                  >
                    <div className="w-5 h-5 rounded-full bg-[#28354E] flex items-center justify-center text-[9px] font-bold">
                      {a.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold">{a.name}</div>
                      <div className="text-[10px] text-zinc-500">{a.sport}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center space-x-3">
          {/* Date Range Picker */}
          <div className="relative">
            <button
              onClick={() => setTimeframeDropdownOpen(!timeframeDropdownOpen)}
              className="flex items-center space-x-2 px-3.5 py-2 rounded-full bg-[#161D2B] border border-[#252F45] text-xs font-medium text-zinc-300 hover:text-white hover:bg-[#1C2537] transition-colors"
            >
              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
              <span>{timeframeMeta[selectedTimeframe]?.label || 'May 12 – May 18, 2024'}</span>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
            </button>

            {timeframeDropdownOpen && (
              <div className="absolute top-full right-0 mt-1.5 w-44 rounded-2xl bg-[#141B29] border border-[#263148] shadow-2xl py-2 z-50">
                {['This Week', 'Last Week', 'May 2024', 'Year to Date'].map((tf) => (
                  <button
                    key={tf}
                    onClick={() => {
                      setSelectedTimeframe(tf);
                      setTimeframeDropdownOpen(false);
                      const f = timeframeMeta[tf]?.factor || 1;
                      setTrainingLoadData([
                        { day: 'May 12', load: Math.round(450 * f) },
                        { day: 'May 13', load: Math.round(620 * f) },
                        { day: 'May 14', load: Math.round(510 * f) },
                        { day: 'May 15', load: Math.round(700 * f) },
                        { day: 'May 16', load: Math.round(880 * f) },
                        { day: 'May 17', load: Math.round(650 * f) },
                        { day: 'May 18', load: Math.round(620 * f) }
                      ]);
                    }}
                    className={`w-full text-left px-3.5 py-1.5 text-xs hover:bg-[#1F293D] hover:text-white ${selectedTimeframe === tf ? 'text-[#FF5A1F] font-bold' : 'text-zinc-300'
                      }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Export / Download */}
          <button
            title="Export Performance CSV"
            onClick={() => {
              const rows = [
                ['Athlete', 'Timeframe', 'Attendance %', 'Performance Score', 'Training Load (AU)', 'Wellness'],
                [currentAthlete.name, selectedTimeframe, kpis.attendanceRate, kpis.performanceScore, kpis.trainingLoad, kpis.wellnessScore]
              ];
              const csv = rows.map(r => r.join(',')).join('\n');
              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `athleteed-telemetry-${currentAthlete.name.toLowerCase().replace(/\s+/g, '-')}.csv`;
              link.click();
              URL.revokeObjectURL(url);
              setExportToast(`Exported telemetry CSV for ${currentAthlete.name} (${selectedTimeframe})`);
              setTimeout(() => setExportToast(null), 3500);
            }}
            className="p-2 rounded-xl bg-[#161D2B] border border-[#252F45] text-zinc-400 hover:text-white hover:bg-[#1C2537] transition-colors"
          >
            <Download className="w-4 h-4" />
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              title="Alerts & Notifications"
              onClick={() => setNotificationOpen(!notificationOpen)}
              className="p-2 rounded-xl bg-[#161D2B] border border-[#252F45] text-zinc-400 hover:text-white hover:bg-[#1C2537] transition-colors relative"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF5A1F]" />
            </button>

            {notificationOpen && (
              <div className="absolute top-full right-0 mt-1.5 w-72 rounded-2xl bg-[#141B29] border border-[#263148] shadow-2xl p-3 z-50 text-xs">
                <div className="font-bold text-white mb-2 pb-1 border-b border-[#202A3E]">Telemetry Alerts</div>
                <div className="space-y-2 text-zinc-300">
                  <div className="p-2 rounded-lg bg-[#1B2335]">
                    <div className="text-[#FF5A1F] font-bold text-[11px]">Training Load Alert</div>
                    <div>Daily load reached 880 AU on May 16. Hydration protocol active.</div>
                  </div>
                  <div className="p-2 rounded-lg bg-[#1B2335]">
                    <div className="text-emerald-400 font-bold text-[11px]">Milestone Achieved</div>
                    <div>Top speed hit 31.4 km/h (+5% vs baseline).</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Coach / Admin / Profile Badge */}
          <div className="flex items-center space-x-2.5 pl-2 border-l border-[#20293D]">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-rose-500 p-0.5">
              <div className="w-full h-full rounded-full bg-[#121722] flex items-center justify-center font-bold text-xs text-amber-300">
                {currentUser?.name ? currentUser.name.charAt(0) : 'T'}
              </div>
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold text-white leading-tight">
                {currentUser?.name || 'Tasia Mavroue'}
              </div>
              <div className="text-[10px] text-amber-400 font-semibold uppercase tracking-wider">
                {currentUser?.role ? `${currentUser.role} Portal` : 'Coach'}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ========================================================
          2. BODY: LEFT SIDEBAR + MAIN CONTENT GRID
          ======================================================== */}
      <div className="flex flex-col lg:flex-row">

        {/* Left Sidebar Navigation */}
        <aside className="w-full lg:w-56 p-4 border-b lg:border-b-0 lg:border-r border-[#1A2234] bg-[#0E131E]/60 flex lg:flex-col justify-between overflow-x-auto lg:overflow-x-visible">
          <nav className="flex lg:flex-col gap-1.5 w-full">
            {[
              { name: 'Overview', icon: LayoutDashboard },
              { name: 'Athletes', icon: Users },
              { name: 'Attendance', icon: CalendarCheck },
              { name: 'Performance', icon: LineChart },
              { name: 'Training Load', icon: Activity },
              { name: 'Programs', icon: CalendarDays },
              { name: 'Reports', icon: BarChart2 },
              { name: 'Alerts', icon: AlertTriangle },
              { name: 'Settings', icon: Settings }
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => setActiveNav(item.name)}
                  className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${isActive
                      ? 'bg-[#FF5A1F]/15 border border-[#FF5A1F]/30 text-[#FF5A1F] font-bold shadow-sm'
                      : 'text-zinc-400 hover:text-white hover:bg-[#161D2B]'
                    }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#FF5A1F]' : 'text-zinc-400'}`} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick Intake Trigger Button */}
          <div className="hidden lg:block pt-6 border-t border-[#1A2234] mt-6">
            <button
              onClick={() => setLogModalOpen(true)}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E04B14] hover:brightness-110 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-[#FF5A1F]/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Log Training Session</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-5 sm:p-6 lg:p-7 space-y-6 bg-[#0B0F17]">
          {exportToast && (
            <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center justify-between">
              <span>{exportToast}</span>
              <button onClick={() => setExportToast(null)} className="text-emerald-400 hover:text-white text-xs font-bold">Dismiss</button>
            </div>
          )}

          {activeNav !== 'Overview' && activeNav !== 'Athletes' && (
            <div className="px-4 py-2.5 rounded-xl bg-[#121722] border border-[#20293C] flex items-center justify-between text-xs">
              <span className="text-zinc-300">
                Focused View: <strong className="text-[#FF5A1F]">{activeNav}</strong> · {currentAthlete.name} ({selectedTimeframe})
              </span>
              <button
                onClick={() => setActiveNav('Athletes')}
                className="text-emerald-400 hover:text-emerald-300 font-bold"
              >
                Show All Panels
              </button>
            </div>
          )}

          {/* ========================================================
              3. TOP KPI CARDS (4 CARDS)
              Attendance | Performance | Training Load | Wellness
              ======================================================== */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

            {/* Card 1: Attendance */}
            <div className="p-5 rounded-2xl bg-[#121722] border border-[#20293C] shadow-lg flex items-center justify-between">
              <div className="flex items-center space-x-3.5">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <CalendarCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-zinc-400 font-medium">Attendance</div>
                  <div className="text-2xl font-bold text-white tracking-tight mt-0.5">{kpis.attendanceRate}%</div>
                  <div className="text-[11px] text-zinc-500 font-medium">{selectedTimeframe}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-white">{kpis.attendedSessions} / {kpis.totalSessions}</div>
                <div className="text-[11px] text-zinc-500">Sessions</div>
              </div>
            </div>

            {/* Card 2: Performance */}
            <div className="p-5 rounded-2xl bg-[#121722] border border-[#20293C] shadow-lg flex items-center justify-between">
              <div className="flex items-center space-x-3.5">
                <div className="w-11 h-11 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <LineChart className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-zinc-400 font-medium">Performance</div>
                  <div className="text-2xl font-bold text-white tracking-tight mt-0.5">{kpis.performanceScore}</div>
                  <div className="text-[11px] text-zinc-500 font-medium">Performance Score</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-bold text-emerald-400 flex items-center justify-end gap-0.5">
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span>{kpis.performanceChange}%</span>
                </div>
                <div className="text-[11px] text-zinc-500">vs last week</div>
              </div>
            </div>

            {/* Card 3: Training Load */}
            <div className="p-5 rounded-2xl bg-[#121722] border border-[#20293C] shadow-lg flex items-center justify-between">
              <div className="flex items-center space-x-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#FF5A1F]/15 border border-[#FF5A1F]/30 flex items-center justify-center text-[#FF5A1F]">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-zinc-400 font-medium">Training Load</div>
                  <div className="text-2xl font-bold text-white tracking-tight mt-0.5">{kpis.trainingLoad}</div>
                  <div className="text-[11px] text-zinc-500 font-medium">Load (AU)</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-bold text-emerald-400 flex items-center justify-end gap-0.5">
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span>{kpis.loadChange}%</span>
                </div>
                <div className="text-[11px] text-zinc-500">vs last week</div>
              </div>
            </div>

            {/* Card 4: Wellness */}
            <div className="p-5 rounded-2xl bg-[#121722] border border-[#20293C] shadow-lg flex items-center justify-between">
              <div className="flex items-center space-x-3.5">
                <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Heart className="w-5 h-5 fill-purple-400/20" />
                </div>
                <div>
                  <div className="text-xs text-zinc-400 font-medium">Wellness</div>
                  <div className="text-2xl font-bold text-white tracking-tight mt-0.5">{kpis.wellnessScore}</div>
                  <div className="text-[11px] text-zinc-500 font-medium">Wellness Score</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-bold text-emerald-400">{kpis.wellnessStatus}</div>
                <div className="text-[11px] text-zinc-500">Status</div>
              </div>
            </div>

          </div>

          {/* ========================================================
              4. MIDDLE ROW: 2 MAIN ANALYTICS CARDS
              Performance Metrics (Line Chart) | Training Load (Bar Chart)
              ======================================================== */}
          {(activeNav === 'Overview' || activeNav === 'Athletes' || activeNav === 'Performance' || activeNav === 'Training Load' || activeNav === 'Reports') && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

              {/* Left Chart: Performance Metrics */}
              <div className="lg:col-span-7 p-6 rounded-2xl bg-[#121722] border border-[#20293C] shadow-lg flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-white tracking-wide">Performance Metrics</h3>
                    <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#182133] border border-[#26334D] text-[11px] text-zinc-300 font-medium">
                      <span>{selectedTimeframe}</span>
                      <ChevronDown className="w-3 h-3 text-zinc-400" />
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="flex items-center space-x-6 text-xs mb-4">
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A1F]" />
                      <span className="text-zinc-300 font-medium">Speed (km/h)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6]" />
                      <span className="text-zinc-300 font-medium">Power (W)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#A855F7]" />
                      <span className="text-zinc-300 font-medium">Agility (s)</span>
                    </div>
                  </div>
                </div>

                {/* Multi-Line Graph Canvas */}
                <div className="relative w-full h-56 pt-2 select-none">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 460 180" preserveAspectRatio="none">
                    {/* Subtle Gridlines */}
                    {[0, 20, 40, 60, 80, 100].map((level) => {
                      const y = 180 - 20 - (level / 100) * 140;
                      return (
                        <g key={level}>
                          <text x="5" y={y + 3} fill="#64748B" fontSize="9" fontFamily="monospace">
                            {level}
                          </text>
                          <line
                            x1="28"
                            y1={y}
                            x2="450"
                            y2={y}
                            stroke="#1E283D"
                            strokeDasharray={level === 0 ? "none" : "3 3"}
                            strokeWidth="1"
                          />
                        </g>
                      );
                    })}

                    {/* Speed (Orange) */}
                    <polyline
                      fill="none"
                      stroke="#FF5A1F"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={getPolylinePoints(metricsData.speed)}
                    />
                    {/* Power (Blue) */}
                    <polyline
                      fill="none"
                      stroke="#3B82F6"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={getPolylinePoints(metricsData.power)}
                    />
                    {/* Agility (Purple) */}
                    <polyline
                      fill="none"
                      stroke="#A855F7"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={getPolylinePoints(metricsData.agility)}
                    />

                    {/* Speed Dots */}
                    {speedCoords.map((pt, i) => (
                      <circle
                        key={`speed-${i}`}
                        cx={pt.x}
                        cy={pt.y}
                        r="4"
                        fill="#FF5A1F"
                        stroke="#0B0F17"
                        strokeWidth="1.5"
                        className="cursor-pointer hover:r-6 transition-all"
                        onMouseEnter={() => setHoveredPoint({ ...pt, series: 'Speed', unit: 'km/h', color: '#FF5A1F' })}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                    ))}

                    {/* Power Dots */}
                    {powerCoords.map((pt, i) => (
                      <circle
                        key={`power-${i}`}
                        cx={pt.x}
                        cy={pt.y}
                        r="4"
                        fill="#3B82F6"
                        stroke="#0B0F17"
                        strokeWidth="1.5"
                        className="cursor-pointer hover:r-6 transition-all"
                        onMouseEnter={() => setHoveredPoint({ ...pt, series: 'Power', unit: 'W', color: '#3B82F6' })}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                    ))}

                    {/* Agility Dots */}
                    {agilityCoords.map((pt, i) => (
                      <circle
                        key={`agility-${i}`}
                        cx={pt.x}
                        cy={pt.y}
                        r="4"
                        fill="#A855F7"
                        stroke="#0B0F17"
                        strokeWidth="1.5"
                        className="cursor-pointer hover:r-6 transition-all"
                        onMouseEnter={() => setHoveredPoint({ ...pt, series: 'Agility', unit: 's', color: '#A855F7' })}
                        onMouseLeave={() => setHoveredPoint(null)}
                      />
                    ))}
                  </svg>

                  {/* Interactive Point Tooltip */}
                  {hoveredPoint && (
                    <div
                      className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-full px-2.5 py-1.5 rounded-lg bg-[#0E1522] border border-[#26334D] text-white text-[11px] shadow-xl z-20"
                      style={{ left: `${(hoveredPoint.x / 460) * 100}%`, top: `${(hoveredPoint.y / 180) * 100 - 8}%` }}
                    >
                      <div className="text-[10px] text-zinc-400">{hoveredPoint.day}</div>
                      <div className="font-bold" style={{ color: hoveredPoint.color }}>
                        {hoveredPoint.series}: {hoveredPoint.value} {hoveredPoint.unit}
                      </div>
                    </div>
                  )}
                </div>

                {/* X-Axis Day Labels */}
                <div className="flex justify-between pl-6 pr-2 pt-2 text-[10px] text-zinc-400 font-mono">
                  {lineChartDays.map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </div>
              </div>

              {/* Right Chart: Training Load */}
              <div className="lg:col-span-5 p-6 rounded-2xl bg-[#121722] border border-[#20293C] shadow-lg flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-white tracking-wide">Training Load</h3>
                    <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#182133] border border-[#26334D] text-[11px] text-zinc-300 font-medium">
                      <span>{selectedTimeframe}</span>
                      <ChevronDown className="w-3 h-3 text-zinc-400" />
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="flex items-center space-x-5 text-xs mb-4">
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-xs bg-[#FF5A1F]" />
                      <span className="text-zinc-300 font-medium">Daily Load (AU)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="w-3 border-t-2 border-dashed border-blue-400" />
                      <span className="text-zinc-400 font-medium">Optimal Range</span>
                    </div>
                  </div>
                </div>

                {/* Bar Chart SVG */}
                <div className="relative w-full h-56 select-none">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 320 180" preserveAspectRatio="none">
                    {/* Horizontal Gridlines */}
                    {[0, 200, 400, 600, 800, 1000].map((val) => {
                      const y = 180 - 20 - (val / 1000) * 140;
                      return (
                        <g key={val}>
                          <text x="2" y={y + 3} fill="#64748B" fontSize="9" fontFamily="monospace">
                            {val}
                          </text>
                          <line
                            x1="26"
                            y1={y}
                            x2="315"
                            y2={y}
                            stroke="#1E283D"
                            strokeDasharray={val === 0 ? "none" : "3 3"}
                            strokeWidth="1"
                          />
                        </g>
                      );
                    })}

                    {/* Optimal Range Dashed Line (700 AU) */}
                    {(() => {
                      const optY = 180 - 20 - (optimalRange / 1000) * 140;
                      return (
                        <line
                          x1="26"
                          y1={optY}
                          x2="315"
                          y2={optY}
                          stroke="#38BDF8"
                          strokeDasharray="4 4"
                          strokeWidth="1.5"
                          opacity="0.85"
                        />
                      );
                    })()}

                    {/* Bars */}
                    {trainingLoadData.map((d, i) => {
                      const barW = 20;
                      const spacing = (320 - 40) / trainingLoadData.length;
                      const x = 32 + i * spacing + (spacing - barW) / 2;
                      const barH = (d.load / 1000) * 140;
                      const y = 180 - 20 - barH;

                      return (
                        <g key={d.day}>
                          {/* Number label on top of bar */}
                          <text
                            x={x + barW / 2}
                            y={y - 5}
                            textAnchor="middle"
                            fill="#CBD5E1"
                            fontSize="9"
                            fontWeight="bold"
                            fontFamily="monospace"
                          >
                            {d.load}
                          </text>

                          {/* Orange Bar with Rounded Top */}
                          <rect
                            x={x}
                            y={y}
                            width={barW}
                            height={barH}
                            rx="4"
                            ry="4"
                            fill="#FF5A1F"
                            className="cursor-pointer hover:fill-[#FF7A47] transition-colors"
                            onMouseEnter={() => setHoveredBar(d)}
                            onMouseLeave={() => setHoveredBar(null)}
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* X-Axis Labels */}
                <div className="flex justify-between pl-6 pr-2 pt-2 text-[10px] text-zinc-400 font-mono">
                  {trainingLoadData.map((d) => (
                    <span key={d.day}>{d.day}</span>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ========================================================
              5. BOTTOM ROW: 3 DETAILED TRACKING CARDS
              Attendance Overview | Recent Sessions | Metric Breakdown
              ======================================================== */}
          {(activeNav === 'Overview' || activeNav === 'Athletes' || activeNav === 'Attendance' || activeNav === 'Performance' || activeNav === 'Programs' || activeNav === 'Reports') && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-6">

              {/* 1. Attendance Overview (Heatmap Calendar) */}
              <div className="xl:col-span-4 p-6 rounded-2xl bg-[#121722] border border-[#20293C] shadow-lg flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-white tracking-wide">Attendance Overview</h3>
                    <div className="flex items-center space-x-2 text-xs font-semibold text-zinc-300">
                      <button
                        type="button"
                        onClick={() => setSelectedMonthIdx(prev => Math.max(0, prev - 1))}
                        disabled={selectedMonthIdx === 0}
                        className="p-1 hover:text-white disabled:opacity-40"
                        aria-label="Previous month"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span>{attendanceMonths[selectedMonthIdx].label}</span>
                      <button
                        type="button"
                        onClick={() => setSelectedMonthIdx(prev => Math.min(attendanceMonths.length - 1, prev + 1))}
                        disabled={selectedMonthIdx === attendanceMonths.length - 1}
                        className="p-1 hover:text-white disabled:opacity-40"
                        aria-label="Next month"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Day of Week Headers */}
                  <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] text-zinc-400 font-mono mb-2">
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                    <span>Sun</span>
                  </div>

                  {/* Heatmap Grid (Matrix of green, red, dark cells) */}
                  <div className="space-y-1.5">
                    {activeMatrix.map((row, rowIdx) => (
                      <div key={rowIdx} className="grid grid-cols-7 gap-1.5">
                        {row.map((cell, colIdx) => {
                          let cellBg = 'bg-[#182133]'; // Not scheduled
                          if (cell === 1) cellBg = 'bg-emerald-500'; // Attended
                          if (cell === 2) cellBg = 'bg-rose-500'; // Missed

                          return (
                            <div
                              key={colIdx}
                              className={`h-6 rounded-md ${cellBg} transition-transform hover:scale-110 cursor-pointer shadow-xs`}
                              title={`Session ${rowIdx * 7 + colIdx + 1}: ${cell === 1 ? 'Attended' : cell === 2 ? 'Missed' : 'Not Scheduled'}`}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Legend with live dynamic count indicators */}
                <div className="pt-5 border-t border-[#1C2538] flex items-center justify-between text-xs text-zinc-400">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="text-white font-bold">{attendedCount}</span>
                    <span className="text-zinc-500 text-[11px]">Attended</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="text-white font-bold">{missedCount}</span>
                    <span className="text-zinc-500 text-[11px]">Missed</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#182133]" />
                    <span className="text-white font-bold">{notScheduledCount}</span>
                    <span className="text-zinc-500 text-[11px]">Not Scheduled</span>
                  </div>
                </div>
              </div>

              {/* 2. Recent Sessions */}
              <div className="xl:col-span-4 p-6 rounded-2xl bg-[#121722] border border-[#20293C] shadow-lg flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-white tracking-wide">Recent Sessions</h3>
                    <button
                      onClick={() => setLogModalOpen(true)}
                      className="text-xs font-semibold text-blue-400 hover:text-blue-300"
                    >
                      + Add Session
                    </button>
                  </div>

                  <div className="space-y-3">
                    {recentSessions.map((session) => {
                      const Icon = session.icon === 'dumbbell' ? Dumbbell
                        : session.icon === 'bike' ? Bike
                          : session.icon === 'zap' ? Zap : Activity;
                      const isAttended = session.status === 'Attended';

                      return (
                        <div
                          key={session.id}
                          className="p-3 rounded-xl bg-[#161D2B] border border-[#222C42] flex items-center justify-between hover:border-[#2C3854] transition-colors"
                        >
                          <div className="flex items-center space-x-3">
                            <div className="p-2 rounded-lg bg-[#1E293B] text-zinc-300">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-[10px] text-zinc-400 font-medium">{session.dateTime}</div>
                              <div className="text-xs font-bold text-white">{session.type}</div>
                            </div>
                          </div>

                          <span
                            className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${isAttended
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                              }`}
                          >
                            {session.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1C2538] text-[11px] text-zinc-400 flex items-center justify-between">
                  <span>Next up: Tomorrow 08:00 AM</span>
                  <span className="text-emerald-400 font-semibold">Tactical Drill Set</span>
                </div>
              </div>

              {/* 3. Metric Breakdown */}
              <div className="xl:col-span-4 p-6 rounded-2xl bg-[#121722] border border-[#20293C] shadow-lg flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-white tracking-wide">Metric Breakdown</h3>
                    <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#182133] border border-[#26334D] text-[11px] text-zinc-300 font-medium">
                      <span>{selectedTimeframe}</span>
                      <ChevronDown className="w-3 h-3 text-zinc-400" />
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    {metricBreakdown.map((m, i) => {
                      const Icon = m.icon;
                      return (
                        <div key={i} className="flex items-center justify-between py-1 border-b border-[#1A2336] last:border-0 text-xs">
                          <div className="flex items-center space-x-2.5 text-zinc-300">
                            <Icon className="w-3.5 h-3.5 text-zinc-400" />
                            <span>{m.label}</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <span className="font-bold text-white font-mono">{m.value}</span>
                            <span className={`text-[11px] font-semibold flex items-center gap-0.5 ${m.label.includes('Agility')
                                ? 'text-rose-400'
                                : 'text-emerald-400'
                              }`}>
                              {m.label.includes('Agility') ? <ArrowDown className="w-3 h-3" /> : <ArrowUp className="w-3 h-3" />}
                              <span>{m.change.replace('+', '').replace('-', '')}</span>
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1C2538] flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">Peak Performance Index:</span>
                  <span className="font-bold text-[#FF5A1F] font-mono">94.2 / 100</span>
                </div>
              </div>

            </div>
          )}

          {(activeNav === 'Programs' || activeNav === 'Alerts' || activeNav === 'Settings') && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeNav === 'Programs' && (
                <div className="md:col-span-2 p-6 rounded-2xl bg-[#121722] border border-[#20293C] shadow-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-[#FF5A1F]" />
                      <span>Active Training Microcycle — {currentAthlete.name}</span>
                    </h3>
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      Phase: In-Season Peak
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div className="p-4 rounded-xl bg-[#0E131E] border border-[#1E273B]">
                      <div className="text-zinc-400 mb-1">Speed & Acceleration</div>
                      <div className="text-white font-bold">3 Sessions / Week</div>
                      <div className="text-[11px] text-zinc-500 mt-1">Laser gates + resisted sled starts</div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#0E131E] border border-[#1E273B]">
                      <div className="text-zinc-400 mb-1">Neuromuscular Strength</div>
                      <div className="text-white font-bold">2 Sessions / Week</div>
                      <div className="text-[11px] text-zinc-500 mt-1">Trap bar velocity + eccentric Nordic</div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#0E131E] border border-[#1E273B]">
                      <div className="text-zinc-400 mb-1">Recovery & Mobility</div>
                      <div className="text-white font-bold">Daily Check-in</div>
                      <div className="text-[11px] text-zinc-500 mt-1">HRV readiness score: {kpis.wellnessScore}</div>
                    </div>
                  </div>
                </div>
              )}

              {activeNav === 'Alerts' && (
                <div className="md:col-span-2 p-6 rounded-2xl bg-[#121722] border border-[#20293C] shadow-lg space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span>Load & Readiness Alerts — {currentAthlete.name}</span>
                  </h3>
                  <div className="space-y-3 text-xs">
                    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-amber-300">Peak Session Load Watch</div>
                        <div className="text-zinc-400 mt-0.5">Weekly AU volume at {kpis.trainingLoad} AU — maintain 48h spacing between max-velocity sprints.</div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 font-bold text-[11px]">Monitor</span>
                    </div>
                    <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-emerald-300">Wellness & Hydration Clearance</div>
                        <div className="text-zinc-400 mt-0.5">Latest wellness index ({kpis.wellnessScore}) is within green availability threshold ({kpis.wellnessStatus}).</div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[11px]">Cleared</span>
                    </div>
                  </div>
                </div>
              )}

              {activeNav === 'Settings' && (
                <div className="md:col-span-2 p-6 rounded-2xl bg-[#121722] border border-[#20293C] shadow-lg space-y-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Settings className="w-4 h-4 text-blue-400" />
                    <span>Telemetry & Export Preferences</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-xl bg-[#0E131E] border border-[#1E273B] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Active Athlete Profile</div>
                        <div className="text-zinc-400 mt-0.5">{currentAthlete.name} · {currentAthlete.position}</div>
                      </div>
                      <span className="text-emerald-400 font-semibold">Live</span>
                    </div>
                    <div className="p-4 rounded-xl bg-[#0E131E] border border-[#1E273B] flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">Default Reporting Window</div>
                        <div className="text-zinc-400 mt-0.5">Currently set to {selectedTimeframe}</div>
                      </div>
                      <button
                        onClick={() => setActiveNav('Athletes')}
                        className="px-3 py-1.5 rounded-lg bg-[#182133] hover:bg-[#1E2A40] text-zinc-200 font-semibold"
                      >
                        Return to Dashboard
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </main>
      </div>

      {/* ========================================================
          6. LOG SESSION INTAKE MODAL
          Allows dynamic updates to charts, metrics & sessions
          ======================================================== */}
      {logModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#121722] border border-[#20293C] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 text-white">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E2638]">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-[#FF5A1F]/15 border border-[#FF5A1F]/30 text-[#FF5A1F]">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Log Performance Session</h3>
                  <div className="text-[11px] text-zinc-400">Update live telemetry for {currentAthlete.name}</div>
                </div>
              </div>
              <button
                onClick={() => setLogModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#1E2638] text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLogSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Session Drill Category</label>
                <select
                  value={newSessionType}
                  onChange={(e) => setNewSessionType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0F17] border border-[#20293C] text-white focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]"
                >
                  <option value="Speed & Agility">Speed & Agility (Laser Telemetry)</option>
                  <option value="Strength Training">Strength & Neuromuscular Load</option>
                  <option value="Endurance Training">Aerobic Endurance & Hydrotherapy</option>
                  <option value="Power Training">Vertical Power & Kinetic Jump</option>
                  <option value="Tactical Match Play">Sport-Specific Tactical Match</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-300 font-semibold mb-1">Session Attendance</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewSessionStatus('Attended')}
                    className={`py-2 rounded-xl font-bold border transition-colors ${newSessionStatus === 'Attended'
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                        : 'bg-[#0B0F17] border-[#20293C] text-zinc-400'
                      }`}
                  >
                    Attended
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewSessionStatus('Missed')}
                    className={`py-2 rounded-xl font-bold border transition-colors ${newSessionStatus === 'Missed'
                        ? 'bg-rose-500/20 border-rose-500/50 text-rose-400'
                        : 'bg-[#0B0F17] border-[#20293C] text-zinc-400'
                      }`}
                  >
                    Missed
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Top Speed (km/h)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 32.8"
                    value={newSpeed}
                    onChange={(e) => setNewSpeed(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F17] border border-[#20293C] text-white focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Average Power (W)</label>
                  <input
                    type="number"
                    placeholder="e.g. 640"
                    value={newPower}
                    onChange={(e) => setNewPower(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F17] border border-[#20293C] text-white focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Agility Time (s)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 4.25"
                    value={newAgility}
                    onChange={(e) => setNewAgility(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F17] border border-[#20293C] text-white focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]"
                  />
                </div>
                <div>
                  <label className="block text-zinc-300 font-semibold mb-1">Session Load (AU)</label>
                  <input
                    type="number"
                    placeholder="e.g. 680"
                    value={newLoad}
                    onChange={(e) => setNewLoad(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0B0F17] border border-[#20293C] text-white focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-2.5">
                <button
                  type="button"
                  onClick={() => setLogModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#20293C] text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold transition-all shadow-md shadow-[#FF5A1F]/20"
                >
                  Save & Refresh Telemetry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
