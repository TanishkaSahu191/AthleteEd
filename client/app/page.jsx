'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import AnimatedCounter from '../components/AnimatedCounter';
import {
  Trophy,
  BookOpen,
  HeartPulse,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Zap,
  ChevronDown,
  Dumbbell,
  GraduationCap,
  Activity,
  ShieldCheck,
  Target,
  Compass,
  TrendingUp,
  Clock,
  Radio,
  Building,
  Users
} from 'lucide-react';

export default function HomePage() {
  const [activeHour, setActiveHour] = useState(0);

  const sports = [
    {
      title: 'Tennis Academy',
      level: 'ITF Junior / UTR / ATP Pathway',
      desc: '12 championship clay and hard courts, PlaySight smart-court biomechanics, and former ATP/WTA touring coaches.',
      icon: Activity,
      badge: 'Championship Track',
      stats: '48 Resident Athletes · 14 National Titles',
      image: '/images/tennis.jpg'
    },
    {
      title: 'Elite Football (Soccer)',
      level: 'UEFA Pro Licensed Methodology',
      desc: 'FIFA Quality Pro turf, Catapult GPS telemetry, positional game intelligence, and international academy showcases.',
      icon: ShieldCheck,
      badge: 'Pro Scout Network',
      stats: '52 Resident Athletes · 6 Pro Signings',
      image: '/images/football.jpg'
    },
    {
      title: 'Basketball Prep',
      level: 'FIBA & NCAA Division I Prep',
      desc: 'High-velocity regulation hardwood, Dr. Dish arc shot labs, vertical jump plyometrics, and national showcase schedule.',
      icon: Zap,
      badge: 'NCAA Division I Track',
      stats: '36 Resident Athletes · 100% College Placed',
      image: '/images/basketball.jpg'
    },
    {
      title: 'Olympic Swimming',
      level: '50m Olympic Aquatic Center',
      desc: 'Underwater stroke velocity cameras, physiological blood-lactate profiling, and hydrodynamic optimization.',
      icon: Compass,
      badge: 'National Qualifying',
      stats: '28 Resident Athletes · 3 Olympic Trials',
      image: '/images/swimming.jpg'
    },
    {
      title: 'Track & Field Athletics',
      level: 'IAAF Certified Mondotrack',
      desc: 'Force-velocity sprint profiling, reactive agility gates, hurdle kinematics, and individualized training load management.',
      icon: TrendingUp,
      badge: 'Peak Velocity',
      stats: '24 Resident Athletes · 8 State Records',
      image: '/images/athletics.jpg'
    },
    {
      title: 'Golf Performance',
      level: 'TrackMan 4 Radar & PGA Faculty',
      desc: '18-hole championship access, high-speed 3D kinematic swing analysis, and mental course management for tournament tours.',
      icon: Target,
      badge: 'Junior Tour Track',
      stats: '16 Resident Athletes · AJGA Exemptions',
      image: '/images/golf.jpg'
    }
  ];

  const athleteDaySchedule = [
    {
      time: '06:30 – 08:00 AM',
      phase: 'Phase 01',
      title: 'Athletic Conditioning & Foundation Movement (FMS)',
      detail: 'Neuromuscular activation, linear speed mechanics, core stabilization, and aerobic conditioning in our high-performance facility.',
      category: 'Sports Performance',
      icon: Dumbbell,
      badgeColor: 'border-emerald-500/30 bg-emerald-950/40 text-emerald-400'
    },
    {
      time: '09:15 – 12:30 PM',
      phase: 'Phase 02',
      title: 'Accredited STEM & College-Prep Academic Core',
      detail: 'Small-cohort coursework in AP Physics, Advanced Calculus, and Humanities. Synchronized curriculum accommodating national competition schedules.',
      category: 'Academics',
      icon: BookOpen,
      badgeColor: 'border-emerald-500/30 bg-emerald-950/40 text-emerald-400'
    },
    {
      time: '12:30 – 02:00 PM',
      phase: 'Phase 03',
      title: 'Targeted Sports Nutrition & Hydrotherapy Recovery',
      detail: 'Performance nutrition engineered by sports dietitians, contrast cold-plunge hydrotherapy, and structured midday cognitive downtime.',
      category: 'Wellness & Boarding',
      icon: HeartPulse,
      badgeColor: 'border-emerald-500/30 bg-emerald-950/40 text-emerald-400'
    },
    {
      time: '03:30 – 06:30 PM',
      phase: 'Phase 04',
      title: 'Sport-Specific Tactical Mastery & Match Play',
      detail: 'High-intensity tactical drilling, PlaySight biomechanical video feedback, and competitive pressure sets under certified head coaches.',
      category: 'Sports Training',
      icon: Trophy,
      badgeColor: 'border-emerald-500/30 bg-emerald-950/40 text-emerald-400'
    },
    {
      time: '08:00 – 09:30 PM',
      phase: 'Phase 05',
      title: 'Supervised Faculty Study Hall & Recovery Protocols',
      detail: 'Quiet academic prep with faculty tutoring, assignment completion, college recruitment portfolio updates, and sleep hygiene routines.',
      category: 'Academic Support',
      icon: GraduationCap,
      badgeColor: 'border-emerald-500/30 bg-emerald-950/40 text-emerald-400'
    }
  ];

  return (
    <div className="space-y-28 pb-28 text-white bg-[#080E0A] overflow-hidden">
      {/* =========================================================
          1. HERO SECTION (INSPIRED BY NORVA / CHAMPION THEME)
          Atmospheric stadium dark pitch + Dual-tone bold title +
          Pure white pill buttons + Monumental watermark
          ========================================================= */}
      <section className="relative min-h-[92vh] flex items-center justify-center pt-10 pb-24 overflow-hidden border-b border-white/[0.08]">
        {/* Stadium Floodlight & Fog Atmosphere */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_65%_35%,_rgba(16,185,129,0.14),transparent_60%)] pointer-events-none" />
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-emerald-950/25 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[600px] h-[600px] bg-emerald-900/15 rounded-full blur-[160px] pointer-events-none" />

        {/* Monumental Watermark across bottom */}
        <div className="absolute -bottom-8 sm:-bottom-12 left-0 right-0 overflow-hidden pointer-events-none select-none z-0">
          <div className="text-[14vw] font-black tracking-widest text-white/[0.03] uppercase text-center leading-none">
            CHAMPION
          </div>
        </div>

        {/* Geometric Wireframe Grid Accents */}
        <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:4rem_4rem]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Hero Column: Typography & CTAs */}
            <div className="lg:col-span-7 space-y-7 text-left">
              {/* Badge Pill */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/50 backdrop-blur-md text-emerald-400 text-xs font-semibold tracking-wide shadow-lg shadow-emerald-950/40">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Dual-Excellence Framework · Admissions Open 2026-2027</span>
              </div>

              {/* Main Headline (Inspired by: "Every Moment Builds Future Sports Champions") */}
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.08]">
                Every Moment <br />
                <span className="text-zinc-400 font-bold">Builds Future Sports</span> <br />
                Champions
              </h1>

              {/* Subheading */}
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed font-normal max-w-xl">
                We empower student-athletes through discipline, passion, and elite training to become confident leaders on global stages worldwide. Uniting Olympic-grade coaching with accredited college-preparatory academics.
              </p>

              {/* CTAs (Inspired by: Pure White Pill Button "Join The Movement") */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/admissions"
                  className="rounded-full bg-white text-zinc-950 font-bold px-8 py-3.5 hover:bg-zinc-200 transition-all shadow-xl shadow-white/5 hover:scale-[1.03] active:scale-95 duration-200 text-sm inline-flex items-center gap-2"
                >
                  <span>Join The Movement</span>
                  <ArrowRight className="w-4 h-4 text-zinc-950" />
                </Link>

                <Link
                  href="/programs"
                  className="rounded-full border border-white/20 bg-white/[0.04] text-white font-semibold px-7 py-3.5 hover:bg-white/10 hover:border-white/30 backdrop-blur-md transition-all text-sm inline-flex items-center gap-2"
                >
                  <Zap className="w-4 h-4 text-emerald-400" />
                  <span>Explore Programs</span>
                </Link>
              </div>

              {/* KPI Stat Chips */}
              <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-2xl">
                <div className="p-3.5 rounded-2xl bg-[#0D1912]/80 backdrop-blur-md border border-white/10 shadow-lg hover:border-emerald-500/40 transition-colors">
                  <div className="text-2xl sm:text-3xl font-black text-white">
                    <AnimatedCounter end={98} suffix="%" />
                  </div>
                  <div className="text-[11px] text-zinc-400 font-medium mt-0.5">College Placed</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#0D1912]/80 backdrop-blur-md border border-white/10 shadow-lg hover:border-emerald-500/40 transition-colors">
                  <div className="text-2xl sm:text-3xl font-black text-white">
                    1 : <AnimatedCounter end={8} />
                  </div>
                  <div className="text-[11px] text-zinc-400 font-medium mt-0.5">Coach-to-Athlete</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#0D1912]/80 backdrop-blur-md border border-white/10 shadow-lg hover:border-emerald-500/40 transition-colors">
                  <div className="text-2xl sm:text-3xl font-black text-emerald-400">
                    <AnimatedCounter end={3.85} decimals={2} />
                  </div>
                  <div className="text-[11px] text-zinc-400 font-medium mt-0.5">Average GPA</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#0D1912]/80 backdrop-blur-md border border-white/10 shadow-lg hover:border-emerald-500/40 transition-colors">
                  <div className="text-2xl sm:text-3xl font-black text-white">
                    <AnimatedCounter end={0} />
                  </div>
                  <div className="text-[11px] text-zinc-400 font-medium mt-0.5">Conflicts</div>
                </div>
              </div>
            </div>

            {/* Right Hero Column: Dynamic Framed Athlete Composition */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              {/* Outer Geometric Wireframe (like the thin lines in the inspiration image) */}
              <div className="absolute -inset-4 rounded-3xl border border-white/10 pointer-events-none hidden sm:block" />
              <div className="absolute -inset-8 rounded-[36px] border border-emerald-500/10 pointer-events-none hidden sm:block" />

              {/* Main Athlete Visual Container */}
              <div className="relative w-full aspect-[4/5] max-w-md rounded-3xl overflow-hidden border border-white/15 shadow-2xl shadow-emerald-950/60 bg-[#0C1610] group">
                <Image
                  src="/images/football.jpg"
                  alt="Elite Athlete Training in Action"
                  fill
                  priority
                  className="object-cover group-hover:scale-105 transition-transform duration-700 brightness-95"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                />

                {/* Dark Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#080E0A] via-transparent to-black/30" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#080E0A]/60 via-transparent to-transparent" />

                {/* Subtle Inner Rectangular Wireframe (Inspired by Norva card outline) */}
                <div className="absolute inset-6 rounded-2xl border border-white/20 pointer-events-none" />

                {/* Top Badge: Active Telemetry Tag */}
                <div className="absolute top-8 left-8 right-8 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-white">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Live Biometrics</span>
                  </span>
                  <span className="text-[11px] font-mono text-emerald-400 font-bold bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                    SQUAD 01
                  </span>
                </div>

                {/* Bottom Floating Telemetry Card */}
                <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-[#080E0A]/90 backdrop-blur-xl border border-white/15 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400 font-medium">Catapult GPS Telemetry</span>
                    <span className="text-emerald-400 font-bold font-mono">32.4 km/h Peak</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-gradient-to-r from-emerald-500 to-emerald-300 h-1.5 rounded-full w-[88%]" />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-zinc-400">
                    <span>Target Heart Rate: 88% Aerobic</span>
                    <span className="text-white font-semibold">Ready for Next Drill</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Bottom Scroll Cue */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center justify-center text-zinc-500 text-xs animate-bounce font-medium pointer-events-none">
          <ChevronDown className="w-4 h-4 text-emerald-400" />
        </div>
      </section>

      {/* =========================================================
          2. SCROLLYTELLING: A DAY IN THE LIFE (SCHEDULE)
          Obsidian glass cards + Emerald highlight active state
          ========================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
          <span className="text-xs font-black uppercase tracking-widest text-emerald-400">
            Harmonized Daily Rhythm
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            A Structured Day in the Life of a Student-Athlete
          </h2>
          <p className="text-sm text-zinc-400 font-normal">
            Sports science, periodized conditioning loads, and academic milestones balanced in one synchronized timetable.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Interactive Schedule Timeline */}
          <div className="lg:col-span-8 space-y-4">
            {athleteDaySchedule.map((slot, index) => {
              const Icon = slot.icon;
              const isSelected = activeHour === index;

              return (
                <div
                  key={index}
                  onClick={() => setActiveHour(index)}
                  className={`scroll-card-reveal cursor-pointer p-6 rounded-3xl border transition-all duration-300 ${
                    isSelected
                      ? 'bg-[#0E1E15] border-2 border-emerald-500 shadow-xl shadow-emerald-950/50 scale-[1.01]'
                      : 'bg-[#0D1912]/80 border border-white/10 hover:border-emerald-500/30 hover:bg-[#0D1912]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3.5">
                      <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                        <Icon className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                          {slot.phase} · {slot.category}
                        </span>
                        <h3 className="text-base sm:text-lg font-bold text-white">{slot.title}</h3>
                      </div>
                    </div>

                    <div className="font-mono text-xs font-bold px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-zinc-200 self-start sm:self-auto">
                      {slot.time}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-zinc-400 pl-0 sm:pl-12 leading-relaxed font-normal">
                    {slot.detail}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Right Column: Sticky Live Schedule Card */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            <div className="p-6 rounded-3xl bg-[#0D1912] border border-white/10 shadow-2xl space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-xs uppercase font-bold tracking-wider text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Active Routine Sync
                </span>
                <span className="text-[11px] text-zinc-400 font-semibold">Olympus Campus</span>
              </div>

              <div>
                <span className="text-xs font-mono text-zinc-400 font-semibold">Selected Window:</span>
                <div className="text-lg font-bold text-white mt-0.5">{athleteDaySchedule[activeHour].time}</div>
                <div className="text-sm font-semibold text-emerald-400 mt-1">{athleteDaySchedule[activeHour].title}</div>
              </div>

              <div className="p-4 rounded-2xl bg-[#080E0A] border border-white/10 space-y-2 text-xs font-medium">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Target Group:</span>
                  <span className="text-white font-semibold">Elite Squad & Grade 10</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-400">Conflict Engine:</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>100% Conflict-Free</span>
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-400">Parent Portal:</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <Radio className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Real-Time Sync</span>
                  </span>
                </div>
              </div>

              <Link
                href="/portal"
                className="w-full py-3.5 rounded-full bg-white text-zinc-950 font-bold text-xs flex items-center justify-center gap-2 hover:bg-zinc-200 transition-all shadow-lg"
              >
                <span>View Full Timetable in Portal</span>
                <ArrowRight className="w-4 h-4 text-zinc-950" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          3. SPORT DISCIPLINES: SIX ELITE SPORTS ACADEMIES
          Cinematic dark cards with clean borders and local assets
          ========================================================= */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-white/10 gap-4">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-emerald-400">
              Olympic & Pro Pathways
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">
              Six Elite Sports Academies
            </h2>
          </div>
          <Link
            href="/programs"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300"
          >
            <span>Explore All Academic Programs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sports.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={idx}
                className="scroll-card-reveal bg-[#0D1912] border border-white/10 rounded-3xl overflow-hidden transition-all duration-300 group flex flex-col justify-between hover:-translate-y-1.5 shadow-xl hover:border-emerald-500/50 hover:shadow-emerald-950/40"
              >
                <div>
                  {/* Photo with Zoom Hover */}
                  <div className="relative h-52 w-full overflow-hidden bg-[#080E0A]">
                    <Image
                      src={s.image}
                      alt={s.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500 brightness-95"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0D1912] via-transparent to-transparent" />
                    <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-emerald-400 border border-emerald-500/30">
                      {s.badge}
                    </span>
                    <div className="absolute bottom-3 left-3 p-2.5 rounded-2xl bg-emerald-500/20 backdrop-blur-md border border-emerald-500/40 text-emerald-400 shadow-md">
                      <Icon className="w-5 h-5 text-emerald-400" />
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-white mb-1">
                      {s.title}
                    </h3>
                    <div className="text-xs font-semibold text-emerald-400 mb-2">
                      {s.level}
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed mb-4 font-normal">
                      {s.desc}
                    </p>
                    <div className="text-[11px] text-zinc-500 border-t border-white/10 pt-3 font-medium">
                      Track Record: <span className="text-zinc-200 font-semibold">{s.stats}</span>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex items-center justify-between text-xs">
                  <span className="text-zinc-500 font-medium">
                    Residential Boarding
                  </span>
                  <Link
                    href="/admissions"
                    className="font-bold text-white hover:text-emerald-400 inline-flex items-center gap-1.5 transition-all"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================
          4. BOARDING & RESIDENTIAL CAMPUS LIFE
          Atmospheric dark pitch + Parent 360° Portal feed
          ========================================================= */}
      <section id="boarding" className="bg-[#050906] border-y border-white/10 py-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            <div className="scroll-slide-in-left space-y-6">
              <span className="text-xs font-black uppercase tracking-widest text-emerald-400">
                24/7 Residential Safeguarding & Care
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                Olympus Residence Hall: Safety, Structure & Balance
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed font-normal">
                Built specifically for young athletes living away from home. Our residential ecosystem combines round-the-clock pastoral care, biometric attendance verification, dietitian-curated nutrition, and instant parent visibility via the Parent Portal.
              </p>

              {/* Campus Photography Card */}
              <div className="relative h-52 w-full rounded-3xl overflow-hidden shadow-2xl border border-white/15">
                <Image
                  src="/images/campus.jpg"
                  alt="Olympus Campus Grounds"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080E0A]/90 via-transparent to-transparent flex items-end p-4">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Building className="w-4 h-4 text-emerald-400" />
                    <span>Olympus Academic & Residential Campus</span>
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-zinc-300 font-normal">Biometric evening roll-call check-ins with instant push notifications to parents.</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-zinc-300 font-normal">Digital Tournament Gate Pass & Outing workflow with cryptographic parent authorization.</span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-zinc-300 font-normal">On-site sports medicine clinic and licensed physiotherapists on duty 24 hours.</span>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/portal"
                  className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:text-emerald-300"
                >
                  <span>Explore Parent Authorization Workflow in Portal</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Right Card: Live Parent Portal Simulation */}
            <div className="scroll-slide-in-right p-6 rounded-3xl bg-[#0D1912] border border-white/15 shadow-2xl relative space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-xs uppercase font-bold tracking-wider text-zinc-400">
                  Parent Portal Live Feed
                </span>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-950/60 text-emerald-400 border border-emerald-500/30">
                  Athlete Dossier · Grade 10 Resident
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-4 rounded-2xl bg-[#080E0A] border border-white/10 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">Hostel Roll-Call Verification</div>
                    <div className="text-[11px] text-zinc-400">Olympus Hall 204-B · 08:30 PM Check-in</div>
                  </div>
                  <span className="text-emerald-400 font-bold bg-emerald-950/60 px-3 py-1 rounded-full text-[10px] border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-emerald-400" />
                    <span>Verified Present</span>
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#080E0A] border border-white/10 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">Tournament Travel Gate Pass</div>
                    <div className="text-[11px] text-zinc-400">USTA National Campus, Orlando · Nov 27–29</div>
                  </div>
                  <span className="text-zinc-200 font-bold bg-white/10 px-3 py-1 rounded-full text-[10px] border border-white/15">
                    Signed by Parent
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#080E0A] border border-white/10 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">Sports Medicine Clearance</div>
                    <div className="text-[11px] text-zinc-400">Dr. Maya Lin, PT · Full training load authorized</div>
                  </div>
                  <span className="text-emerald-400 font-bold bg-emerald-950/60 px-3 py-1 rounded-full text-[10px] border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-emerald-400" />
                    <span>Cleared</span>
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================
          5. BOTTOM CALL TO ACTION
          Monumental atmospheric finish with pure white pill button
          ========================================================= */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="scroll-card-reveal bg-gradient-to-b from-[#0D1912] to-[#080E0A] border border-white/15 rounded-3xl p-8 sm:p-14 shadow-2xl space-y-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,_rgba(16,185,129,0.15),transparent_70%)] pointer-events-none" />
          
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white">
            Ready to Elevate Your Athletic & Academic Potential?
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 max-w-2xl mx-auto font-normal">
            Applications are evaluated on competitive athletic track records, performance telemetry, and academic transcripts. Qualified candidates receive invitations for on-campus assessment trials.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2 relative z-10">
            <Link
              href="/admissions"
              className="rounded-full bg-white text-zinc-950 font-bold px-8 py-4 hover:bg-zinc-200 transition-all text-sm shadow-xl hover:scale-105 duration-200"
            >
              Start Online Application
            </Link>
            <Link
              href="/portal"
              className="rounded-full border border-white/20 bg-white/5 text-white font-semibold px-8 py-4 hover:bg-white/10 hover:border-white/30 backdrop-blur-md transition-all text-sm"
            >
              Explore Operations Portal
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
