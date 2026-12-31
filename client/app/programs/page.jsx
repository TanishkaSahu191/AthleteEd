'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Trophy, BookOpen, ArrowRight, CheckCircle2, CreditCard } from 'lucide-react';
import BuyCourseModal from '../../components/BuyCourseModal';
import { COURSES, formatINRPrice } from '../../data/courses';

export default function ProgramsPage() {
  const [selectedCourse, setSelectedCourse] = useState(null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 text-slate-900 dark:text-white transition-colors duration-200">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-600/25 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-xs font-semibold uppercase tracking-wider">
          Dual-Excellence Model
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Athletic Pathways &amp; Academics
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed font-normal">
          World-class sports development and college-preparatory academics, seamlessly balanced in one schedule.
        </p>
      </div>

      {/* Dual Excellence Model */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 rounded-3xl bg-white dark:bg-[#0D1912] border border-slate-200 dark:border-white/10 shadow-lg dark:shadow-xl space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Trophy className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Athletic Development (LTAD)</h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed font-normal">
            Structured training led by certified coaches and sports scientists, focused on athletic fundamentals, tactical decision-making, and injury prevention.
          </p>
          <ul className="text-xs text-slate-700 dark:text-zinc-300 space-y-2 pt-2 font-normal">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>1:8 Coach-to-athlete ratio for personalized training</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Speed mechanics and functional movement screening</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Tournament travel coaching and video analytics</span>
            </li>
          </ul>
        </div>

        <div className="p-8 rounded-3xl bg-white dark:bg-[#0D1912] border border-slate-200 dark:border-white/10 shadow-lg dark:shadow-xl space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">College-Prep Academics</h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed font-normal">
            Accredited curriculum (Grades 8–12) with Honors and AP courses, approved for NCAA collegiate eligibility.
          </p>
          <ul className="text-xs text-slate-700 dark:text-zinc-300 space-y-2 pt-2 font-normal">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Conflict-free schedule with zero training overlaps</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Hybrid coursework during tournament travel</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Faculty-led evening tutoring and study hall</span>
            </li>
          </ul>
        </div>
      </div>

      {/* All 6 Sports Courses */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Specialized Academy Programs (6 Courses)</h2>
          <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
            Transparent per-term pricing · Instant online enrollment receipt
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {COURSES.map((sp) => (
            <div
              key={sp.id}
              className="rounded-3xl bg-white dark:bg-[#0D1912] border border-slate-200 dark:border-white/10 shadow-lg dark:shadow-xl overflow-hidden flex flex-col justify-between hover:border-emerald-500/40 hover:-translate-y-1.5 transition-all duration-300 group"
            >
              <div>
                <div className="relative h-48 w-full bg-slate-900 dark:bg-[#080E0A] overflow-hidden">
                  <Image
                    src={sp.image}
                    alt={sp.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500 brightness-95"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 dark:from-[#0D1912] via-transparent to-transparent flex items-end justify-between p-4 gap-2">
                    <span className="text-white font-bold text-lg drop-shadow-sm">{sp.title}</span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-600/90 text-white font-black text-xs shrink-0 shadow">
                      {formatINRPrice(sp.price)}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mb-3">{sp.director}</div>

                  <div className="text-xs text-slate-600 dark:text-zinc-400 space-y-1.5 mb-4 pb-4 border-b border-slate-200 dark:border-white/10 font-normal">
                    <div><strong className="text-slate-900 dark:text-white">Facilities:</strong> {sp.facilities}</div>
                    <div><strong className="text-slate-900 dark:text-white">Volume:</strong> {sp.trainingHours}</div>
                    <div><strong className="text-slate-900 dark:text-white">Pathway:</strong> {sp.level}</div>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-700 dark:text-zinc-300 font-normal">
                    {sp.features.map((feat, fi) => (
                      <div key={fi} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedCourse(sp)}
                  className="w-full py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/20"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Buy Course — {formatINRPrice(sp.price)}</span>
                </button>
                <Link
                  href="/admissions"
                  className="w-full py-2.5 rounded-full border border-slate-300 dark:border-white/15 text-slate-700 dark:text-zinc-200 hover:border-emerald-500/50 font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-all"
                >
                  <span>Apply for Trial</span>
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      <BuyCourseModal course={selectedCourse} onClose={() => setSelectedCourse(null)} />
    </div>
  );
}
