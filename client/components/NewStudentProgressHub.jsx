'use client';

import { useState, useEffect } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Calendar,
  AlertCircle,
  TrendingUp,
  Dumbbell,
  HeartPulse,
  BookOpen,
  ShieldCheck,
  Plus,
  Send,
  Zap,
  User,
  Compass,
  ArrowRight,
  Sparkles,
  FileText,
  DoorOpen,
  X
} from 'lucide-react';

export default function NewStudentProgressHub({ user }) {
  const storageKey = `athleteed_progress_${user?.uid || user?.email || 'new_student'}`;

  // Real progress state
  const [progressData, setProgressData] = useState({
    sport: user?.sport || 'General Athletic Intake',
    squad: 'Development Intake Squad',
    stage: 'Onboarding & Baseline Intake',
    sprintSpeed: null, // e.g. "4.82s (40m)"
    vo2Max: null, // e.g. "54.2 mL/kg/min"
    verticalJump: null, // e.g. "26.5 inches"
    fmsScore: null, // e.g. "17 / 21"
    trainingHours: 0,
    coachNotes: 'Welcome to AthleteEd! Your baseline physical evaluation is scheduled with the athletic performance team.',
    physioStatus: 'Awaiting Pre-Participation Intake with Dr. Maya Lin, PT',
    passes: [],
    academicStatus: 'Course Enrollment In Progress (Grade 10 STEM & Honors)',
    milestones: [
      { id: 1, title: 'Admissions Dossier & Account Verification', status: 'Completed', date: 'Verified' },
      { id: 2, title: 'Pre-Participation Medical Screening', status: 'Pending Intake', date: 'Awaiting Appointment' },
      { id: 3, title: 'Foundation Movement & Speed Baseline (FMS)', status: 'In Progress', date: 'This Week' },
      { id: 4, title: 'Academic Placement & Subject Selection', status: 'Under Review', date: 'In Progress' },
      { id: 5, title: 'Squad Assignment & Live Conflict-Free Timetable', status: 'Pending Trials', date: 'Pending Step 3' },
    ]
  });

  // Modal states
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [passModalOpen, setPassModalOpen] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form states for Logging Assessment
  const [formSport, setFormSport] = useState(user?.sport || 'Tennis');
  const [formSprint, setFormSprint] = useState('');
  const [formJump, setFormJump] = useState('');
  const [formVo2, setFormVo2] = useState('');
  const [formFms, setFormFms] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // Form state for Requesting Gate Pass
  const [passDest, setPassDest] = useState('');
  const [passReason, setPassReason] = useState('');
  const [passDate, setPassDate] = useState('');

  // Load persisted student progress
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          setProgressData(JSON.parse(saved));
        } catch (e) {
          // ignore corrupted JSON
        }
      }
    }
  }, [storageKey]);

  // Save progress helper
  const saveProgress = (updated) => {
    setProgressData(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    }
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Handle Assessment Submission
  const handleSaveAssessment = (e) => {
    e.preventDefault();
    const updated = {
      ...progressData,
      sport: formSport,
      squad: `${formSport} Assessment Squad`,
      sprintSpeed: formSprint ? `${formSprint}s (40m laser)` : progressData.sprintSpeed,
      verticalJump: formJump ? `${formJump} in` : progressData.verticalJump,
      vo2Max: formVo2 ? `${formVo2} mL/kg/min` : progressData.vo2Max,
      fmsScore: formFms ? `${formFms} / 21` : progressData.fmsScore,
      coachNotes: formNotes || 'Baseline assessment data logged. Training volume will be prescribed accordingly.',
      milestones: progressData.milestones.map(m =>
        m.id === 3 ? { ...m, status: 'Completed', date: 'Logged Today' } : m
      )
    };
    saveProgress(updated);
    setLogModalOpen(false);
  };

  // Handle Gate Pass Submission
  const handleSavePass = (e) => {
    e.preventDefault();
    if (!passDest || !passReason) return;

    const newPass = {
      id: `PASS-${Date.now().toString().slice(-4)}`,
      destination: passDest,
      reason: passReason,
      departureTime: passDate || 'Tomorrow 09:00 AM',
      status: 'Pending Parent Sign-off',
      requestedAt: new Date().toLocaleDateString()
    };

    const updated = {
      ...progressData,
      passes: [newPass, ...progressData.passes]
    };
    saveProgress(updated);
    setPassDest('');
    setPassReason('');
    setPassDate('');
    setPassModalOpen(false);
  };

  const hasLoggedBaseline = Boolean(progressData.sprintSpeed || progressData.fmsScore || progressData.verticalJump);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* 1. New Student Welcome & Onboarding Dossier Header */}
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-blue-950/20 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-800/80 border border-blue-600/50 text-[11px] font-bold tracking-wider uppercase text-blue-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Incoming Student-Athlete Intake Portal</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Welcome, {user?.name}
            </h2>
            <div className="text-xs sm:text-sm text-blue-200/90 font-medium flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>Dossier: <strong className="font-mono text-white">{user?.uid || 'AE-2026-NEW'}</strong></span>
              <span>·</span>
              <span>Primary Sport: <strong className="text-amber-300">{progressData.sport}</strong></span>
              <span>·</span>
              <span>Status: <strong className="text-emerald-400">Account Approved & Active</strong></span>
            </div>
            <p className="text-xs text-blue-200/80 max-w-2xl pt-1">
              Your dashboard will progressively unlock metrics, court heatmaps, and timetable schedules as your initial evaluations and coaching baseline sessions are completed.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
            <button
              onClick={() => setLogModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{hasLoggedBaseline ? 'Update Assessment Progress' : 'Log Physical Baseline Intake'}</span>
            </button>
            <button
              onClick={() => setPassModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs transition-all"
            >
              <DoorOpen className="w-4 h-4 text-amber-300" />
              <span>Request Outing / Leave Pass</span>
            </button>
          </div>
        </div>

        {/* Ambient glow */}
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {saveSuccess && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Student progress record successfully updated! Real-time metrics refreshed.</span>
        </div>
      )}

      {/* 2. Real-Time Status Cards (Accurate for New Student) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Schedule Status */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Academic & Training Rhythm</span>
          <div className="text-base font-black text-blue-950 mt-1">Orientation & Intake Phase</div>
          <div className="text-xs text-blue-700 font-semibold flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Timetable Formulating (0 Overlaps)</span>
          </div>
        </div>

        {/* Card 2: Coaching Evaluation */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Head Coach Evaluation</span>
          <div className="text-base font-black text-blue-950 mt-1">
            {hasLoggedBaseline ? 'Baseline Recorded' : 'Assessment Pending'}
          </div>
          <div className="text-xs text-slate-600 font-medium truncate">
            {progressData.coachNotes}
          </div>
        </div>

        {/* Card 3: Physio & Medical Intake */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Sports Medicine Status</span>
          <div className="text-base font-black text-blue-950 mt-1">Pre-Screening Required</div>
          <div className="text-xs text-amber-700 font-semibold flex items-center gap-1">
            <HeartPulse className="w-3.5 h-3.5" />
            <span>Awaiting Dr. Maya Lin, PT Intake</span>
          </div>
        </div>

        {/* Card 4: Digital Gate Passes */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Active Campus Gate Passes</span>
          <div className="text-base font-black text-blue-950 mt-1">
            {progressData.passes.length > 0 ? `${progressData.passes.length} Pass Requested` : 'No Active Passes'}
          </div>
          <div className="text-xs text-slate-500 font-medium">
            {progressData.passes.length > 0 ? progressData.passes[0].status : 'Submit request when travelling'}
          </div>
        </div>
      </div>

      {/* 3. Five-Stage Onboarding Progression Stepper */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-black text-blue-950">Academy Intake & Placement Progression</h3>
            <p className="text-xs text-slate-500 font-medium">
              Milestones required to transition from intake status to active competitive squad deployment.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-blue-900 bg-blue-50 px-3 py-1 rounded-lg border border-blue-200">
            Intake Step: 2 of 5
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-2">
          {progressData.milestones.map((m, idx) => {
            const isDone = m.status === 'Completed';
            const isInProg = m.status === 'In Progress' || m.status === 'Under Review';

            return (
              <div
                key={m.id}
                className={`p-3.5 rounded-xl border text-xs flex flex-col justify-between space-y-2 ${
                  isDone
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                    : isInProg
                    ? 'bg-blue-50/80 border-blue-200 text-blue-950'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[10px] font-bold uppercase text-slate-400">Step 0{idx + 1}</span>
                    {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                    {isInProg && <Clock className="w-3.5 h-3.5 text-blue-600 animate-spin" />}
                  </div>
                  <div className="font-bold text-slate-900 leading-snug">{m.title}</div>
                </div>

                <div className="pt-2 border-t border-slate-200/50 flex justify-between items-center text-[10px]">
                  <span className={`font-semibold uppercase tracking-wider ${isDone ? 'text-emerald-700' : isInProg ? 'text-blue-700' : 'text-slate-400'}`}>
                    {m.status}
                  </span>
                  <span className="text-slate-500">{m.date}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Athletic Telemetry & Performance Baseline (Real / Unpopulated State) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-blue-950">Athletic Performance & Physical Telemetry</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                Baseline Intake
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Individual sports-science benchmarks recorded by performance trainers.
            </p>
          </div>

          <button
            onClick={() => setLogModalOpen(true)}
            className="self-start sm:self-auto px-3.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-950 font-bold text-xs flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-blue-800" />
            <span>Record Baseline Evaluation</span>
          </button>
        </div>

        {/* Metric tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-slate-500 font-semibold uppercase text-[10px]">40m Laser Speed</span>
            <div className="text-xl font-black text-blue-950">
              {progressData.sprintSpeed || '-- s'}
            </div>
            <p className="text-[10px] text-slate-400">
              {progressData.sprintSpeed ? 'Recorded' : 'Pending speed gate timing'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-slate-500 font-semibold uppercase text-[10px]">Aerobic (VO2 Max)</span>
            <div className="text-xl font-black text-blue-950">
              {progressData.vo2Max || '-- mL/kg/min'}
            </div>
            <p className="text-[10px] text-slate-400">
              {progressData.vo2Max ? 'Recorded' : 'Pending ramp test'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-slate-500 font-semibold uppercase text-[10px]">Vertical Jump Power</span>
            <div className="text-xl font-black text-blue-950">
              {progressData.verticalJump || '-- in'}
            </div>
            <p className="text-[10px] text-slate-400">
              {progressData.verticalJump ? 'Recorded' : 'Pending force plate analysis'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-slate-500 font-semibold uppercase text-[10px]">FMS Movement Score</span>
            <div className="text-xl font-black text-blue-950">
              {progressData.fmsScore || '-- / 21'}
            </div>
            <p className="text-[10px] text-slate-400">
              {progressData.fmsScore ? 'Screen complete' : 'Pending physio screen'}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-950 leading-relaxed flex items-start gap-3">
          <Activity className="w-5 h-5 text-blue-800 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-bold">Smart Sensor & PlaySight Telemetry Integration</strong>
            <span>
              Real-time court biomechanics, heart-rate zones, and match telemetry will automatically stream here via our PlaySight 4K optical cameras and Catapult GPS vests as your training blocks commence.
            </span>
          </div>
        </div>
      </div>

      {/* 5. Orientation Week Intake Schedule Preview */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-black text-blue-950">Orientation & Intake Week Schedule</h3>
            <p className="text-xs text-slate-500 font-medium">
              Schedule during campus induction before official conflict-free timetable matrix begins.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Campus Induction Week
          </span>
        </div>

        <div className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="font-bold text-slate-900">08:30 AM · Campus & High-Performance Center Tour</div>
              <div className="text-slate-500 text-[11px]">Olympus Hall, Fieldhouse, and Science Pavilion</div>
            </div>
            <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 font-semibold self-start sm:self-auto">
              Orientation
            </span>
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="font-bold text-slate-900">10:30 AM · Clinical Pre-Participation Health Intake</div>
              <div className="text-slate-500 text-[11px]">Sports Medicine Clinic with Dr. Maya Lin, PT</div>
            </div>
            <span className="px-2.5 py-1 rounded bg-amber-100 text-amber-900 font-semibold self-start sm:self-auto">
              Mandatory Medical
            </span>
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="font-bold text-slate-900">02:00 PM · Foundation Movement (FMS) Baseline Testing</div>
              <div className="text-slate-500 text-[11px]">S&C Complex with Performance Coaching Staff</div>
            </div>
            <span className="px-2.5 py-1 rounded bg-blue-100 text-blue-900 font-semibold self-start sm:self-auto">
              Athletic Baseline
            </span>
          </div>

          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="font-bold text-slate-900">04:30 PM · Academic Advising & Timetable Formulation</div>
              <div className="text-slate-500 text-[11px]">STEM Center with Dr. Elena Rostova</div>
            </div>
            <span className="px-2.5 py-1 rounded bg-purple-100 text-purple-900 font-semibold self-start sm:self-auto">
              Academic Placement
            </span>
          </div>
        </div>
      </div>

      {/* 6. Leave Requests & Gate Passes Table */}
      {progressData.passes.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
          <h3 className="text-base font-black text-blue-950">My Submitted Gate Pass Requests</h3>
          <div className="divide-y divide-slate-100 text-xs">
            {progressData.passes.map((p) => (
              <div key={p.id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-900">{p.destination} ({p.id})</div>
                  <div className="text-slate-500 text-[11px]">{p.reason} · Depart: {p.departureTime}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL 1: Log Assessment Modal */}
      {logModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-blue-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-5 text-slate-900 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h4 className="text-base font-black text-blue-950">Record Baseline Evaluation</h4>
                <p className="text-xs text-slate-500">Update verified student performance measurements.</p>
              </div>
              <button
                onClick={() => setLogModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAssessment} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Primary Sport Discipline</label>
                <select
                  value={formSport}
                  onChange={(e) => setFormSport(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800"
                >
                  <option value="Tennis">Tennis</option>
                  <option value="Football">Football (Soccer)</option>
                  <option value="Basketball">Basketball</option>
                  <option value="Swimming">Swimming</option>
                  <option value="Track & Field">Track & Field Athletics</option>
                  <option value="Golf">Golf</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">40m Sprint (Seconds)</label>
                  <input
                    type="text"
                    value={formSprint}
                    onChange={(e) => setFormSprint(e.target.value)}
                    placeholder="e.g. 4.85"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Vertical Jump (Inches)</label>
                  <input
                    type="text"
                    value={formJump}
                    onChange={(e) => setFormJump(e.target.value)}
                    placeholder="e.g. 27.5"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Aerobic VO2 Max (mL/kg/min)</label>
                  <input
                    type="text"
                    value={formVo2}
                    onChange={(e) => setFormVo2(e.target.value)}
                    placeholder="e.g. 55.4"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">FMS Score (out of 21)</label>
                  <input
                    type="text"
                    value={formFms}
                    onChange={(e) => setFormFms(e.target.value)}
                    placeholder="e.g. 18"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Coach Intake Notes</label>
                <textarea
                  rows="2"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g. Strong acceleration mechanics. Ready for progression training."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLogModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold"
                >
                  Save Progress
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Request Gate Pass Modal */}
      {passModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-blue-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-5 text-slate-900 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h4 className="text-base font-black text-blue-950">Request Digital Outing Pass</h4>
                <p className="text-xs text-slate-500">Requires verified parent authorization.</p>
              </div>
              <button
                onClick={() => setPassModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePass} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Destination</label>
                <input
                  type="text"
                  required
                  value={passDest}
                  onChange={(e) => setPassDest(e.target.value)}
                  placeholder="e.g. City Sports Complex / Family Home"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Reason for Leave</label>
                <input
                  type="text"
                  required
                  value={passReason}
                  onChange={(e) => setPassReason(e.target.value)}
                  placeholder="e.g. Weekend Home Visit / Tournament Trial"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Departure Date & Time</label>
                <input
                  type="text"
                  value={passDate}
                  onChange={(e) => setPassDate(e.target.value)}
                  placeholder="e.g. Friday 05:00 PM – Sunday 08:00 PM"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800"
                />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-[11px] leading-relaxed">
                Requests are immediately routed to your parent's portal for digital verification prior to head warden checkout.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPassModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold"
                >
                  Submit Pass Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
