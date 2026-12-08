import Link from 'next/link';
import Image from 'next/image';
import { Trophy, BookOpen, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function ProgramsPage() {
  const sports = [
    {
      name: 'Tennis Academy',
      director: 'Coach David Miller (Ex-ATP)',
      facilities: '12 Clay Courts, 8 Hard Courts, Indoor Arena',
      trainingHours: '22 hrs / week',
      pathway: 'ITF Juniors, UTR, NCAA Division I, ATP/WTA Tour',
      image: '/images/tennis.jpg',
      features: [
        'High-speed video biomechanics (PlaySight)',
        'Customized racket stringing & equipment lab',
        'Tactical match psychology & tournament travel coaching'
      ]
    },
    {
      name: 'Elite Football (Soccer)',
      director: 'Coach Marcus Vance (UEFA Pro License)',
      facilities: '3 FIFA Quality Pro Turf pitches, 2 Natural Grass',
      trainingHours: '20 hrs / week',
      pathway: 'MLS Next, European Academy Showcases, NCAA',
      image: '/images/football.jpg',
      features: [
        'GPS load monitoring (Catapult sports tracking)',
        'Positional tactical analysis & set-piece mastery',
        'Goalkeeping specialist squad training'
      ]
    },
    {
      name: 'Basketball Varsity Prep',
      director: 'Coach Jamal Harris (Former D1 Coach)',
      facilities: '4 NCAA Regulation Hardwood Courts',
      trainingHours: '20 hrs / week',
      pathway: 'Nike EYBL Circuit, National Prep Championship, NCAA D1',
      image: '/images/basketball.jpg',
      features: [
        'Dr. Dish shooting machines with real-time arc analytics',
        'Plyometric vertical jump enhancement program',
        'Film breakdown & defensive schemes'
      ]
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 text-slate-900 dark:text-white transition-colors duration-200">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-emerald-600/25 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-xs font-semibold uppercase tracking-wider">
          Dual-Excellence Model
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Athletic Pathways & Academics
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

      {/* Sports Detail with Reference Pictures */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Specialized Academy Programs</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sports.map((sp, i) => (
            <div
              key={i}
              className="rounded-3xl bg-white dark:bg-[#0D1912] border border-slate-200 dark:border-white/10 shadow-lg dark:shadow-xl overflow-hidden flex flex-col justify-between hover:border-emerald-500/40 hover:-translate-y-1.5 transition-all duration-300 group"
            >
              <div>
                <div className="relative h-48 w-full bg-slate-900 dark:bg-[#080E0A] overflow-hidden">
                  <Image
                    src={sp.image}
                    alt={sp.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500 brightness-95"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 dark:from-[#0D1912] via-transparent to-transparent flex items-end p-4">
                    <span className="text-white font-bold text-lg drop-shadow-sm">{sp.name}</span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mb-3">{sp.director}</div>

                  <div className="text-xs text-slate-600 dark:text-zinc-400 space-y-1.5 mb-4 pb-4 border-b border-slate-200 dark:border-white/10 font-normal">
                    <div><strong className="text-slate-900 dark:text-white">Facilities:</strong> {sp.facilities}</div>
                    <div><strong className="text-slate-900 dark:text-white">Volume:</strong> {sp.trainingHours}</div>
                    <div><strong className="text-slate-900 dark:text-white">Pathway:</strong> {sp.pathway}</div>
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

              <div className="px-6 pb-6 pt-2">
                <Link
                  href="/admissions"
                  className="w-full py-3 rounded-full bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 font-bold text-xs inline-flex items-center justify-center gap-2 transition-all shadow-md"
                >
                  <span>Apply for {sp.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-white dark:text-zinc-950" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
