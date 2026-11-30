'use client';

import { useState, useEffect } from 'react';
import { getAllUsersApi, updateUserRoleApi, updateUserApprovalApi } from '../lib/api';
import {
  Users,
  TrendingUp,
  FileCheck,
  CreditCard,
  CheckCircle2,
  Calendar,
  Building,
  Search,
  Filter,
  Download,
  ShieldAlert,
  Activity,
  Clock,
  Sparkles,
  Plus,
  ChevronRight,
  AlertCircle,
  FileText,
  Check,
  ExternalLink,
  Lock,
  ShieldCheck,
  MapPin,
  User,
  GraduationCap,
  Award,
  Layers,
  BarChart3,
  SlidersHorizontal,
  RefreshCw,
  Send,
  DoorOpen
} from 'lucide-react';
import AdmissionsKanban from './AdmissionsKanban';
import TimetableCalendar from './TimetableCalendar';
import AnimatedCounter from './AnimatedCounter';

export default function AdminConsole({
  adminMetrics,
  applications = [],
  timetableData = { entries: [], conflictsDetected: false }
}) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'roster' | 'admissions' | 'timetable' | 'finance' | 'hostel' | 'audit'
  const [rosterSearch, setRosterSearch] = useState('');
  const [sportFilter, setSportFilter] = useState('all');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [reminderSent, setReminderSent] = useState(null);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Live System Users & Role Promotion State (RBAC)
  const [systemUsers, setSystemUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [roleUpdateMsg, setRoleUpdateMsg] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userFilterStatus, setUserFilterStatus] = useState('all');

  useEffect(() => {
    if (activeTab === 'audit') {
      fetchUsers();
    }
  }, [activeTab]);

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const data = await getAllUsersApi();
      if (Array.isArray(data)) {
        setSystemUsers(data);
      }
    } catch (e) {
      console.warn('Failed to fetch system users:', e);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      setRoleUpdateMsg('');
      const res = await updateUserRoleApi(userId, newRole);
      if (res?.success) {
        setRoleUpdateMsg(res.message || `Role updated to ${newRole}`);
        fetchUsers();
        setTimeout(() => setRoleUpdateMsg(''), 4000);
      }
    } catch (e) {
      setRoleUpdateMsg(`Error: ${e.message}`);
    }
  };

  const handleApprovalChange = async (userId, approvalStatus, status, studentId) => {
    try {
      setRoleUpdateMsg('');
      const res = await updateUserApprovalApi(userId, approvalStatus, status, studentId);
      if (res?.success) {
        setRoleUpdateMsg(res.message || `Account updated to ${approvalStatus}`);
        fetchUsers();
        setTimeout(() => setRoleUpdateMsg(''), 4000);
      }
    } catch (e) {
      setRoleUpdateMsg(`Error: ${e.message}`);
    }
  };

  // Seeded Comprehensive Roster Data
  const [roster, setRoster] = useState([
    {
      id: 'stu_101',
      name: 'Leo Jenkins',
      admissionNo: 'AE-2026-088',
      grade: 'Grade 10',
      sport: 'Tennis',
      squad: 'Elite U-16 Squad',
      coach: 'Coach David Miller',
      gpa: '3.85',
      attendance: 97.4,
      room: 'Olympus Hall 204-B',
      clearance: 'Cleared - Full Training',
      utr: 'UTR 10.4',
      guardian: 'Sarah Jenkins',
      parentEmail: 'parent@athleteed.com'
    },
    {
      id: 'stu_102',
      name: 'Aria Sharma',
      admissionNo: 'AE-2026-042',
      grade: 'Grade 11',
      sport: 'Swimming',
      squad: 'National Junior Squad',
      coach: 'Coach Rebecca Vance',
      gpa: '3.92',
      attendance: 98.1,
      room: 'Athena Hall 102-A',
      clearance: 'Cleared - Full Training',
      utr: 'FINA 680 pts',
      guardian: 'Karan Sharma',
      parentEmail: 'k.sharma@example.com'
    },
    {
      id: 'stu_103',
      name: 'Marcus Chen',
      admissionNo: 'AE-2026-105',
      grade: 'Grade 9',
      sport: 'Basketball',
      squad: 'Varsity Prep Squad',
      coach: 'Coach Jamal Harris',
      gpa: '3.60',
      attendance: 94.0,
      room: 'Olympus Hall 115-A',
      clearance: 'Modified Load: Conditional',
      utr: 'FIBA U16 Scouted',
      guardian: 'Linda Chen',
      parentEmail: 'l.chen@example.com'
    },
    {
      id: 'stu_104',
      name: 'Rohan Varma',
      admissionNo: 'AE-2026-071',
      grade: 'Grade 10',
      sport: 'Tennis',
      squad: 'Elite U-16 Squad',
      coach: 'Coach David Miller',
      gpa: '3.78',
      attendance: 96.5,
      room: 'Olympus Hall 208-B',
      clearance: 'Cleared - Full Training',
      utr: 'UTR 10.8',
      guardian: 'Vikram Varma',
      parentEmail: 'v.varma@example.com'
    },
    {
      id: 'stu_105',
      name: 'Chloe Dupont',
      admissionNo: 'AE-2026-019',
      grade: 'Grade 11',
      sport: 'Football',
      squad: 'UEFA Academy Batch',
      coach: 'Coach Marcus Vance',
      gpa: '3.88',
      attendance: 98.6,
      room: 'Athena Hall 201-B',
      clearance: 'Cleared - Full Training',
      utr: 'National Youth Cap',
      guardian: 'Claire Dupont',
      parentEmail: 'c.dupont@example.com'
    },
    {
      id: 'stu_106',
      name: 'Mateo Gomez',
      admissionNo: 'AE-2026-064',
      grade: 'Grade 10',
      sport: 'Tennis',
      squad: 'Elite U-16 Squad',
      coach: 'Coach David Miller',
      gpa: '3.65',
      attendance: 93.2,
      room: 'Olympus Hall 206-A',
      clearance: 'Modified Load: Conditional',
      utr: 'UTR 9.9',
      guardian: 'Carlos Gomez',
      parentEmail: 'c.gomez@example.com'
    },
    {
      id: 'stu_107',
      name: 'Sofia Rossi',
      admissionNo: 'AE-2026-092',
      grade: 'Grade 11',
      sport: 'Track & Field',
      squad: 'Sprint Performance',
      coach: 'Coach Rebecca Vance',
      gpa: '3.95',
      attendance: 99.0,
      room: 'Athena Hall 104-A',
      clearance: 'Cleared - Full Training',
      utr: 'State 100m Record',
      guardian: 'Elena Rossi',
      parentEmail: 'e.rossi@example.com'
    },
    {
      id: 'stu_108',
      name: 'Lucas Silva',
      admissionNo: 'AE-2026-033',
      grade: 'Grade 10',
      sport: 'Football',
      squad: 'UEFA Academy Batch',
      coach: 'Coach Marcus Vance',
      gpa: '3.70',
      attendance: 95.8,
      room: 'Olympus Hall 110-B',
      clearance: 'Cleared - Full Training',
      utr: 'CBF Youth Scouted',
      guardian: 'Gabriela Silva',
      parentEmail: 'g.silva@example.com'
    }
  ]);

  // Financial Invoices
  const [invoices, setInvoices] = useState([
    {
      id: 'INV-2026-088',
      student: 'Leo Jenkins',
      admissionNo: 'AE-2026-088',
      amount: 6500,
      term: 'Term 2 (2026-2027)',
      dueDate: '2026-12-01',
      status: 'Pending',
      items: 'Tuition ($3,200) + Tennis Coaching ($2,100) + Boarding ($1,000) + Physio ($200)'
    },
    {
      id: 'INV-2026-042',
      student: 'Aria Sharma',
      admissionNo: 'AE-2026-042',
      amount: 6500,
      term: 'Term 2 (2026-2027)',
      dueDate: '2026-12-01',
      status: 'Paid',
      items: 'Tuition ($3,200) + Swimming Prep ($2,100) + Boarding ($1,000) + Physio ($200)'
    },
    {
      id: 'INV-2026-105',
      student: 'Marcus Chen',
      admissionNo: 'AE-2026-105',
      amount: 6200,
      term: 'Term 2 (2026-2027)',
      dueDate: '2026-11-20',
      status: 'Overdue',
      items: 'Tuition ($3,200) + Basketball Prep ($1,800) + Boarding ($1,000) + Rehab ($200)'
    },
    {
      id: 'INV-2026-071',
      student: 'Rohan Varma',
      admissionNo: 'AE-2026-071',
      amount: 6500,
      term: 'Term 2 (2026-2027)',
      dueDate: '2026-12-01',
      status: 'Paid',
      items: 'Tuition ($3,200) + Tennis Coaching ($2,100) + Boarding ($1,000) + Physio ($200)'
    },
    {
      id: 'INV-2026-019',
      student: 'Chloe Dupont',
      admissionNo: 'AE-2026-019',
      amount: 6800,
      term: 'Term 2 (2026-2027)',
      dueDate: '2026-12-01',
      status: 'Paid',
      items: 'Tuition ($3,200) + UEFA Pro Turf ($2,400) + Boarding ($1,000) + Physio ($200)'
    }
  ]);

  // Real-time Audit Stream
  const auditLogs = [
    {
      id: 'aud_1',
      time: '12 mins ago',
      actor: 'Sarah Jenkins (Parent)',
      action: 'Signed & Approved Weekend Outing',
      detail: 'Hostel Leave Request lvr_502 for Leo Jenkins authorized for departure.',
      badge: 'Parent Sign-Off'
    },
    {
      id: 'aud_2',
      time: '34 mins ago',
      actor: 'Dr. Maya Lin, PT',
      action: 'Updated Musculoskeletal Clearance',
      detail: 'Shin splint load cap assigned to Mateo Gomez (45 mins max on hardcourt).',
      badge: 'Medical Alert'
    },
    {
      id: 'aud_3',
      time: '1 hour ago',
      actor: 'Coach David Miller',
      action: 'Logged Squad Telemetry & Attendance',
      detail: 'Tennis Elite U-16 Squad session attendance verified (12 athletes present).',
      badge: 'Coaching Console'
    },
    {
      id: 'aud_4',
      time: '2 hours ago',
      actor: 'System Coexistence Engine',
      action: 'Harmonized Schedule Conflict',
      detail: 'PRD §4.3 AI engine prevented 45-min training collision with AP Physics.',
      badge: 'AI Engine'
    },
    {
      id: 'aud_5',
      time: '3 hours ago',
      actor: 'Stripe Payment Webhook',
      action: 'Captured Tuition Installment',
      detail: 'Received $6,500 for INV-2026-042 (Aria Sharma). Receipt auto-generated.',
      badge: 'FinTech'
    }
  ];

  // Filtering Roster
  const filteredRoster = roster.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(rosterSearch.toLowerCase()) ||
      s.admissionNo.toLowerCase().includes(rosterSearch.toLowerCase()) ||
      s.coach.toLowerCase().includes(rosterSearch.toLowerCase());
    const matchesSport = sportFilter === 'all' || s.sport.toLowerCase() === sportFilter.toLowerCase();
    const matchesGrade = gradeFilter === 'all' || s.grade.toLowerCase() === gradeFilter.toLowerCase();
    return matchesSearch && matchesSport && matchesGrade;
  });

  const handleSendReminder = (invoiceId) => {
    setReminderSent(invoiceId);
    setTimeout(() => setReminderSent(null), 4000);
  };

  const handleExportRoster = () => {
    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Top Operations Executive Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-[#0b193d] to-indigo-950 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-blue-900/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-400/30 font-mono">
              CAMPUS OPS SUITE v2.4
            </span>
            <span className="text-xs text-blue-200 font-semibold">
              · Academic Year 2026–2027 (Term 2)
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black mt-1 text-white tracking-tight">
            Institutional Administration & Academic Operations Command
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl font-medium">
            Centralized governance for 184 residential student-athletes, certified athletic coaching staff, accredited academic curricula, and hostelry operations.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto flex-wrap">
          <button
            onClick={handleExportRoster}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-2 transition-all border border-white/20 shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-blue-300" />
            <span>{exportSuccess ? 'Report Downloaded!' : 'Export Dossier (CSV)'}</span>
          </button>
          <div className="px-3.5 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold font-mono flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Campus Live · 0 Conflicts</span>
          </div>
        </div>
      </div>

      {/* Enterprise Sub-Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'overview'
              ? 'bg-blue-950 text-white shadow-sm'
              : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Executive Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('roster')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'roster'
              ? 'bg-blue-950 text-white shadow-sm'
              : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Athlete Roster (184)</span>
        </button>

        <button
          onClick={() => setActiveTab('admissions')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'admissions'
              ? 'bg-blue-950 text-white shadow-sm'
              : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Admissions Kanban ({applications.length || 28})</span>
        </button>

        <button
          onClick={() => setActiveTab('timetable')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'timetable'
              ? 'bg-blue-950 text-white shadow-sm'
              : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Master Coexistence Timetable</span>
        </button>

        <button
          onClick={() => setActiveTab('finance')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'finance'
              ? 'bg-blue-950 text-white shadow-sm'
              : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Tuition & Ledger ({invoices.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('hostel')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'hostel'
              ? 'bg-blue-950 text-white shadow-sm'
              : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
          }`}
        >
          <DoorOpen className="w-4 h-4" />
          <span>Hostel & Gate Passes</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeTab === 'audit'
              ? 'bg-blue-950 text-white shadow-sm'
              : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Security Audit Trail</span>
        </button>
      </div>

      {/* ========================================================
          TAB 1: EXECUTIVE OVERVIEW & OPERATIONS COMMAND
          ======================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Key KPI Metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs mb-2 font-bold">
                <span>Enrolled Athletes</span>
                <Users className="w-4 h-4 text-blue-800" />
              </div>
              <div className="text-3xl font-black text-blue-950">
                <AnimatedCounter end={adminMetrics?.totalStudents || 184} />
              </div>
              <div className="text-[11px] text-blue-700 mt-1 flex items-center gap-1 font-bold">
                <TrendingUp className="w-3 h-3" />
                <span>+12% vs last semester (Full Capacity)</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs mb-2 font-bold">
                <span>Admissions Pipeline</span>
                <FileCheck className="w-4 h-4 text-indigo-700" />
              </div>
              <div className="text-3xl font-black text-blue-950">
                <AnimatedCounter end={applications.length || 28} />
              </div>
              <div className="text-[11px] text-slate-500 mt-1 font-medium">
                {applications.filter((a) => a.status === 'Trial Scheduled').length || 6} Trials Scheduled this week
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs mb-2 font-bold">
                <span>Tuition Revenue</span>
                <CreditCard className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-3xl font-black text-blue-950">
                $<AnimatedCounter end={adminMetrics?.totalFeesCollected || 218500} />
              </div>
              <div className="text-[11px] text-emerald-700 mt-1 font-bold">
                {adminMetrics?.collectionRate || 89}% Target Collection Rate
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 text-xs mb-2 font-bold">
                <span>Combined Attendance</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-3xl font-black text-blue-950">
                <AnimatedCounter end={adminMetrics?.averageAttendance || 96.8} decimals={1} suffix="%" />
              </div>
              <div className="text-[11px] text-emerald-700 mt-1 font-bold">
                Academic & Training Synchronized
              </div>
            </div>
          </div>

          {/* Operational Health & Capacity Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sport Pathway Distribution */}
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-black text-blue-950">
                    Sport Academy Squad Allocation & Roster Density
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    184 Total Resident Athletes Across 5 Core Pathways
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-blue-900 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                  Target: 1:8 Coach Ratio
                </span>
              </div>

              <div className="space-y-3.5 pt-1">
                {(adminMetrics?.sportsBreakdown || [
                  { sport: 'Football (Soccer)', count: 52 },
                  { sport: 'Tennis Academy', count: 48 },
                  { sport: 'Basketball Prep', count: 36 },
                  { sport: 'Olympic Swimming', count: 28 },
                  { sport: 'Track & Field', count: 20 }
                ]).map((sp, idx) => {
                  const pct = Math.round((sp.count / 184) * 100);
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-slate-800">
                        <span>{sp.sport}</span>
                        <span className="font-mono text-blue-950">{sp.count} Athletes ({pct}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div
                          className="bg-blue-900 h-2.5 rounded-full transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500 font-semibold">Active Coaches</div>
                  <div className="text-base font-black text-blue-950 mt-0.5">23 Coaches</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500 font-semibold">Training Grounds</div>
                  <div className="text-base font-black text-blue-950 mt-0.5">12 Courts / 2 Turf</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500 font-semibold">Collegiate Placed</div>
                  <div className="text-base font-black text-emerald-700 mt-0.5">98% Placed</div>
                </div>
              </div>
            </div>

            {/* Campus Facilities & Safety Meters */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-base font-black text-blue-950">Campus Operations</h3>
                <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Optimal
                </span>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex justify-between font-bold text-slate-800 mb-1">
                    <span>Hostel Capacity (Olympus & Athena)</span>
                    <span className="font-mono text-blue-950">184 / 200 Beds (92%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-800 h-2 rounded-full w-[92%]" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-800 mb-1">
                    <span>Medical Fitness Clearances</span>
                    <span className="font-mono text-emerald-700">98.4% Fit (3 Restricted)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-2 rounded-full w-[98.4%]" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-800 mb-1">
                    <span>Academic Classroom Utilization</span>
                    <span className="font-mono text-indigo-700">14 Science & STEM Labs</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-600 h-2 rounded-full w-[85%]" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-800 mb-1">
                    <span>Nutrition Hall (Caloric Target Met)</span>
                    <span className="font-mono text-amber-700">3,250 kcal Avg Daily</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-600 h-2 rounded-full w-[96%]" />
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 text-blue-950 text-xs font-medium space-y-1 mt-2">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-800" />
                  <span>Institutional Compliance Guard</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-normal">
                  FERPA / COPPA student privacy compliant. All minor off-campus travel digitally locked to parent sign-off.
                </p>
              </div>
            </div>
          </div>

          {/* Real-time Activity Stream & Quick Table */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-800" />
                <h3 className="text-base font-black text-blue-950">Live Institutional Audit Stream</h3>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">Real-Time Event Bus</span>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 text-blue-950 mt-0.5">
                      <Activity className="w-3.5 h-3.5 text-blue-800" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900">{log.actor}</span>
                        <span className="text-slate-400">·</span>
                        <span className="font-semibold text-blue-950">{log.action}</span>
                        <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                          {log.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">{log.detail}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 self-start sm:self-auto shrink-0">
                    {log.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: ATHLETE DIRECTORY & ROSTER TABLE
          ======================================================== */}
      {activeTab === 'roster' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-black text-blue-950">Resident Student-Athlete Directory</h3>
              <p className="text-xs text-slate-500 font-medium">
                Showing {filteredRoster.length} of 184 active enrolled athletes across sports academies.
              </p>
            </div>

            {/* Search and Filters */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search name, admission no, coach..."
                  value={rosterSearch}
                  onChange={(e) => setRosterSearch(e.target.value)}
                  className="pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-800 w-52 sm:w-64"
                />
              </div>

              <select
                value={sportFilter}
                onChange={(e) => setSportFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white"
              >
                <option value="all">All Sports</option>
                <option value="Tennis">Tennis</option>
                <option value="Swimming">Swimming</option>
                <option value="Basketball">Basketball</option>
                <option value="Football">Football</option>
                <option value="Track & Field">Track & Field</option>
              </select>

              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white"
              >
                <option value="all">All Grades</option>
                <option value="Grade 9">Grade 9</option>
                <option value="Grade 10">Grade 10</option>
                <option value="Grade 11">Grade 11</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase font-bold text-[10px] tracking-wider">
                  <th className="py-3 px-4">Student Athlete</th>
                  <th className="py-3 px-4">Sport & Squad</th>
                  <th className="py-3 px-4">Assigned Coach</th>
                  <th className="py-3 px-4">Academic GPA</th>
                  <th className="py-3 px-4">Hostel Dorm</th>
                  <th className="py-3 px-4">Medical Clearance</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRoster.map((athlete) => (
                  <tr key={athlete.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-black text-slate-900 text-sm">{athlete.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {athlete.admissionNo} · {athlete.grade}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium">
                      <div className="font-bold text-blue-950">{athlete.sport}</div>
                      <div className="text-[11px] text-slate-500">{athlete.squad} ({athlete.utr})</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">
                      {athlete.coach}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-blue-950">{athlete.gpa} / 4.0</div>
                      <div className="text-[11px] text-emerald-700 font-semibold">{athlete.attendance}% Att.</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700 text-[11px]">
                      {athlete.room}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          athlete.clearance.includes('Cleared')
                            ? 'bg-blue-100 text-blue-900 border-blue-200'
                            : 'bg-amber-100 text-amber-900 border-amber-300'
                        }`}
                      >
                        {athlete.clearance.includes('Cleared') ? 'Cleared' : 'Modified Load'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedStudent(athlete)}
                        className="px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs shadow-xs"
                      >
                        View Dossier
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Dossier Modal when clicked */}
          {selectedStudent && (
            <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h4 className="text-lg font-black text-blue-950">{selectedStudent.name}</h4>
                    <span className="text-xs text-slate-500 font-mono">{selectedStudent.admissionNo} · {selectedStudent.grade}</span>
                  </div>
                  <button
                    onClick={() => setSelectedStudent(null)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                  >
                    Close
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 font-semibold">Sport & Squad</span>
                    <div className="font-black text-blue-950 text-sm mt-0.5">{selectedStudent.sport}</div>
                    <div className="text-slate-600">{selectedStudent.squad}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 font-semibold">Academic Standing</span>
                    <div className="font-black text-blue-950 text-sm mt-0.5">{selectedStudent.gpa} GPA</div>
                    <div className="text-emerald-700 font-bold">{selectedStudent.attendance}% Attendance</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 font-semibold">Dormitory Room</span>
                    <div className="font-black text-blue-950 text-sm mt-0.5">{selectedStudent.room}</div>
                    <div className="text-slate-600">Head Warden: Arthur Pendelton</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 font-semibold">Medical Status</span>
                    <div className="font-black text-sm mt-0.5 text-blue-900">{selectedStudent.clearance}</div>
                    <div className="text-slate-600">Physio: Dr. Maya Lin</div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-950 space-y-1">
                  <div className="font-bold">Guardian & Contact Information</div>
                  <div>Primary Guardian: <strong>{selectedStudent.guardian}</strong></div>
                  <div>Email: <span className="font-mono">{selectedStudent.parentEmail}</span></div>
                </div>

                <button
                  onClick={() => setSelectedStudent(null)}
                  className="w-full py-2.5 rounded-xl bg-blue-900 text-white font-bold text-xs"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          TAB 3: ADMISSIONS KANBAN PIPELINE
          ======================================================== */}
      {activeTab === 'admissions' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <AdmissionsKanban initialApplications={applications} />
        </div>
      )}

      {/* ========================================================
          TAB 4: MASTER COEXISTENCE TIMETABLE
          ======================================================== */}
      {activeTab === 'timetable' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <TimetableCalendar entries={timetableData.entries} conflictsDetected={timetableData.conflictsDetected} />
        </div>
      )}

      {/* ========================================================
          TAB 5: TUITION & FINTECH FINANCIAL LEDGER
          ======================================================== */}
      {activeTab === 'finance' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-black text-blue-950">Tuition, Coaching & Boarding Invoicing Ledger</h3>
              <p className="text-xs text-slate-500 font-medium">
                Integrated with Razorpay & Stripe. Automatic recurring billing and receipts.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                Gateway Status: Active (SSL 256-bit)
              </span>
            </div>
          </div>

          {/* Finance Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-slate-500 text-xs font-semibold">Total Term Revenue Invoiced</div>
              <div className="text-2xl font-black text-blue-950 mt-1">$245,000</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Term 2 (2026-2027)</div>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200">
              <div className="text-emerald-800 text-xs font-semibold">Collected via Online Gateway</div>
              <div className="text-2xl font-black text-emerald-950 mt-1">$218,500</div>
              <div className="text-[11px] text-emerald-700 font-bold mt-0.5">89% Collection Rate</div>
            </div>
            <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
              <div className="text-amber-800 text-xs font-semibold">Pending / Unsettled Balance</div>
              <div className="text-2xl font-black text-amber-950 mt-1">$26,500</div>
              <div className="text-[11px] text-amber-800 mt-0.5">4 Invoices Awaiting Payment</div>
            </div>
          </div>

          {/* Invoices Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase font-bold text-[10px] tracking-wider">
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Student Athlete</th>
                  <th className="py-3 px-4">Fee Breakdown</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-950">
                      {inv.id}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-black text-slate-900">{inv.student}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{inv.admissionNo}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate font-medium">
                      {inv.items}
                    </td>
                    <td className="py-3.5 px-4 font-black text-slate-900 text-sm">
                      ${inv.amount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {inv.dueDate}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          inv.status === 'Paid'
                            ? 'bg-blue-100 text-blue-900 border-blue-200'
                            : inv.status === 'Overdue'
                            ? 'bg-rose-100 text-rose-900 border-rose-300'
                            : 'bg-amber-100 text-amber-900 border-amber-300'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {inv.status !== 'Paid' ? (
                        <button
                          onClick={() => handleSendReminder(inv.id)}
                          className="px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs flex items-center gap-1.5 ml-auto shadow-xs"
                        >
                          <Send className="w-3 h-3 text-blue-200" />
                          <span>{reminderSent === inv.id ? 'Reminder Sent!' : 'Send Reminder'}</span>
                        </button>
                      ) : (
                        <span className="text-slate-400 font-semibold text-[11px]">Paid & Settled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 6: HOSTEL & GATE PASS SAFETY OVERSIGHT
          ======================================================== */}
      {activeTab === 'hostel' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-black text-blue-950">Residential Boarding & Dormitory Gate Pass Control</h3>
              <p className="text-xs text-slate-500 font-medium">
                Supervised by Head Warden Arthur Pendelton. 24-Hour roll-call and biometric curfew logs.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-blue-900 bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-200">
                184 / 200 Total Residents
              </span>
            </div>
          </div>

          {/* Dorm Wing Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="flex justify-between items-center font-bold text-xs text-slate-800">
                <span>Olympus Residence Hall (Boys Wing)</span>
                <span className="font-mono text-blue-950">96 / 100 Beds (96%)</span>
              </div>
              <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                <div className="bg-blue-900 h-2.5 rounded-full w-[96%]" />
              </div>
              <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                <span>Warden: Arthur Pendelton</span>
                <span>Curfew: 21:00 PM</span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <div className="flex justify-between items-center font-bold text-xs text-slate-800">
                <span>Athena Residence Hall (Girls Wing)</span>
                <span className="font-mono text-blue-950">88 / 100 Beds (88%)</span>
              </div>
              <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                <div className="bg-indigo-700 h-2.5 rounded-full w-[88%]" />
              </div>
              <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                <span>Warden: Clara Higgins</span>
                <span>Curfew: 21:00 PM</span>
              </div>
            </div>
          </div>

          {/* Active Tournament Outings & Passes Table */}
          <div className="space-y-3">
            <h4 className="text-sm font-black text-blue-950">Active Tournament Outing & Weekend Gate Passes</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase font-bold text-[10px] tracking-wider">
                    <th className="py-3 px-4">Pass ID</th>
                    <th className="py-3 px-4">Student Athlete</th>
                    <th className="py-3 px-4">Destination & Reason</th>
                    <th className="py-3 px-4">Time Window</th>
                    <th className="py-3 px-4">Parent Authorization</th>
                    <th className="py-3 px-4">Warden Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-950">PASS-AE-2026-088</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">Leo Jenkins (Grade 10)</td>
                    <td className="py-3.5 px-4 text-slate-600">USTA National Campus, Orlando, FL (ITF Invitational)</td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-700">Nov 27 · 06:00 to Nov 29 · 22:00</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-200">
                        Sarah Jenkins (Verified)
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                        Authorized for Departure
                      </span>
                    </td>
                  </tr>

                  <tr className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-950">PASS-AE-2026-042</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">Aria Sharma (Grade 11)</td>
                    <td className="py-3.5 px-4 text-slate-600">Olympic Aquatic Complex (National Time Trials)</td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-700">Dec 02 · 07:00 to Dec 04 · 20:00</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-200">
                        Karan Sharma (Verified)
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                        Authorized for Departure
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 7: SECURITY AUDIT & RBAC PERMISSIONS
          ======================================================== */}
      {activeTab === 'audit' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-black text-blue-950">Institutional Governance & RBAC Permission Matrix</h3>
              <p className="text-xs text-slate-500 font-medium">
                Immutable audit logs meeting FERPA, COPPA, and India DPDP Act 2023 compliance standards.
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
              Audit Logs: Immutable
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="font-bold text-slate-900 text-sm">Director Marcus Vance</div>
              <div className="text-slate-500 font-mono text-[11px]">admin@athleteed.com</div>
              <div className="mt-2 text-blue-950 font-bold bg-blue-100 px-2 py-0.5 rounded inline-block">
                Role: Super Administrator
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="font-bold text-slate-900 text-sm">Coach David Miller</div>
              <div className="text-slate-500 font-mono text-[11px]">coach@athleteed.com</div>
              <div className="mt-2 text-indigo-950 font-bold bg-indigo-100 px-2 py-0.5 rounded inline-block">
                Role: Head Coach (Tennis)
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="font-bold text-slate-900 text-sm">Dr. Maya Lin, PT</div>
              <div className="text-slate-500 font-mono text-[11px]">medical@athleteed.com</div>
              <div className="mt-2 text-amber-950 font-bold bg-amber-100 px-2 py-0.5 rounded inline-block">
                Role: Head of Sports Medicine
              </div>
            </div>
          </div>

          {/* RBAC Governance & User Approval Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-slate-500 font-semibold uppercase text-[10px]">Total Accounts</div>
              <div className="text-xl font-black text-blue-950 mt-1">{systemUsers.length}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-emerald-800 font-semibold uppercase text-[10px]">Approved Access</div>
              <div className="text-xl font-black text-emerald-950 mt-1">
                {systemUsers.filter(u => u.approvalStatus === 'approved' || (u.status === 'active' && u.approvalStatus !== 'pending')).length}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
              <div className="text-amber-800 font-semibold uppercase text-[10px]">Pending Approval</div>
              <div className="text-xl font-black text-amber-950 mt-1">
                {systemUsers.filter(u => u.approvalStatus === 'pending' || u.status === 'pending').length}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200">
              <div className="text-rose-800 font-semibold uppercase text-[10px]">Suspended / Locked</div>
              <div className="text-xl font-black text-rose-950 mt-1">
                {systemUsers.filter(u => u.approvalStatus === 'rejected' || u.status === 'suspended').length}
              </div>
            </div>
          </div>

          {/* Live RBAC User Accounts & Role Promotion Management */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <div className="bg-slate-50 px-4 py-3.5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-900" />
                  <h4 className="text-sm font-black text-blue-950 uppercase tracking-wide">
                    Institutional User Directory & Approval Console
                  </h4>
                </div>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  Admin Complete Access: Students and parents can only access dashboards once approved by Administrator.
                </p>
              </div>

              {/* Filters and Search */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {roleUpdateMsg && (
                  <span className="text-emerald-800 bg-emerald-100/80 px-2.5 py-1 rounded-lg font-bold border border-emerald-300 animate-in fade-in">
                    {roleUpdateMsg}
                  </span>
                )}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
                  <input
                    type="text"
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    placeholder="Search user or email..."
                    className="pl-8 pr-3 py-1 rounded-lg border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-900"
                  />
                </div>

                <select
                  value={userFilterStatus}
                  onChange={(e) => setUserFilterStatus(e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 bg-white"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending Review</option>
                  <option value="approved">Approved</option>
                  <option value="suspended">Suspended</option>
                </select>

                <button
                  onClick={fetchUsers}
                  disabled={loadingUsers}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold transition-colors flex items-center gap-1"
                >
                  <RefreshCw className={`w-3 h-3 ${loadingUsers ? 'animate-spin' : ''}`} />
                  <span>Sync</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">User Profile & UID</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Linked Student Dossier</th>
                    <th className="px-4 py-3">Approval Status</th>
                    <th className="px-4 py-3 text-right">Admin Authorization Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {systemUsers
                    .filter((u) => {
                      const matchesSearch =
                        !userSearchQuery ||
                        u.name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                        u.email.toLowerCase().includes(userSearchQuery.toLowerCase());

                      const isPending = u.approvalStatus === 'pending' || u.status === 'pending';
                      const isApproved = u.approvalStatus === 'approved' || (u.status === 'active' && u.approvalStatus !== 'pending');
                      const isSuspended = u.approvalStatus === 'rejected' || u.status === 'suspended';

                      if (userFilterStatus === 'pending') return matchesSearch && isPending;
                      if (userFilterStatus === 'approved') return matchesSearch && isApproved;
                      if (userFilterStatus === 'suspended') return matchesSearch && isSuspended;
                      return matchesSearch;
                    })
                    .map((u) => {
                      const roleBadgeColor = {
                        admin: 'bg-rose-100 text-rose-900 border-rose-200',
                        coach: 'bg-indigo-100 text-indigo-900 border-indigo-200',
                        medical: 'bg-amber-100 text-amber-900 border-amber-200',
                        parent: 'bg-emerald-100 text-emerald-900 border-emerald-200',
                        student: 'bg-blue-100 text-blue-900 border-blue-200',
                        teacher: 'bg-purple-100 text-purple-900 border-purple-200',
                        warden: 'bg-slate-100 text-slate-900 border-slate-200'
                      }[u.role] || 'bg-slate-100 text-slate-800 border-slate-200';

                      const isApproved = u.approvalStatus === 'approved' || (u.status === 'active' && u.approvalStatus !== 'pending');
                      const isPending = u.approvalStatus === 'pending' || u.status === 'pending';
                      const isSuspended = u.approvalStatus === 'rejected' || u.status === 'suspended';

                      return (
                        <tr key={u.id || u.uid} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-4 py-3">
                            <div className="font-bold text-slate-900">{u.name}</div>
                            <div className="text-[10px] text-slate-500 font-mono">{u.email}</div>
                            <div className="text-[9px] text-slate-400 font-mono mt-0.5">{u.uid || u.id}</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-col gap-1 items-start">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider border ${roleBadgeColor}`}>
                                {u.role}
                              </span>
                              {u.role !== 'admin' && (
                                <select
                                  defaultValue={u.role}
                                  onChange={(e) => handleRoleChange(u.id || u.uid, e.target.value)}
                                  className="text-[10px] px-1.5 py-0.5 rounded border border-slate-200 bg-white font-semibold text-slate-600 focus:outline-none"
                                >
                                  <option value="student">Student</option>
                                  <option value="parent">Parent</option>
                                  <option value="coach">Coach</option>
                                  <option value="teacher">Teacher</option>
                                  <option value="medical">Medical</option>
                                  <option value="warden">Warden</option>
                                  <option value="admin">Admin</option>
                                </select>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {u.role === 'student' || u.role === 'parent' ? (
                              <div className="space-y-1">
                                <span className="inline-block text-[11px] font-semibold text-slate-800 font-mono bg-slate-100 px-2 py-0.5 rounded">
                                  {u.studentId ? `Student ID: ${u.studentId}` : 'Unassigned / Pending Placement'}
                                </span>
                                <div className="text-[10px] text-slate-400">
                                  {u.studentId ? 'Scoped to this dossier' : 'Pending student linking'}
                                </div>
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400 italic">Faculty / Academy Wide</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {isApproved && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                <span>Approved · Active</span>
                              </span>
                            )}
                            {isPending && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                                <span>Pending Approval</span>
                              </span>
                            )}
                            {isSuspended && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-100 text-rose-900 border border-rose-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
                                <span>Suspended</span>
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Approve Button */}
                              {isPending && (
                                <>
                                  <button
                                    onClick={() => handleApprovalChange(u.id || u.uid, 'approved', 'active', u.studentId || null)}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[11px] transition-colors shadow-xs flex items-center gap-1"
                                    title="Grant Dashboard Access"
                                  >
                                    <Check className="w-3 h-3" />
                                    <span>Approve</span>
                                  </button>
                                  <button
                                    onClick={() => handleApprovalChange(u.id || u.uid, 'rejected', 'suspended')}
                                    className="px-2 py-1 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 font-bold text-[11px] transition-colors"
                                    title="Reject Registration"
                                  >
                                    <span>Reject</span>
                                  </button>
                                </>
                              )}

                              {/* Suspend Button */}
                              {isApproved && u.role !== 'admin' && (
                                <button
                                  onClick={() => handleApprovalChange(u.id || u.uid, 'rejected', 'suspended')}
                                  className="px-2.5 py-1 rounded-lg border border-slate-300 hover:border-rose-300 hover:bg-rose-50 text-slate-600 hover:text-rose-700 font-semibold text-[11px] transition-colors"
                                  title="Lock Account Access"
                                >
                                  <span>Suspend</span>
                                </button>
                              )}

                              {/* Re-Approve Button */}
                              {isSuspended && (
                                <button
                                  onClick={() => handleApprovalChange(u.id || u.uid, 'approved', 'active')}
                                  className="px-2.5 py-1 rounded-lg bg-blue-900 hover:bg-blue-950 text-white font-bold text-[11px] transition-colors"
                                  title="Re-activate Account"
                                >
                                  <span>Re-Approve</span>
                                </button>
                              )}

                              {u.role === 'admin' && (
                                <span className="text-[10px] text-slate-400 font-mono">SuperAdmin · Locked</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
            <div className="font-bold text-slate-900">Compliance & Security Checkpoints</div>
            <ul className="space-y-1 text-slate-600 font-medium list-disc pl-5">
              <li>All medical condition diagnoses are strictly restricted to clinical medical personnel and parent view.</li>
              <li>Coaches receive operational capacity load caps only (no confidential clinical diagnoses exposed).</li>
              <li>Every off-campus boarding student departure requires cryptographically verified parent sign-off.</li>
              <li>Tuition invoices and payments are processed via end-to-end tokenized PCI-DSS compliant gateways.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
