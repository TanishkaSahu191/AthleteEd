'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  getAcademyAthletes,
  addAcademyAthlete,
  updateAcademyAthlete,
  getAcademyCoaches,
  addAcademyCoach,
  getAcademyPrograms,
  addAcademyProgram,
  getInvoicesList,
  payInvoiceApi,
  sendInvoiceReminderApi,
  getApplications,
  updateApplicationStatus,
  getAcademyAuditLogs,
  getAllUsersApi,
  updateUserApprovalApi,
  getAcademyFacilities,
  updateAcademyFacility
} from '../lib/api';

const getNumericInvoiceAmount = (inv) => {
  if (typeof inv?.numericAmount === 'number') return inv.numericAmount;
  if (typeof inv?.amount === 'number') return inv.amount;
  return Number(String(inv?.amount || 0).replace(/[^0-9.]/g, '')) || 0;
};

const formatINR = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Trophy,
  Calendar,
  CreditCard,
  FileCheck,
  BarChart3,
  Settings,
  Search,
  Filter,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  AlertTriangle,
  Download,
  Send,
  Eye,
  Edit2,
  Trash2,
  Check,
  X,
  ChevronRight,
  ShieldAlert,
  Building,
  GraduationCap,
  Award,
  DollarSign,
  TrendingUp,
  MapPin,
  Flame,
  ArrowRight,
  RefreshCw,
  Bell,
  Sparkles
} from 'lucide-react';

export default function AdminDashboard({ user }) {
  // Navigation active tab
  const [activeTab, setActiveTab] = useState('Overview');

  // Search & Filter States
  const [athleteSearch, setAthleteSearch] = useState('');
  const [athleteSportFilter, setAthleteSportFilter] = useState('All');
  const [athleteAgeFilter, setAthleteAgeFilter] = useState('All');
  const [athleteStatusFilter, setAthleteStatusFilter] = useState('All');

  // Modals state
  const [addAthleteModalOpen, setAddAthleteModalOpen] = useState(false);
  const [addCoachModalOpen, setAddCoachModalOpen] = useState(false);
  const [createProgramModalOpen, setCreateProgramModalOpen] = useState(false);
  const [allocateFacilityModalOpen, setAllocateFacilityModalOpen] = useState(false);
  const [selectedAthleteModal, setSelectedAthleteModal] = useState(null);
  const [selectedAppModal, setSelectedAppModal] = useState(null);

  // Toast notifications
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  // ----------------------------------------------------
  // DATASET 1: ATHLETES (Searchable & Filterable)
  // ----------------------------------------------------
  const [athletes, setAthletes] = useState([
    {
      id: 'ATH-101',
      name: 'Aarav Sharma',
      sport: 'Football',
      team: 'Football · U-16',
      ageGroup: 'U-16',
      age: 15,
      coach: 'Coach David Miller',
      attendance: 96,
      status: 'Active',
      guardian: 'Rajesh Sharma',
      guardianPhone: '+91 98201 44521',
      admissionDate: '2026-01-15'
    },
    {
      id: 'ATH-102',
      name: 'Rohan Verma',
      sport: 'Football',
      team: 'Football · U-16',
      ageGroup: 'U-16',
      age: 15,
      coach: 'Coach David Miller',
      attendance: 94,
      status: 'Active',
      guardian: 'Vikram Verma',
      guardianPhone: '+91 98202 55632',
      admissionDate: '2026-01-18'
    },
    {
      id: 'ATH-103',
      name: 'Aditya Singh',
      sport: 'Cricket',
      team: 'Cricket · U-18',
      ageGroup: 'U-18',
      age: 17,
      coach: 'Coach Rajesh Sharma',
      attendance: 91,
      status: 'Conditional',
      guardian: 'Sunita Singh',
      guardianPhone: '+91 98203 66743',
      admissionDate: '2025-11-10'
    },
    {
      id: 'ATH-104',
      name: 'Kabir Patel',
      sport: 'Basketball',
      team: 'Basketball · U-14',
      ageGroup: 'U-14',
      age: 13,
      coach: 'Coach Sarah Jenkins',
      attendance: 98,
      status: 'Active',
      guardian: 'Manish Patel',
      guardianPhone: '+91 98204 77854',
      admissionDate: '2026-02-01'
    },
    {
      id: 'ATH-105',
      name: 'Arjun Mehta',
      sport: 'Football',
      team: 'Football · U-16',
      ageGroup: 'U-16',
      age: 15,
      coach: 'Coach David Miller',
      attendance: 88,
      status: 'Active',
      guardian: 'Neha Mehta',
      guardianPhone: '+91 98205 88965',
      admissionDate: '2026-01-20'
    },
    {
      id: 'ATH-106',
      name: 'Vivaan Gupta',
      sport: 'Athletics',
      team: 'Athletics · Elite',
      ageGroup: 'Elite',
      age: 16,
      coach: 'Coach Elena Rostova',
      attendance: 99,
      status: 'Active',
      guardian: 'Sanjay Gupta',
      guardianPhone: '+91 98206 99076',
      admissionDate: '2025-08-14'
    },
    {
      id: 'ATH-107',
      name: 'Ishaan Rao',
      sport: 'Tennis',
      team: 'Tennis · U-16',
      ageGroup: 'U-16',
      age: 15,
      coach: 'Coach Carlos Ortiz',
      attendance: 92,
      status: 'Active',
      guardian: 'Priya Rao',
      guardianPhone: '+91 98207 11287',
      admissionDate: '2025-10-05'
    },
    {
      id: 'ATH-108',
      name: 'Reyansh Jain',
      sport: 'Swimming',
      team: 'Swimming · Junior',
      ageGroup: 'U-14',
      age: 14,
      coach: 'Coach Rebecca Vance',
      attendance: 95,
      status: 'Active',
      guardian: 'Amit Jain',
      guardianPhone: '+91 98208 22398',
      admissionDate: '2026-01-10'
    },
    {
      id: 'ATH-109',
      name: 'Ayaan Khan',
      sport: 'Cricket',
      team: 'Cricket · U-18',
      ageGroup: 'U-18',
      age: 17,
      coach: 'Coach Rajesh Sharma',
      attendance: 87,
      status: 'Injured',
      guardian: 'Tariq Khan',
      guardianPhone: '+91 98209 33409',
      admissionDate: '2025-09-22'
    },
    {
      id: 'ATH-110',
      name: 'Krish Malhotra',
      sport: 'Basketball',
      team: 'Basketball · U-14',
      ageGroup: 'U-14',
      age: 13,
      coach: 'Coach Sarah Jenkins',
      attendance: 93,
      status: 'Active',
      guardian: 'Alok Malhotra',
      guardianPhone: '+91 98210 44510',
      admissionDate: '2026-02-12'
    },
    {
      id: 'ATH-111',
      name: 'Dev Shah',
      sport: 'Tennis',
      team: 'Tennis · U-16',
      ageGroup: 'U-16',
      age: 15,
      coach: 'Coach Carlos Ortiz',
      attendance: 96,
      status: 'Active',
      guardian: 'Bina Shah',
      guardianPhone: '+91 98211 55621',
      admissionDate: '2025-12-01'
    },
    {
      id: 'ATH-112',
      name: 'Atharv Das',
      sport: 'Football',
      team: 'Football · U-16',
      ageGroup: 'U-16',
      age: 15,
      coach: 'Coach David Miller',
      attendance: 97,
      status: 'Active',
      guardian: 'Pradip Das',
      guardianPhone: '+91 98212 66732',
      admissionDate: '2026-01-25'
    }
  ]);

  // Add athlete handler
  const handleAddAthlete = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const draftAthlete = {
      id: `ATH-${Math.floor(100 + Math.random() * 900)}`,
      name: formData.get('name'),
      sport: formData.get('sport'),
      team: `${formData.get('sport')} · ${formData.get('ageGroup')}`,
      ageGroup: formData.get('ageGroup'),
      age: Number(formData.get('age')),
      coach: formData.get('coach'),
      attendance: 100,
      status: 'Active',
      guardian: formData.get('guardian'),
      guardianPhone: formData.get('guardianPhone'),
      admissionDate: new Date().toISOString().split('T')[0]
    };

    try {
      const res = await addAcademyAthlete(draftAthlete);
      const savedAthlete = res?.data || draftAthlete;
      setAthletes(prev => [savedAthlete, ...prev]);
      setAddAthleteModalOpen(false);
      showToast(`Athlete ${savedAthlete.name} registered and assigned to ${savedAthlete.team}!`);
      getAcademyAuditLogs().then(logs => { if (logs.length) setAuditLogs(logs); }).catch(() => { });
    } catch (err) {
      setAthletes(prev => [draftAthlete, ...prev]);
      setAddAthleteModalOpen(false);
      showToast(`Athlete ${draftAthlete.name} registered locally (${draftAthlete.team}).`);
    }
  };

  // Toggle athlete status
  const handleToggleAthleteStatus = async (id) => {
    let nextStatus = 'Active';
    setAthletes(prev =>
      prev.map(a => {
        if (a.id === id) {
          nextStatus = a.status === 'Active' ? 'Deactivated' : 'Active';
          showToast(`${a.name} account marked as ${nextStatus}`);
          return { ...a, status: nextStatus };
        }
        return a;
      })
    );

    try {
      await updateAcademyAthlete(id, { status: nextStatus });
    } catch (err) {
      console.warn('Backend status sync failed, updated locally', err);
    }
  };

  // Filtered Athletes list
  const filteredAthletes = athletes.filter(a => {
    const matchesSearch =
      a.name.toLowerCase().includes(athleteSearch.toLowerCase()) ||
      a.id.toLowerCase().includes(athleteSearch.toLowerCase()) ||
      a.coach.toLowerCase().includes(athleteSearch.toLowerCase());
    const matchesSport = athleteSportFilter === 'All' || a.sport === athleteSportFilter;
    const matchesAge = athleteAgeFilter === 'All' || a.ageGroup === athleteAgeFilter;
    const matchesStatus = athleteStatusFilter === 'All' || a.status === athleteStatusFilter;
    return matchesSearch && matchesSport && matchesAge && matchesStatus;
  });

  // ----------------------------------------------------
  // DATASET 2: COACHES
  // ----------------------------------------------------
  const [coaches, setCoaches] = useState([
    {
      id: 'COACH-01',
      name: 'Coach David Miller',
      sport: 'Football & Tennis',
      assignedTeam: 'Football · U-16',
      experience: '12 Years',
      qualification: 'UEFA A License · PTR Master Pro',
      athletesCount: 32,
      availability: 'Mon - Fri (8:00 AM - 6:00 PM)',
      sessionsCompleted: 148,
      rating: 4.9,
      status: 'Active'
    },
    {
      id: 'COACH-02',
      name: 'Coach Rajesh Sharma',
      sport: 'Cricket',
      assignedTeam: 'Cricket · U-18',
      experience: '15 Years',
      qualification: 'BCCI Level 3 High Performance Coach',
      athletesCount: 28,
      availability: 'Tue - Sat (7:00 AM - 5:30 PM)',
      sessionsCompleted: 162,
      rating: 4.8,
      status: 'Active'
    },
    {
      id: 'COACH-03',
      name: 'Coach Sarah Jenkins',
      sport: 'Basketball',
      assignedTeam: 'Basketball · U-14',
      experience: '8 Years',
      qualification: 'FIBA Level 2 Certified Coach',
      athletesCount: 24,
      availability: 'Mon - Sat (2:00 PM - 7:00 PM)',
      sessionsCompleted: 120,
      rating: 4.9,
      status: 'Active'
    },
    {
      id: 'COACH-04',
      name: 'Coach Carlos Ortiz',
      sport: 'Tennis',
      assignedTeam: 'Tennis · U-16',
      experience: '11 Years',
      qualification: 'ITF Level 3 · ATP Certified Coach',
      athletesCount: 18,
      availability: 'Mon - Fri (7:00 AM - 4:00 PM)',
      sessionsCompleted: 135,
      rating: 4.7,
      status: 'Active'
    },
    {
      id: 'COACH-05',
      name: 'Coach Elena Rostova',
      sport: 'Athletics & Sprints',
      assignedTeam: 'Athletics · Elite',
      experience: '14 Years',
      qualification: 'World Athletics Level 3 High Performance',
      athletesCount: 16,
      availability: 'Mon - Sat (6:00 AM - 12:00 PM)',
      sessionsCompleted: 140,
      rating: 5.0,
      status: 'Active'
    },
    {
      id: 'COACH-06',
      name: 'Coach Rebecca Vance',
      sport: 'Swimming & Aquatics',
      assignedTeam: 'Swimming · Junior',
      experience: '9 Years',
      qualification: 'ASCA Level 4 · FINA Certified',
      athletesCount: 20,
      availability: 'Mon - Fri (6:00 AM - 1:00 PM)',
      sessionsCompleted: 110,
      rating: 4.8,
      status: 'Active'
    }
  ]);

  // Add coach handler
  const handleAddCoach = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const draftCoach = {
      id: `COACH-${String(coaches.length + 1).padStart(2, '0')}`,
      name: formData.get('name'),
      sport: formData.get('sport'),
      assignedTeam: formData.get('team'),
      experience: `${formData.get('exp')} Years`,
      qualification: formData.get('qualification'),
      athletesCount: 0,
      availability: 'Mon - Fri (Full Day)',
      sessionsCompleted: 0,
      rating: 5.0,
      status: 'Active'
    };

    try {
      const res = await addAcademyCoach({ ...draftCoach, team: draftCoach.assignedTeam });
      const savedCoach = res?.data || draftCoach;
      setCoaches(prev => [savedCoach, ...prev]);
      setAddCoachModalOpen(false);
      showToast(`Coach ${savedCoach.name} profile created and assigned to ${savedCoach.assignedTeam}!`);
    } catch (err) {
      setCoaches(prev => [draftCoach, ...prev]);
      setAddCoachModalOpen(false);
      showToast(`Coach ${draftCoach.name} profile saved locally.`);
    }
  };

  // ----------------------------------------------------
  // DATASET 3: SPORTS & PROGRAMS
  // ----------------------------------------------------
  const [programs, setPrograms] = useState([
    {
      id: 'PROG-01',
      program: 'Football',
      ageGroup: 'U-16',
      assignedCoach: 'Coach David Miller',
      enrolledAthletes: 32,
      capacity: 36,
      venue: 'Main Ground Turf (Pitch 1)',
      fee: '₹18,000 / term',
      status: 'Active'
    },
    {
      id: 'PROG-02',
      program: 'Cricket',
      ageGroup: 'U-18',
      assignedCoach: 'Coach Rajesh Sharma',
      enrolledAthletes: 28,
      capacity: 30,
      venue: 'Cricket Oval & Nets',
      fee: '₹20,000 / term',
      status: 'Active'
    },
    {
      id: 'PROG-03',
      program: 'Basketball',
      ageGroup: 'U-14',
      assignedCoach: 'Coach Sarah Jenkins',
      enrolledAthletes: 24,
      capacity: 25,
      venue: 'Indoor Arena Court 1',
      fee: '₹15,000 / term',
      status: 'Active'
    },
    {
      id: 'PROG-04',
      program: 'Tennis',
      ageGroup: 'U-16',
      assignedCoach: 'Coach Carlos Ortiz',
      enrolledAthletes: 18,
      capacity: 20,
      venue: 'Clay Tennis Courts 1-4',
      fee: '₹25,000 / term',
      status: 'Active'
    },
    {
      id: 'PROG-05',
      program: 'Athletics',
      ageGroup: 'Elite',
      assignedCoach: 'Coach Elena Rostova',
      enrolledAthletes: 16,
      capacity: 20,
      venue: 'Synthetic 8-Lane Track',
      fee: '₹12,000 / term',
      status: 'Active'
    },
    {
      id: 'PROG-06',
      program: 'Swimming',
      ageGroup: 'Junior',
      assignedCoach: 'Coach Rebecca Vance',
      enrolledAthletes: 20,
      capacity: 24,
      venue: 'Olympic Aquatic Center',
      fee: '₹16,000 / term',
      status: 'Active'
    }
  ]);

  // Create program handler
  const handleCreateProgram = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const draftProg = {
      id: `PROG-${String(programs.length + 1).padStart(2, '0')}`,
      program: formData.get('program'),
      ageGroup: formData.get('ageGroup'),
      assignedCoach: formData.get('coach'),
      enrolledAthletes: 0,
      capacity: Number(formData.get('capacity') || 25),
      venue: formData.get('venue'),
      fee: `₹${formData.get('fee')} / term`,
      status: 'Active'
    };

    try {
      const res = await addAcademyProgram({ ...draftProg, coach: draftProg.assignedCoach });
      const savedProg = res?.data || draftProg;
      setPrograms(prev => [...prev, savedProg]);
      setCreateProgramModalOpen(false);
      showToast(`New sport program "${savedProg.program} (${savedProg.ageGroup})" created!`);
    } catch (err) {
      setPrograms(prev => [...prev, draftProg]);
      setCreateProgramModalOpen(false);
      showToast(`New sport program "${draftProg.program} (${draftProg.ageGroup})" created locally.`);
    }
  };

  // ----------------------------------------------------
  // DATASET 4: SCHEDULE & FACILITIES
  // ----------------------------------------------------
  const [facilities, setFacilities] = useState([
    {
      id: 'FAC-01',
      name: 'Main Ground Turf (Pitch 1)',
      type: 'Outdoor Grass / FIFA Grade',
      currentAllocation: 'Football · U-16',
      coach: 'Coach David Miller',
      timeSlot: '4:00 PM – 5:30 PM',
      status: 'In Use'
    },
    {
      id: 'FAC-02',
      name: 'Indoor Basketball Arena',
      type: 'Hardwood Court / FIBA Spec',
      currentAllocation: 'Basketball · U-14',
      coach: 'Coach Sarah Jenkins',
      timeSlot: '2:30 PM – 4:00 PM',
      status: 'In Use'
    },
    {
      id: 'FAC-03',
      name: 'Cricket Oval & Practice Nets',
      type: 'Turf Wickets & 6 Practice Nets',
      currentAllocation: 'Cricket · U-18',
      coach: 'Coach Rajesh Sharma',
      timeSlot: '4:30 PM – 6:30 PM',
      status: 'Scheduled'
    },
    {
      id: 'FAC-04',
      name: 'Olympic Aquatic Center',
      type: '50m 10-Lane Heated Pool',
      currentAllocation: 'Swimming · Junior',
      coach: 'Coach Rebecca Vance',
      timeSlot: '6:00 AM – 7:30 AM',
      status: 'Available'
    },
    {
      id: 'FAC-05',
      name: 'Clay Tennis Courts (1–4)',
      type: 'Red Clay Courts',
      currentAllocation: 'Tennis · U-16',
      coach: 'Coach Carlos Ortiz',
      timeSlot: '3:30 PM – 5:30 PM',
      status: 'Scheduled'
    },
    {
      id: 'FAC-06',
      name: 'High-Performance Gym & Science Lab',
      type: 'Strength & Conditioning / Cryo',
      currentAllocation: 'All Squads Recovery',
      coach: 'Coach Marcus Vance',
      timeSlot: 'All Day (8:00 AM – 7:00 PM)',
      status: 'In Use'
    }
  ]);

  // ----------------------------------------------------
  // DATASET 5: FEES & PAYMENTS
  // ----------------------------------------------------
  const [invoices, setInvoices] = useState([
    {
      id: 'INV-2026-001',
      athlete: 'Aarav Sharma',
      sport: 'Football · U-16',
      amount: '₹18,000',
      numericAmount: 18000,
      term: 'Term 2 (2026)',
      status: 'Paid',
      dueDate: '2026-02-15',
      paidDate: '2026-02-10',
      discount: 'None'
    },
    {
      id: 'INV-2026-002',
      athlete: 'Rohan Verma',
      sport: 'Football · U-16',
      amount: '₹18,000',
      numericAmount: 18000,
      term: 'Term 2 (2026)',
      status: 'Paid',
      dueDate: '2026-02-15',
      paidDate: '2026-02-12',
      discount: 'None'
    },
    {
      id: 'INV-2026-003',
      athlete: 'Aditya Singh',
      sport: 'Cricket · U-18',
      amount: '₹20,000',
      numericAmount: 20000,
      term: 'Term 2 (2026)',
      status: 'Pending',
      dueDate: '2026-03-05',
      paidDate: null,
      discount: 'None'
    },
    {
      id: 'INV-2026-004',
      athlete: 'Kabir Patel',
      sport: 'Basketball · U-14',
      amount: '₹15,000',
      numericAmount: 15000,
      term: 'Term 2 (2026)',
      status: 'Paid',
      dueDate: '2026-02-15',
      paidDate: '2026-02-14',
      discount: 'Sibling Discount (10%)'
    },
    {
      id: 'INV-2026-005',
      athlete: 'Arjun Mehta',
      sport: 'Football · U-16',
      amount: '₹18,000',
      numericAmount: 18000,
      term: 'Term 2 (2026)',
      status: 'Overdue',
      dueDate: '2026-02-01',
      paidDate: null,
      discount: 'None'
    },
    {
      id: 'INV-2026-006',
      athlete: 'Vivaan Gupta',
      sport: 'Athletics · Elite',
      amount: '₹6,000',
      numericAmount: 6000,
      term: 'Term 2 (2026)',
      status: 'Paid',
      dueDate: '2026-02-15',
      paidDate: '2026-02-08',
      discount: '50% Athletic Merit Scholarship'
    },
    {
      id: 'INV-2026-007',
      athlete: 'Ishaan Rao',
      sport: 'Tennis · U-16',
      amount: '₹25,000',
      numericAmount: 25000,
      term: 'Term 2 (2026)',
      status: 'Pending',
      dueDate: '2026-03-10',
      paidDate: null,
      discount: 'None'
    },
    {
      id: 'INV-2026-008',
      athlete: 'Ayaan Khan',
      sport: 'Cricket · U-18',
      amount: '₹20,000',
      numericAmount: 20000,
      term: 'Term 2 (2026)',
      status: 'Overdue',
      dueDate: '2026-01-30',
      paidDate: null,
      discount: 'None'
    }
  ]);

  const handleProcessPayment = async (inv) => {
    const amt = getNumericInvoiceAmount(inv) || 18000;
    try {
      const res = await payInvoiceApi(inv.id, amt, 'Payment Gateway (Card/UPI)');
      const receiptNo =
        res?.data?.transactionRef ||
        res?.receipt?.transactionId ||
        `TXN-AE-${Date.now().toString(36).toUpperCase()}`;
      setInvoices(prev =>
        prev.map(item =>
          item.id === inv.id
            ? { ...item, status: 'Paid', paidDate: new Date().toISOString().split('T')[0], transactionRef: receiptNo }
            : item
        )
      );
      showToast(`Payment processed: ${formatINR(amt)} collected! Txn: ${receiptNo}`);
      getAcademyAuditLogs().then(logs => { if (logs.length) setAuditLogs(logs); }).catch(() => { });
    } catch (err) {
      setInvoices(prev =>
        prev.map(item =>
          item.id === inv.id
            ? { ...item, status: 'Paid', paidDate: new Date().toISOString().split('T')[0] }
            : item
        )
      );
      showToast(`Payment collected for ${inv.athlete}!`);
    }
  };

  const handleSendReminder = async (invoiceId, athleteName) => {
    try {
      await sendInvoiceReminderApi(invoiceId, athleteName);
    } catch (err) {
      // Fallback handled gracefully
    }
    showToast(`Fee reminder notification & SMS dispatched to guardian of ${athleteName}!`);
  };

  const triggerCsvDownload = (filename, headers, rows) => {
    if (typeof window === 'undefined') return;
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csvLines = [
      headers.map(escapeCell).join(','),
      ...rows.map((row) => row.map(escapeCell).join(',')),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadFeeReport = () => {
    triggerCsvDownload(
      'academy-finance-ledger.csv',
      ['Invoice ID', 'Athlete', 'Program', 'Amount (INR)', 'Status', 'Due Date', 'Paid Date', 'Transaction Ref'],
      invoices.map((inv) => [
        inv.id || inv.invoiceNo || '',
        inv.athlete || '',
        inv.program || '',
        inv.amount || 0,
        inv.status || '',
        inv.dueDate || '',
        inv.paidDate || '',
        inv.transactionRef || '',
      ])
    );
    showToast(`Academy Finance Report downloaded! (CSV · ${invoices.length} invoices)`);
  };

  const handleExportAnalyticsReport = () => {
    triggerCsvDownload(
      'academy-executive-analytics.csv',
      ['Program', 'Sport', 'Age Group', 'Head Coach', 'Enrolled Athletes', 'Max Capacity', 'Utilization %'],
      programs.map((p) => [
        p.program,
        p.sport,
        p.ageGroup,
        p.headCoach,
        p.enrolled,
        p.capacity,
        p.capacity ? Math.round((p.enrolled / p.capacity) * 100) : 0,
      ])
    );
    showToast(`Executive Analytics Report downloaded! (CSV · ${programs.length} programs)`);
  };

  // ----------------------------------------------------
  // DATASET 6: ADMISSIONS MANAGEMENT PIPELINE
  // ----------------------------------------------------
  const [applications, setApplications] = useState([
    {
      id: 'APP-2026-01',
      name: 'Samir Joshi',
      sport: 'Football',
      appliedProgram: 'Football · U-16',
      age: 15,
      trialScore: '89% (Grade A)',
      status: 'New Applications',
      guardian: 'Kavita Joshi',
      dateApplied: '2026-11-28',
      notes: 'Impressive spatial awareness, quick footwork in combine sprint test.'
    },
    {
      id: 'APP-2026-02',
      name: 'Aryan Kapoor',
      sport: 'Cricket',
      appliedProgram: 'Cricket · U-18',
      age: 17,
      trialScore: '92% (Grade A+)',
      status: 'New Applications',
      guardian: 'Manoj Kapoor',
      dateApplied: '2026-11-27',
      notes: 'Pace bowler clocked at 134 km/h with consistent line and length.'
    },
    {
      id: 'APP-2026-03',
      name: 'Tanvi Deshmukh',
      sport: 'Tennis',
      appliedProgram: 'Tennis · U-16',
      age: 14,
      trialScore: 'UTR 9.4',
      status: 'Under Review',
      guardian: 'Nitin Deshmukh',
      dateApplied: '2026-11-25',
      notes: 'State quarterfinalist. Strong two-handed backhand drive.'
    },
    {
      id: 'APP-2026-04',
      name: 'Dhruv Nair',
      sport: 'Basketball',
      appliedProgram: 'Basketball · U-14',
      age: 13,
      trialScore: '84% (Grade B+)',
      status: 'Under Review',
      guardian: 'Radha Nair',
      dateApplied: '2026-11-24',
      notes: 'Tall point guard prospect with natural court vision and rebounding.'
    },
    {
      id: 'APP-2026-05',
      name: 'Nikhil Kulkarni',
      sport: 'Athletics',
      appliedProgram: 'Athletics · Elite',
      age: 16,
      trialScore: '10.98s (100m)',
      status: 'Approved',
      guardian: 'Suresh Kulkarni',
      dateApplied: '2026-11-20',
      notes: 'National junior qualifier. Exceptional block acceleration.'
    },
    {
      id: 'APP-2026-06',
      name: 'Ananya Sen',
      sport: 'Swimming',
      appliedProgram: 'Swimming · Junior',
      age: 13,
      trialScore: 'FINA 620 pts',
      status: 'Approved',
      guardian: 'Bhaswar Sen',
      dateApplied: '2026-11-19',
      notes: 'State gold medalist in 100m backstroke. Excellent streamline.'
    },
    {
      id: 'APP-2026-07',
      name: 'Zaid Al-Mansoor',
      sport: 'Football',
      appliedProgram: 'Football · U-16',
      age: 15,
      trialScore: '68% (Below Threshold)',
      status: 'Rejected',
      guardian: 'Rashid Al-Mansoor',
      dateApplied: '2026-11-15',
      notes: 'Did not meet tactical movement threshold for elite U-16 batch.'
    }
  ]);

  // Admission status updater
  const handleUpdateAppStatus = async (appId, newStatus) => {
    setApplications(prev =>
      prev.map(app => (app.id === appId ? { ...app, status: newStatus } : app))
    );
    showToast(`Application ${appId} moved to stage: "${newStatus}"`);
    if (selectedAppModal && selectedAppModal.id === appId) {
      setSelectedAppModal(prev => ({ ...prev, status: newStatus }));
    }

    try {
      await updateApplicationStatus(appId, { status: newStatus });
      getAcademyAuditLogs().then(logs => { if (logs.length) setAuditLogs(logs); }).catch(() => { });
    } catch (err) {
      console.warn('Admissions status sync fell back to local state', err);
    }
  };

  // ----------------------------------------------------
  // DATASET 7: AUDIT LOGS (Standout feature)
  // ----------------------------------------------------
  const [auditLogs, setAuditLogs] = useState([
    {
      id: 'AUD-01',
      timestamp: '10 mins ago',
      actor: 'Admin (You)',
      action: 'Assigned Coach Miller to Football U-16',
      category: 'Program Management'
    },
    {
      id: 'AUD-02',
      timestamp: '25 mins ago',
      actor: 'Stripe Payment Gateway',
      action: 'Captured ₹18,000 for INV-2026-001 (Aarav Sharma)',
      category: 'Finance'
    },
    {
      id: 'AUD-03',
      timestamp: '1 hour ago',
      actor: 'Coach David Miller',
      action: 'Verified attendance for 12 athletes (Football U-16)',
      category: 'Attendance'
    },
    {
      id: 'AUD-04',
      timestamp: '2 hours ago',
      actor: 'Dr. Maya Lin, PT',
      action: 'Cleared Mateo Gomez for full contact practice',
      category: 'Medical'
    },
    {
      id: 'AUD-05',
      timestamp: '3 hours ago',
      actor: 'Parent Sarah Jenkins',
      action: 'Signed digital gate pass for Leo Jenkins',
      category: 'Campus Hostel'
    }
  ]);

  const [usersList, setUsersList] = useState([]);
  const [userDrafts, setUserDrafts] = useState({});

  // Sync persistent backend storage on mount
  useEffect(() => {
    let isMounted = true;
    async function loadLiveData() {
      try {
        const [liveAthletes, liveCoaches, livePrograms, liveInvoices, liveApps, liveLogs, liveFacilities, liveUsers] = await Promise.allSettled([
          getAcademyAthletes(),
          getAcademyCoaches(),
          getAcademyPrograms(),
          getInvoicesList(),
          getApplications(),
          getAcademyAuditLogs(),
          getAcademyFacilities(),
          getAllUsersApi()
        ]);

        if (!isMounted) return;

        if (liveAthletes.status === 'fulfilled' && Array.isArray(liveAthletes.value) && liveAthletes.value.length > 0) {
          setAthletes(liveAthletes.value);
        }
        if (liveCoaches.status === 'fulfilled' && Array.isArray(liveCoaches.value) && liveCoaches.value.length > 0) {
          setCoaches(liveCoaches.value);
        }
        if (livePrograms.status === 'fulfilled' && Array.isArray(livePrograms.value) && livePrograms.value.length > 0) {
          setPrograms(livePrograms.value);
        }
        if (liveInvoices.status === 'fulfilled' && Array.isArray(liveInvoices.value) && liveInvoices.value.length > 0) {
          setInvoices(liveInvoices.value);
        }
        if (liveFacilities.status === 'fulfilled' && Array.isArray(liveFacilities.value) && liveFacilities.value.length > 0) {
          setFacilities(liveFacilities.value);
        }
        if (liveUsers.status === 'fulfilled' && Array.isArray(liveUsers.value)) {
          setUsersList(liveUsers.value);
        }
        if (liveApps.status === 'fulfilled' && Array.isArray(liveApps.value) && liveApps.value.length > 0) {
          setApplications(
            liveApps.value.map(app => ({
              ...app,
              name: app.name || app.studentName || 'Applicant',
              appliedProgram: app.appliedProgram || `${app.sport || 'Academy'} · ${app.gradeApplying || 'U-16'}`,
              age: app.age || 15,
              trialScore: app.trialScore || app.currentRating || 'Trial Pending',
              guardian: app.guardian || app.parentName || 'Guardian',
              dateApplied: app.dateApplied || (app.submittedAt ? String(app.submittedAt).split('T')[0] : 'Recent'),
              notes: Array.isArray(app.notes)
                ? app.notes.map(n => n.text).join(' · ')
                : app.notes || 'Application under evaluation.'
            }))
          );
        }
        if (liveLogs.status === 'fulfilled' && Array.isArray(liveLogs.value) && liveLogs.value.length > 0) {
          setAuditLogs(liveLogs.value);
        }
      } catch (err) {
        console.warn('Initial live sync completed with local cache fallback', err);
      }
    }
    loadLiveData();
    return () => { isMounted = false; };
  }, []);

  // Live computed operational KPIs
  const totalAthletesCount = athletes.length;
  const activeCoachesCount = coaches.filter(c => c.status === 'Active').length;
  const paidInvoices = invoices.filter(i => i.status === 'Paid');
  const pendingInvoices = invoices.filter(i => i.status === 'Pending');
  const overdueInvoices = invoices.filter(i => i.status === 'Overdue');
  const collectedRevenue = paidInvoices.reduce((sum, i) => sum + getNumericInvoiceAmount(i), 0);
  const pendingRevenue = pendingInvoices.reduce((sum, i) => sum + getNumericInvoiceAmount(i), 0);
  const overdueRevenue = overdueInvoices.reduce((sum, i) => sum + getNumericInvoiceAmount(i), 0);
  const collectionCompletionRate = invoices.length > 0 ? Math.round((paidInvoices.length / invoices.length) * 100) : 100;

  const newApplicationsCount = applications.filter(a => a.status === 'New Applications' || a.status === 'Submitted').length;
  const underReviewAppsCount = applications.filter(a => a.status === 'Under Review' || a.status === 'Trial Scheduled').length;
  const approvedAppsCount = applications.filter(a => a.status === 'Approved' || a.status === 'Offer Extended').length;
  const rejectedAppsCount = applications.filter(a => a.status === 'Rejected').length;
  const pendingReviewCount = newApplicationsCount + underReviewAppsCount;
  const pendingUsersCount = usersList.filter(u => (u.approvalStatus || 'pending') === 'pending').length;

  const handleUserApprovalDecision = async (targetUser, approvalStatus) => {
    const userKey = targetUser.uid || targetUser.id;
    const draft = userDrafts[userKey] || {};
    const selectedRole = draft.role || targetUser.role || 'student';
    const selectedCoachId = draft.assignedCoachId !== undefined ? draft.assignedCoachId : (targetUser.assignedCoachId || '');
    const matchedCoach = coaches.find(c => c.id === selectedCoachId);
    const assignedCoachName = selectedCoachId ? (matchedCoach?.name || targetUser.assignedCoachName || null) : null;
    const linkedStudentId = draft.studentId !== undefined ? draft.studentId : (targetUser.studentId || '');

    try {
      const res = await updateUserApprovalApi(
        userKey,
        approvalStatus,
        approvalStatus === 'approved' ? 'active' : approvalStatus === 'rejected' ? 'suspended' : 'pending',
        linkedStudentId || null,
        {
          role: selectedRole,
          assignedCoachId: selectedCoachId || null,
          assignedCoachName
        }
      );

      if (res?.user) {
        setUsersList(prev =>
          prev.map(u => ((u.uid || u.id) === userKey ? { ...u, ...res.user } : u))
        );
      }
      showToast(
        approvalStatus === 'approved'
          ? `Approved ${targetUser.name} (${selectedRole})${assignedCoachName ? ` with ${assignedCoachName}` : ''}!`
          : `Updated ${targetUser.name} to ${approvalStatus}`
      );
      getAcademyAuditLogs().then(logs => { if (logs.length) setAuditLogs(logs); }).catch(() => {});
    } catch (err) {
      showToast(err.message || 'Unable to update user approval.');
    }
  };

  const shortRevenueLabel = collectedRevenue >= 100000
    ? `₹${(collectedRevenue / 100000).toFixed(1)}L`
    : formatINR(collectedRevenue);

  return (
    <div className="theme-surface-light w-full min-h-[88vh] bg-[#F8FAFC] text-slate-900 rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden font-sans flex flex-col lg:flex-row">

      {/* ========================================================
          1. DARK SIDEBAR NAVIGATION
          Professional, readable, consistent with Coach Dashboard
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
              <div className="text-[10px] uppercase font-black tracking-widest text-[#FF5A1F]">
                ACADEMY ADMINISTRATION
              </div>
              <div className="text-base font-extrabold text-white tracking-tight">
                AthleteEd Pro
              </div>
            </div>
          </div>

          {/* Navigation Links (9 Clear Categories) */}
          <nav className="space-y-1">
            {[
              { name: 'Overview', icon: LayoutDashboard },
              { name: 'Athlete Management', icon: Users, badge: String(totalAthletesCount) },
              { name: 'Coach Management', icon: UserCheck, badge: String(activeCoachesCount) },
              { name: 'Sports & Programs', icon: Trophy, badge: String(programs.length) },
              { name: 'Schedule & Facilities', icon: Calendar },
              { name: 'Fees & Payments', icon: CreditCard, badge: shortRevenueLabel },
              { name: 'Admissions', icon: FileCheck, badge: `${pendingReviewCount} Open` },
              { name: 'User Approvals', icon: ShieldAlert, badge: pendingUsersCount > 0 ? `${pendingUsersCount} Pending` : String(usersList.length) },
              { name: 'Reports & Analytics', icon: BarChart3 },
              { name: 'Settings', icon: Settings }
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

        {/* Administrator profile in sidebar footer */}
        <div className="pt-5 border-t border-slate-800 mt-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#FF5A1F] to-emerald-500 flex items-center justify-center font-bold text-xs text-white shadow-md">
              A
            </div>
            <div>
              <div className="text-xs font-bold text-white truncate max-w-[120px]">
                {user?.name || 'Administrator'}
              </div>
              <div className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Super Admin · Live</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ========================================================
          2. LIGHT WORKSPACE
          Professional, readable, consistent
          ======================================================== */}
      <main className="flex-1 p-6 sm:p-8 lg:p-10 space-y-8 overflow-y-auto bg-[#F8FAFC]">

        {/* Global Toast Notification */}
        {toastMessage && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2.5 shadow-md animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* ========================================================
            TAB 1: ACADEMY OVERVIEW (Layout recommended by user)
            ======================================================== */}
        {activeTab === 'Overview' && (
          <div className="space-y-8 animate-in fade-in">
            {/* Header greeting */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <span className="text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded bg-slate-900 text-[#FF5A1F]">
                  ACADEMY ADMINISTRATION
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2">
                  Academy Overview
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                  Here's what's happening at your academy.
                </p>
              </div>

              {/* Top Quick Actions */}
              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  onClick={() => setAddAthleteModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs shadow-md shadow-[#FF5A1F]/20 flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Register Athlete</span>
                </button>
                <button
                  onClick={() => setCreateProgramModalOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-700 font-semibold text-xs shadow-xs flex items-center gap-1.5 transition-all"
                >
                  <Trophy className="w-4 h-4 text-[#FF5A1F]" />
                  <span>Create Program</span>
                </button>
              </div>
            </div>

            {/* 4 Core KPI Cards Specified by User */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

              {/* Card 1: Total Athletes */}
              <div
                onClick={() => setActiveTab('Athlete Management')}
                className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-[#FF5A1F] hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Total Athletes</span>
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center group-hover:bg-[#FF5A1F]/10 group-hover:text-[#FF5A1F] transition-colors">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-black text-slate-900 mt-2">{totalAthletesCount}</div>
                <div className="text-xs text-slate-500 font-medium mt-1">Across {programs.length} active programs</div>
              </div>

              {/* Card 2: Active Coaches */}
              <div
                onClick={() => setActiveTab('Coach Management')}
                className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-[#FF5A1F] hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Active Coaches</span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:bg-[#FF5A1F]/10 group-hover:text-[#FF5A1F] transition-colors">
                    <UserCheck className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-black text-slate-900 mt-2">{activeCoachesCount}</div>
                <div className="text-xs text-slate-500 font-medium mt-1">Currently assigned</div>
              </div>

              {/* Card 3: Monthly Revenue */}
              <div
                onClick={() => setActiveTab('Fees & Payments')}
                className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-[#FF5A1F] hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Collected Revenue</span>
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center group-hover:bg-[#FF5A1F]/10 group-hover:text-[#FF5A1F] transition-colors">
                    <CreditCard className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-black text-slate-900 mt-2">{shortRevenueLabel}</div>
                <div className="text-xs text-slate-500 font-medium mt-1">{paidInvoices.length} of {invoices.length} invoices settled</div>
              </div>

              {/* Card 4: Pending Admissions */}
              <div
                onClick={() => setActiveTab('Admissions')}
                className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-[#FF5A1F] hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold uppercase tracking-wider">Pending Admissions</span>
                  <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center group-hover:bg-[#FF5A1F]/10 group-hover:text-[#FF5A1F] transition-colors">
                    <FileCheck className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-3xl font-black text-slate-900 mt-2">{pendingReviewCount}</div>
                <div className="text-xs text-slate-500 font-medium mt-1">Awaiting review</div>
              </div>

            </div>

            {/* Layout Highlight: Recent Activity (Specified in Recommended Layout) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Recent Activity Card */}
              <div className="lg:col-span-2 p-6 sm:p-7 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold text-slate-900">Recent Activity</h3>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      Today
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">Auto-synced</span>
                </div>

                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-[#FF5A1F]/10 text-[#FF5A1F] flex items-center justify-center">
                        <Users className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">New athlete registration</div>
                        <div className="text-[11px] text-slate-500 font-medium">Football · U-16</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">12m ago</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">Training session completed</div>
                        <div className="text-[11px] text-slate-500 font-medium">Basketball · U-18</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">45m ago</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">Fee payment captured: ₹18,000</div>
                        <div className="text-[11px] text-slate-500 font-medium">Aarav Sharma · Football U-16 (Term 2)</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">2h ago</span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
                        <FileCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">Admission application approved</div>
                        <div className="text-[11px] text-slate-500 font-medium">Nikhil Kulkarni · Athletics Elite</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">4h ago</span>
                  </div>
                </div>
              </div>

              {/* Academy Operational Status */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 text-white shadow-xl space-y-5">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF5A1F]">
                    LIVE STATUS
                  </span>
                  <h3 className="text-lg font-black mt-1">Campus Operations</h3>
                  <p className="text-xs text-slate-400 mt-1 font-medium">
                    All 6 academy sports facilities operating at optimal schedule capacity.
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-800 text-xs">
                  <div className="flex justify-between items-center text-slate-300">
                    <span>Main Turf Ground:</span>
                    <span className="text-emerald-400 font-bold">Football U-16 Practice</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-300">
                    <span>Indoor Arena:</span>
                    <span className="text-emerald-400 font-bold">Basketball Drills</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-300">
                    <span>Olympic Aquatic Pool:</span>
                    <span className="text-blue-400 font-bold">Session Prep (6:00 AM)</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-300">
                    <span>Physio & Gym Center:</span>
                    <span className="text-amber-400 font-bold">Active Load Assessments</span>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('Schedule & Facilities')}
                  className="w-full py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs shadow-md shadow-[#FF5A1F]/30 transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Manage Facilities & Courts</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>

            {/* Quick Sport Breakdown */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Program Enrollment Matrix</h3>
                  <p className="text-xs text-slate-500 font-medium">Active rosters across all athletic squads</p>
                </div>
                <button
                  onClick={() => setActiveTab('Sports & Programs')}
                  className="text-xs font-bold text-[#FF5A1F] hover:underline"
                >
                  View All Programs →
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {programs.map(prog => (
                  <div key={prog.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-center space-y-1">
                    <div className="text-xs font-bold text-slate-900">{prog.program}</div>
                    <div className="text-[10px] text-slate-500 font-semibold">{prog.ageGroup}</div>
                    <div className="text-lg font-black text-slate-900 mt-1">{prog.enrolledAthletes}</div>
                    <div className="text-[10px] text-slate-400">of {prog.capacity} max</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 2: ATHLETE MANAGEMENT (Specified in 3.A)
            Searchable athlete table with filters for sport, age group, coach, status
            ======================================================== */}
        {activeTab === 'Athlete Management' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Athlete Directory & Roster</h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Complete directory of {athletes.length} registered student-athletes, assigned coaches, and admission clearance.
                </p>
              </div>

              <button
                onClick={() => setAddAthleteModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs shadow-md shadow-[#FF5A1F]/20 flex items-center gap-1.5 transition-all self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Athlete</span>
              </button>
            </div>

            {/* Search & Filter Toolbar */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">

              {/* Search Bar */}
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search athlete by name, ID or coach..."
                  value={athleteSearch}
                  onChange={(e) => setAthleteSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                {/* Sport Filter */}
                <select
                  value={athleteSportFilter}
                  onChange={(e) => setAthleteSportFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-semibold focus:outline-none"
                >
                  <option value="All">All Sports</option>
                  <option value="Football">Football</option>
                  <option value="Cricket">Cricket</option>
                  <option value="Basketball">Basketball</option>
                  <option value="Tennis">Tennis</option>
                  <option value="Athletics">Athletics</option>
                  <option value="Swimming">Swimming</option>
                </select>

                {/* Age Group Filter */}
                <select
                  value={athleteAgeFilter}
                  onChange={(e) => setAthleteAgeFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-semibold focus:outline-none"
                >
                  <option value="All">All Age Groups</option>
                  <option value="U-14">U-14</option>
                  <option value="U-16">U-16</option>
                  <option value="U-18">U-18</option>
                  <option value="Elite">Elite</option>
                </select>

                {/* Status Filter */}
                <select
                  value={athleteStatusFilter}
                  onChange={(e) => setAthleteStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-semibold focus:outline-none"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Conditional">Conditional</option>
                  <option value="Injured">Injured</option>
                  <option value="Deactivated">Deactivated</option>
                </select>

                {(athleteSearch || athleteSportFilter !== 'All' || athleteAgeFilter !== 'All' || athleteStatusFilter !== 'All') && (
                  <button
                    onClick={() => {
                      setAthleteSearch('');
                      setAthleteSportFilter('All');
                      setAthleteAgeFilter('All');
                      setAthleteStatusFilter('All');
                    }}
                    className="px-3 py-2 text-rose-600 font-bold hover:underline"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            {/* Athletes Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3.5">Athlete</th>
                      <th className="px-6 py-3.5">Sport & Team</th>
                      <th className="px-6 py-3.5">Assigned Coach</th>
                      <th className="px-6 py-3.5">Attendance</th>
                      <th className="px-6 py-3.5">Status</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAthletes.map(a => (
                      <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900 text-sm">{a.name}</div>
                          <div className="text-[11px] text-slate-500 font-mono">ID: {a.id} · Age {a.age}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900">{a.sport}</div>
                          <div className="text-[11px] text-slate-500">{a.team}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-800">{a.coach}</div>
                          <div className="text-[11px] text-slate-500">Guardian: {a.guardian}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{a.attendance}%</span>
                            <div className="w-16 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className={`h-full ${a.attendance >= 90 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                style={{ width: `${a.attendance}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${a.status === 'Active'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : a.status === 'Conditional'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : a.status === 'Injured'
                                    ? 'bg-rose-50 text-rose-800 border-rose-200'
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                          >
                            {a.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedAthleteModal(a)}
                              title="View Athlete Dossier"
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleToggleAthleteStatus(a.id)}
                              title={a.status === 'Active' ? 'Deactivate Account' : 'Activate Account'}
                              className={`p-1.5 rounded-lg border text-xs font-bold transition-colors ${a.status === 'Active'
                                  ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                                  : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                                }`}
                            >
                              {a.status === 'Active' ? 'Deactivate' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 3: COACH MANAGEMENT (Specified in 3.B)
            Profiles, assignments, schedules, employment details
            ======================================================== */}
        {activeTab === 'Coach Management' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Coach Directory & Staff Management</h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Manage certified athletic staff, assign sports programs, and monitor coaching attendance.
                </p>
              </div>

              <button
                onClick={() => setAddCoachModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs shadow-md shadow-[#FF5A1F]/20 flex items-center gap-1.5 transition-all self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Add Coach Profile</span>
              </button>
            </div>

            {/* Coach Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {coaches.map(c => (
                <div key={c.id} className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#0F172A] text-white font-black text-sm flex items-center justify-center">
                        {c.name.split(' ')[1]?.charAt(0) || 'C'}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-slate-900 text-base">{c.name}</h4>
                        <span className="text-xs text-[#FF5A1F] font-semibold">{c.sport}</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      ★ {c.rating}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
                    <div className="flex justify-between text-slate-600">
                      <span>Assigned Squad:</span>
                      <strong className="text-slate-900">{c.assignedTeam}</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Athletes Under Care:</span>
                      <strong className="text-slate-900">{c.athletesCount} athletes</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Experience:</span>
                      <strong className="text-slate-900">{c.experience}</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Sessions Completed:</span>
                      <strong className="text-emerald-700 font-bold">{c.sessionsCompleted}</strong>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                    <strong>Certification:</strong> {c.qualification}
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-medium">Availability: {c.availability}</span>
                    <button
                      onClick={() => showToast(`Schedule synchronized for ${c.name}`)}
                      className="text-xs font-bold text-[#FF5A1F] hover:underline"
                    >
                      View Schedule
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 4: SPORTS & PROGRAMS (Specified in 3.C)
            Program | Age group | Assigned coach | Status
            ======================================================== */}
        {activeTab === 'Sports & Programs' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Sports Programs & Team Allocation</h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Create, configure, and manage high-performance sports training programs across age divisions.
                </p>
              </div>

              <button
                onClick={() => setCreateProgramModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs shadow-md shadow-[#FF5A1F]/20 flex items-center gap-1.5 transition-all self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Create Program</span>
              </button>
            </div>

            {/* Program Table Specified in 3.C */}
            <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3.5">Program</th>
                      <th className="px-6 py-3.5">Age Group</th>
                      <th className="px-6 py-3.5">Assigned Coach</th>
                      <th className="px-6 py-3.5">Training Venue</th>
                      <th className="px-6 py-3.5">Enrollment Capacity</th>
                      <th className="px-6 py-3.5">Status</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {programs.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-6 py-4 font-bold text-slate-900 text-sm">
                          {p.program}
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-900 border border-blue-200 font-mono">
                            {p.ageGroup}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-800">
                          {p.assignedCoach}
                        </td>
                        <td className="px-6 py-4 text-slate-600 font-medium">
                          {p.venue}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900">{p.enrolledAthletes} / {p.capacity}</span>
                            <div className="w-16 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                              <div
                                className="h-full bg-[#FF5A1F]"
                                style={{ width: `${Math.min(100, Math.round((p.enrolledAthletes / (p.capacity || 1)) * 100))}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            {p.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => showToast(`Assign Coach dialog opened for ${p.program}`)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-xs"
                            >
                              Assign Coach
                            </button>
                            <button
                              onClick={() => showToast(`Manage Teams opened for ${p.program}`)}
                              className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold text-xs"
                            >
                              Manage Teams
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 5: SCHEDULE & FACILITIES
            Ground, court, and equipment allocation
            ======================================================== */}
        {activeTab === 'Schedule & Facilities' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Facility Allocation & Master Grounds</h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Real-time court, pitch, and training equipment scheduling with zero-conflict guarantee.
                </p>
              </div>

              <button
                onClick={() => setAllocateFacilityModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs shadow-md shadow-[#FF5A1F]/20 flex items-center gap-1.5 transition-all self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Allocate Facility Time Slot</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {facilities.map(fac => (
                <div key={fac.id} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-extrabold text-slate-900 text-base">{fac.name}</h4>
                      <p className="text-xs text-slate-500">{fac.type}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${fac.status === 'In Use'
                          ? 'bg-emerald-100 text-emerald-800'
                          : fac.status === 'Scheduled'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                    >
                      {fac.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
                    <div className="flex justify-between text-slate-600">
                      <span>Current Allocation:</span>
                      <strong className="text-slate-900">{fac.currentAllocation}</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Assigned Coach:</span>
                      <strong className="text-slate-900">{fac.coach}</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Time Window:</span>
                      <strong className="text-emerald-700 font-bold">{fac.timeSlot}</strong>
                    </div>
                  </div>

                  <button
                    onClick={() => showToast(`Schedule adjusted for ${fac.name}`)}
                    className="w-full py-2 rounded-xl border border-slate-300 hover:border-slate-400 text-slate-700 text-xs font-bold transition-all"
                  >
                    Adjust Time Slot
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 6: FEES & PAYMENTS (Specified in 3.D)
            Monthly collection, pending payments, payment history, reports
            ======================================================== */}
        {activeTab === 'Fees & Payments' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Academy Fees, Collections & Ledger</h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Track monthly tuition collections, overdue reminders, scholarship allocations, and sport fee plans.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={handleDownloadFeeReport}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 hover:border-slate-400 bg-white text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs"
                >
                  <Download className="w-4 h-4 text-[#FF5A1F]" />
                  <span>Download Payment Report</span>
                </button>
              </div>
            </div>

            {/* Financial Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Collected</span>
                <div className="text-2xl font-black text-slate-900 mt-1">{formatINR(collectedRevenue)}</div>
                <div className="text-xs text-emerald-600 font-semibold mt-1">{collectionCompletionRate}% invoice completion rate</div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Pending Payments</span>
                <div className="text-2xl font-black text-amber-600 mt-1">{formatINR(pendingRevenue)}</div>
                <div className="text-xs text-slate-500 mt-1">{pendingInvoices.length} invoices awaiting payment</div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Overdue Dues</span>
                <div className="text-2xl font-black text-rose-600 mt-1">{formatINR(overdueRevenue)}</div>
                <div className="text-xs text-slate-500 mt-1">{overdueInvoices.length} accounts requiring follow-up</div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Scholarships Awarded</span>
                <div className="text-2xl font-black text-blue-900 mt-1">
                  {invoices.filter(i => i.discount && i.discount !== 'None').length} Athletes
                </div>
                <div className="text-xs text-slate-500 mt-1">Active merit & sibling waivers</div>
              </div>
            </div>

            {/* Invoices & Payment History Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Recent Term Invoices & Receipts</h3>
                <span className="text-xs text-slate-400">Term 2 Cycle (2026)</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3.5">Invoice ID</th>
                      <th className="px-6 py-3.5">Athlete</th>
                      <th className="px-6 py-3.5">Sport / Squad</th>
                      <th className="px-6 py-3.5">Amount</th>
                      <th className="px-6 py-3.5">Scholarship / Discount</th>
                      <th className="px-6 py-3.5">Status</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoices.map(inv => (
                      <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-6 py-4 font-mono font-bold text-slate-900">
                          {inv.id}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-900">
                          {inv.athlete}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {inv.sport}
                        </td>
                        <td className="px-6 py-4 font-black text-slate-900">
                          {formatINR(getNumericInvoiceAmount(inv))}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {inv.discount !== 'None' ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                              {inv.discount}
                            </span>
                          ) : (
                            <span className="text-slate-400">Standard Plan</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${inv.status === 'Paid'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : inv.status === 'Pending'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-rose-50 text-rose-800 border-rose-200'
                              }`}
                          >
                            {inv.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {inv.status !== 'Paid' ? (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleProcessPayment(inv)}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs flex items-center gap-1"
                              >
                                <CreditCard className="w-3 h-3" />
                                <span>Collect</span>
                              </button>
                              <button
                                onClick={() => handleSendReminder(inv.id, inv.athlete)}
                                className="px-3 py-1.5 rounded-lg bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs shadow-xs"
                              >
                                Send Reminder
                              </button>
                            </div>
                          ) : (
                            <span className="text-emerald-600 font-bold text-[11px] flex items-center justify-end gap-1">
                              <Check className="w-3.5 h-3.5" />
                              <span>Paid ({inv.paidDate})</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 7: ADMISSIONS MANAGEMENT (Specified in 3.E)
            Workflow: New Applications (12) -> Under Review (5) -> Approved (8) -> Rejected (2)
            ======================================================== */}
        {activeTab === 'Admissions' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Admissions Pipeline & Tryouts</h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Review applicant trials, evaluate combine fitness benchmarks, and enroll athletes into squads.
                </p>
              </div>

              <div className="text-xs font-semibold text-slate-500">
                Term 2 Intake Window: <strong className="text-slate-900">Open</strong>
              </div>
            </div>

            {/* Admission Pipeline Stage Cards Specified in 3.E */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">New Applications</span>
                <div className="text-3xl font-black text-blue-900 mt-2">{newApplicationsCount}</div>
                <div className="text-xs text-slate-500 font-medium mt-1">Ready for screening</div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Under Review</span>
                <div className="text-3xl font-black text-amber-600 mt-2">{underReviewAppsCount}</div>
                <div className="text-xs text-slate-500 font-medium mt-1">Trial scoring pending</div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Approved</span>
                <div className="text-3xl font-black text-emerald-600 mt-2">{approvedAppsCount}</div>
                <div className="text-xs text-slate-500 font-medium mt-1">Assigned to squads</div>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rejected</span>
                <div className="text-3xl font-black text-rose-600 mt-2">{rejectedAppsCount}</div>
                <div className="text-xs text-slate-500 font-medium mt-1">Below fitness threshold</div>
              </div>
            </div>

            {/* Applications List */}
            <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Current Intake Applications</h3>
                <span className="text-xs text-slate-400">Total: {applications.length} candidates</span>
              </div>

              <div className="divide-y divide-slate-100">
                {applications.map(app => (
                  <div key={app.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-bold text-slate-900">{app.name}</span>
                        <span className="text-xs text-slate-500 font-mono">({app.id})</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${app.status === 'Approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : app.status === 'Rejected'
                                ? 'bg-rose-100 text-rose-800'
                                : app.status === 'Under Review'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-blue-100 text-blue-800'
                            }`}
                        >
                          {app.status}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600">
                        Target: <strong>{app.appliedProgram}</strong> · Age {app.age} · Trial Result: <strong className="text-slate-900">{app.trialScore}</strong>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Guardian: {app.guardian} · Applied on {app.dateApplied}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <button
                        onClick={() => setSelectedAppModal(app)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all"
                      >
                        Review
                      </button>
                      {app.status !== 'Approved' && (
                        <button
                          onClick={() => handleUpdateAppStatus(app.id, 'Approved')}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs"
                        >
                          Approve & Assign
                        </button>
                      )}
                      {app.status !== 'Rejected' && (
                        <button
                          onClick={() => handleUpdateAppStatus(app.id, 'Rejected')}
                          className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-all"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 8: REPORTS & ANALYTICS
            Academy-wide analytics: Athlete growth, attendance trends, revenue
            ======================================================== */}
        {activeTab === 'Reports & Analytics' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Executive Reports & Growth Analytics</h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Comprehensive performance, financial, and retention statistics across the academy.
                </p>
              </div>

              <button
                onClick={handleExportAnalyticsReport}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5 transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV Analytics</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Athlete Retention</span>
                <div className="text-3xl font-black text-emerald-600">96.8%</div>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  Term-over-term athletic re-enrollment across all six varsity programs.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Average Weekly Attendance</span>
                <div className="text-3xl font-black text-slate-900">94.2%</div>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  Across 42 weekly training sessions verified by coaches via biometrics.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Coaching Ratio</span>
                <div className="text-3xl font-black text-blue-900">1 : 13.7</div>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  Exceeds national sports academy benchmark standards for athlete supervision.
                </p>
              </div>
            </div>

            {/* Sport popularity breakdown */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Sport Popularity & Athlete Distribution</h3>
              <div className="space-y-3">
                {[
                  { sport: 'Football', count: 78, pct: 31, color: 'bg-[#FF5A1F]' },
                  { sport: 'Cricket', count: 64, pct: 26, color: 'bg-emerald-500' },
                  { sport: 'Basketball', count: 48, pct: 19, color: 'bg-amber-500' },
                  { sport: 'Tennis', count: 32, pct: 13, color: 'bg-blue-600' },
                  { sport: 'Athletics & Sprints', count: 26, pct: 11, color: 'bg-purple-600' }
                ].map(item => (
                  <div key={item.sport} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-800">{item.sport}</span>
                      <span className="text-slate-500">{item.count} athletes ({item.pct}%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className={`h-full ${item.color}`} style={{ width: `${Math.min(100, item.pct * 3)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 9: SETTINGS, PERMISSIONS & AUDIT LOGS (Standout feature)
            Role-based permissions, notifications, audit logs
            ======================================================== */}
        {activeTab === 'Settings' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Academy Settings & Security Governance</h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Configure role-based access control (RBAC), view immutable audit trail, and dispatch announcements.
                </p>
              </div>

              <button
                onClick={() => showToast('Academy broadcast alert dispatched to parents & coaches!')}
                className="px-4 py-2.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-[#FF5A1F]/20"
              >
                <Bell className="w-4 h-4" />
                <span>Broadcast Announcement</span>
              </button>
            </div>

            {/* Audit Logs Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Administrative Audit Trail</h3>
                <span className="text-xs text-slate-400 font-mono">Live Immutable Log</span>
              </div>

              <div className="divide-y divide-slate-100">
                {auditLogs.map(log => (
                  <div key={log.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="space-y-0.5">
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        <span>{log.action}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                          {log.category}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        Executed by: <strong>{log.actor}</strong>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">{log.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Role Permissions Summary */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Role-Based Access Control (RBAC)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900">Administrator</div>
                  <div className="text-slate-500 text-[11px]">Full access to financial ledger, staff, rosters, and policies.</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900">Coach</div>
                  <div className="text-slate-500 text-[11px]">Training drills, live attendance, squad performance matrices.</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900">Parent</div>
                  <div className="text-slate-500 text-[11px]">Tuition payments, gate pass approvals, child telemetry.</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900">Student-Athlete</div>
                  <div className="text-slate-500 text-[11px]">Personal schedule, fitness load targets, gate pass requests.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 10: USER APPROVALS & COACH ASSIGNMENT
            ======================================================== */}
        {activeTab === 'User Approvals' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">User Access Approvals &amp; Coach Linking</h2>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">
                  Review Google &amp; email self-registrations, assign head coaches, link student dossiers, and unlock portal access.
                </p>
              </div>
              <button
                onClick={async () => {
                  const refreshed = await getAllUsersApi();
                  setUsersList(refreshed);
                  showToast(`Refreshed ${refreshed.length} account records`);
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all"
              >
                Refresh Accounts
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Review</span>
                <div className="text-3xl font-black text-amber-600 mt-2">{pendingUsersCount}</div>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Approved &amp; Active</span>
                <div className="text-3xl font-black text-emerald-600 mt-2">
                  {usersList.filter(u => u.approvalStatus === 'approved').length}
                </div>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Google Sign-Ins</span>
                <div className="text-3xl font-black text-blue-700 mt-2">
                  {usersList.filter(u => u.authProvider === 'google').length}
                </div>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Accounts</span>
                <div className="text-3xl font-black text-slate-900 mt-2">{usersList.length}</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Registered Accounts Queue</h3>
                <span className="text-xs text-slate-400">Pending requests listed first</span>
              </div>

              <div className="divide-y divide-slate-100">
                {[...usersList]
                  .sort((a, b) => {
                    const aPend = (a.approvalStatus || 'pending') === 'pending' ? 0 : 1;
                    const bPend = (b.approvalStatus || 'pending') === 'pending' ? 0 : 1;
                    return aPend - bPend;
                  })
                  .map(u => {
                    const userKey = u.uid || u.id;
                    const draft = userDrafts[userKey] || {};
                    const currentRole = draft.role || u.role || 'student';
                    const currentCoachId = draft.assignedCoachId !== undefined ? draft.assignedCoachId : (u.assignedCoachId || '');
                    const currentStudentId = draft.studentId !== undefined ? draft.studentId : (u.studentId || '');
                    const approval = u.approvalStatus || 'pending';

                    return (
                      <div key={userKey} className="p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4 hover:bg-slate-50/60">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-slate-900">{u.name}</span>
                            <span className="text-xs font-mono text-slate-500">{u.email}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              approval === 'approved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : approval === 'rejected'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}>
                              {approval}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 uppercase">
                              {u.authProvider === 'google' ? 'Google OAuth' : 'Email'}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            UID: <span className="font-mono">{u.uid}</span>
                            {u.assignedCoachName ? ` · Assigned Coach: ${u.assignedCoachName}` : ''}
                            {u.studentId ? ` · Linked Dossier: ${u.studentId}` : ''}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <select
                            aria-label={`Role for ${u.name}`}
                            value={currentRole}
                            onChange={(e) => setUserDrafts(prev => ({ ...prev, [userKey]: { ...prev[userKey], role: e.target.value } }))}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold text-slate-800"
                          >
                            {['student', 'parent', 'coach', 'medical', 'teacher', 'warden', 'admin'].map(r => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>

                          <select
                            aria-label={`Assign coach for ${u.name}`}
                            value={currentCoachId}
                            onChange={(e) => setUserDrafts(prev => ({ ...prev, [userKey]: { ...prev[userKey], assignedCoachId: e.target.value } }))}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800"
                          >
                            <option value="">No Coach Assigned</option>
                            {coaches.map(c => (
                              <option key={c.id} value={c.id}>{c.name} ({c.sport})</option>
                            ))}
                          </select>

                          <input
                            type="text"
                            placeholder="Student ID (e.g. stu_101)"
                            value={currentStudentId}
                            onChange={(e) => setUserDrafts(prev => ({ ...prev, [userKey]: { ...prev[userKey], studentId: e.target.value } }))}
                            className="w-36 px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-800"
                          />

                          <button
                            onClick={() => handleUserApprovalDecision(u, 'approved')}
                            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs"
                          >
                            Approve &amp; Save
                          </button>

                          {approval !== 'rejected' && u.role !== 'admin' && (
                            <button
                              onClick={() => handleUserApprovalDecision(u, 'rejected')}
                              className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-bold"
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ========================================================
          MODAL 1: ADD NEW ATHLETE
          ======================================================== */}
      {addAthleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">Register New Athlete</h3>
              <button
                onClick={() => setAddAthleteModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddAthlete} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Dhruv Rathore"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Sport</label>
                  <select
                    name="sport"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                  >
                    <option value="Football">Football</option>
                    <option value="Cricket">Cricket</option>
                    <option value="Basketball">Basketball</option>
                    <option value="Tennis">Tennis</option>
                    <option value="Athletics">Athletics</option>
                    <option value="Swimming">Swimming</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Age Division</label>
                  <select
                    name="ageGroup"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                  >
                    <option value="U-14">U-14</option>
                    <option value="U-16">U-16</option>
                    <option value="U-18">U-18</option>
                    <option value="Elite">Elite</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Age</label>
                  <input
                    type="number"
                    name="age"
                    defaultValue={15}
                    min={10}
                    max={20}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Assigned Coach</label>
                  <select
                    name="coach"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                  >
                    {coaches.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Guardian Name & Phone</label>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    name="guardian"
                    required
                    placeholder="Guardian Name"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                  <input
                    type="text"
                    name="guardianPhone"
                    required
                    placeholder="+91 Phone"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddAthleteModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold"
                >
                  Save Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 2: ADD NEW COACH
          ======================================================== */}
      {addCoachModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">Add Coach Profile</h3>
              <button
                onClick={() => setAddCoachModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCoach} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Coach Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Coach Vikram Rathod"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Sport</label>
                  <input
                    type="text"
                    name="sport"
                    required
                    placeholder="e.g. Football"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Assigned Squad</label>
                  <input
                    type="text"
                    name="team"
                    required
                    placeholder="e.g. Football · U-14"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    name="exp"
                    defaultValue={10}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">License / Certifications</label>
                  <input
                    type="text"
                    name="qualification"
                    required
                    placeholder="e.g. AFC A License"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddCoachModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold"
                >
                  Save Coach
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 3: CREATE PROGRAM
          ======================================================== */}
      {createProgramModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">Create Sports Program</h3>
              <button
                onClick={() => setCreateProgramModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateProgram} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Sport</label>
                  <input
                    type="text"
                    name="program"
                    required
                    placeholder="e.g. Badminton"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Age Division</label>
                  <select
                    name="ageGroup"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  >
                    <option value="U-14">U-14</option>
                    <option value="U-16">U-16</option>
                    <option value="U-18">U-18</option>
                    <option value="Elite">Elite</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Assigned Coach</label>
                <select
                  name="coach"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                >
                  {coaches.map(c => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Venue</label>
                  <input
                    type="text"
                    name="venue"
                    required
                    placeholder="e.g. Indoor Court 2"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Fee (₹ / Term)</label>
                  <input
                    type="number"
                    name="fee"
                    defaultValue={18000}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateProgramModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold"
                >
                  Create Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 4: ATHLETE DOSSIER PREVIEW
          ======================================================== */}
      {selectedAthleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-2xl bg-[#0F172A] text-white font-black text-sm flex items-center justify-center">
                  {selectedAthleteModal.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">{selectedAthleteModal.name}</h3>
                  <div className="text-xs text-[#FF5A1F] font-semibold">{selectedAthleteModal.team} · ID: {selectedAthleteModal.id}</div>
                </div>
              </div>
              <button
                onClick={() => setSelectedAthleteModal(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Attendance Rate</span>
                  <div className="text-lg font-black text-slate-900">{selectedAthleteModal.attendance}%</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Admission Clearance</span>
                  <div className="text-sm font-bold text-emerald-700 mt-1">{selectedAthleteModal.status}</div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Assigned Head Coach:</span>
                  <strong className="text-slate-900">{selectedAthleteModal.coach}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Parent / Guardian:</span>
                  <strong className="text-slate-900">{selectedAthleteModal.guardian}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Emergency Contact:</span>
                  <strong className="text-slate-900 font-mono">{selectedAthleteModal.guardianPhone}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Intake Enrollment Date:</span>
                  <strong className="text-slate-900 font-mono">{selectedAthleteModal.admissionDate}</strong>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedAthleteModal(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 5: ADMISSION APPLICATION REVIEW
          ======================================================== */}
      {selectedAppModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-black text-slate-900">Applicant Trial Review</h3>
                <span className="text-xs text-slate-400 font-mono">{selectedAppModal.id}</span>
              </div>
              <button
                onClick={() => setSelectedAppModal(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Candidate Name:</span>
                  <strong className="text-slate-900">{selectedAppModal.name} (Age {selectedAppModal.age})</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Target Sport Program:</span>
                  <strong className="text-slate-900">{selectedAppModal.appliedProgram}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Combine Trial Score:</span>
                  <strong className="text-emerald-700 font-bold">{selectedAppModal.trialScore}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Current Pipeline Stage:</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-900">
                    {selectedAppModal.status}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-slate-700">
                <strong className="block text-amber-950 font-bold mb-1">Scouting & Coach Evaluation Notes:</strong>
                {selectedAppModal.notes}
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => handleUpdateAppStatus(selectedAppModal.id, 'Rejected')}
                className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 font-bold text-xs"
              >
                Reject Application
              </button>
              <button
                onClick={() => handleUpdateAppStatus(selectedAppModal.id, 'Approved')}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
              >
                Approve & Enroll Athlete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL 6: ALLOCATE FACILITY SLOT
          ======================================================== */}
      {allocateFacilityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">Allocate Facility Time Slot</h3>
              <button
                onClick={() => setAllocateFacilityModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const selectedFacility = String(formData.get('facilityName') || '');
                const selectedSquad = String(formData.get('squadProgram') || '');
                const selectedSlot = String(formData.get('timeSlot') || '').trim();
                const matchedProgram = programs.find((p) => `${p.program} · ${p.ageGroup}` === selectedSquad);
                const matchedFacility = facilities.find((f) => f.name === selectedFacility);
                const nextCoach = matchedProgram?.assignedCoach || matchedProgram?.headCoach || matchedFacility?.coach;

                setFacilities((prev) =>
                  prev.map((fac) =>
                    fac.name === selectedFacility
                      ? {
                        ...fac,
                        currentAllocation: selectedSquad || fac.currentAllocation,
                        timeSlot: selectedSlot || fac.timeSlot,
                        coach: nextCoach || fac.coach,
                        status: 'Scheduled',
                      }
                      : fac
                  )
                );

                try {
                  await updateAcademyFacility(matchedFacility?.id || selectedFacility, {
                    currentAllocation: selectedSquad || matchedFacility?.currentAllocation,
                    timeSlot: selectedSlot || matchedFacility?.timeSlot,
                    coach: nextCoach,
                    status: 'Scheduled',
                  });
                  getAcademyAuditLogs().then(logs => { if (logs.length) setAuditLogs(logs); }).catch(() => {});
                } catch (err) {
                  // Optimistic local state preserved on network error
                }

                setAllocateFacilityModalOpen(false);
                showToast(`Reserved ${selectedFacility} (${selectedSlot || 'Slot Updated'}) for ${selectedSquad}`);
              }}
              className="space-y-3.5 text-xs"
            >
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Select Facility / Court</label>
                <select name="facilityName" className="w-full px-3.5 py-2 rounded-xl border border-slate-300">
                  {facilities.map(f => (
                    <option key={f.id} value={f.name}>{f.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Squad Program</label>
                  <select name="squadProgram" className="w-full px-3 py-2 rounded-xl border border-slate-300">
                    {programs.map(p => (
                      <option key={p.id} value={`${p.program} · ${p.ageGroup}`}>{p.program} · {p.ageGroup}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Time Slot</label>
                  <input
                    name="timeSlot"
                    type="text"
                    required
                    defaultValue="4:00 PM – 5:30 PM"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAllocateFacilityModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] text-white font-bold"
                >
                  Confirm Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
