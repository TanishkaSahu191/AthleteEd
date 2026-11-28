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
      image: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800&auto=format&fit=crop&q=80',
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
      image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&auto=format&fit=crop&q=80',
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
      image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&auto=format&fit=crop&q=80',
      features: [
        'Dr. Dish shooting machines with real-time arc analytics',
        'Plyometric vertical jump enhancement program',
        'Film breakdown & defensive schemes'
      ]
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 text-slate-900">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-black uppercase tracking-wider text-blue-800">Dual-Excellence Framework</span>
        <h1 className="text-3xl sm:text-5xl font-black text-blue-950">Athletic Pathways & Academic Curriculums</h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-medium">
          At AthleteEd, students do not compromise between championship sports training and college-preparatory academics. Our structured Long-Term Athletic Development (LTAD) framework operates in harmony with rigorous school milestones.
        </p>
      </div>

      {/* Dual Excellence Model */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-800">
            <Trophy className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-black text-blue-950">Long-Term Athletic Development (LTAD)</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
            Sport-specific training delivered by certified coaches and sports scientists. Emphasizes movement mechanics, force-velocity profiling, tactical decision-making, and injury risk reduction.
          </p>
          <ul className="text-xs text-slate-600 space-y-2 pt-2 font-medium">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" />
              <span>Foundation Movement Skills (FMS) and speed mechanics</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" />
              <span>Small squad sizes (1:8 coach-to-athlete ratio)</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" />
              <span>Tournament travel accompaniment & video telemetry</span>
            </li>
          </ul>
        </div>

        <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-800">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-black text-blue-950">Accredited College-Prep Academics</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
            Rigorous college-preparatory curriculum (Grades 8–12) with Honors, AP Physics, Calculus, and dual-enrollment college credits. Fully approved for NCAA collegiate eligibility.
          </p>
          <ul className="text-xs text-slate-600 space-y-2 pt-2 font-medium">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-indigo-700 shrink-0" />
              <span>100% Conflict-free timetable with zero training overlaps</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-indigo-700 shrink-0" />
              <span>Asynchronous hybrid study modules during tournament travel</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-indigo-700 shrink-0" />
              <span>Faculty-led evening tutoring & supervised study hall</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Sports Detail with Reference Pictures */}
      <div className="space-y-6">
        <h2 className="text-2xl font-black text-blue-950">Specialized Academy Programs</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sports.map((sp, i) => (
            <div
              key={i}
              className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-2xl hover:shadow-blue-950/40 hover:bg-[#071330] hover:border-blue-500/80 hover:-translate-y-1.5 transition-all duration-300 group"
            >
              <div>
                <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                  <Image
                    src={sp.image}
                    alt={sp.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex items-end p-4">
                    <span className="text-white font-black text-base drop-shadow-sm group-hover:text-blue-200 transition-colors duration-300">{sp.name}</span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="text-xs text-blue-700 group-hover:text-blue-400 font-bold mb-3 transition-colors duration-300">{sp.director}</div>

                  <div className="text-xs text-slate-600 group-hover:text-slate-300 space-y-1.5 mb-4 pb-4 border-b border-slate-100 group-hover:border-slate-800/80 font-medium transition-colors duration-300">
                    <div><strong className="text-slate-900 group-hover:text-white">Facilities:</strong> {sp.facilities}</div>
                    <div><strong className="text-slate-900 group-hover:text-white">Volume:</strong> {sp.trainingHours}</div>
                    <div><strong className="text-slate-900 group-hover:text-white">Pathway:</strong> {sp.pathway}</div>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-700 group-hover:text-slate-300 font-medium transition-colors duration-300">
                    {sp.features.map((feat, fi) => (
                      <div key={fi} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-700 group-hover:text-blue-400 shrink-0 mt-0.5 transition-colors duration-300" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2">
                <Link
                  href="/admissions"
                  className="w-full py-2.5 rounded-lg bg-blue-900 hover:bg-blue-600 text-white font-bold text-xs inline-flex items-center justify-center gap-2 shadow-xs group-hover:shadow-md transition-all duration-300"
                >
                  <span>Apply for {sp.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-blue-200" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
