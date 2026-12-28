'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { HelpCircle, ArrowRight } from 'lucide-react';

const FAQ_ITEMS = [
  {
    id: 'faq-schedule',
    category: 'Academics & Training',
    question: 'How does AthleteEd balance elite sports training with accredited academics?',
    answer:
      'Every student-athlete follows a synchronized daily schedule pairing morning conditioning and afternoon tactical training with morning Honors and AP coursework—eliminating timetable conflicts while keeping college-prep academics on track.'
  },
  {
    id: 'faq-sports',
    category: 'Programs',
    question: 'Which sports programs and training tracks are offered?',
    answer:
      'AthleteEd runs specialized pathways for Tennis, Elite Football (Soccer), Basketball Prep, Olympic Swimming, Track & Field Athletics, and Golf Performance across residential boarding and high-performance academy cohorts.'
  },
  {
    id: 'faq-admissions',
    category: 'Admissions',
    question: 'How do admissions applications and assessment trials work?',
    answer:
      'You can submit an application online through the Admissions page. Each submission enters our Admissions Review Pipeline, where coaches and administrators schedule an on-campus assessment trial and academic review before placement.'
  },
  {
    id: 'faq-approval',
    category: 'Portal Access',
    question: 'How does account approval work after signing up or using Google Sign-In?',
    answer:
      'New student registrations start in a pending review state for campus safety. Once an administrator approves the account and links an assigned coach, portal features unlock automatically without requiring you to re-register.'
  },
  {
    id: 'faq-parents',
    category: 'Parent Portal',
    question: 'What can parents monitor from the Parent 360° Dashboard?',
    answer:
      'Parents receive live visibility into hostel roll-call verification, digital tournament travel gate passes with direct sign-off, sports medicine clearance statuses, academic schedules, and fee payments.'
  },
  {
    id: 'faq-boarding',
    category: 'Boarding & Safety',
    question: 'Are residential boarding, nutrition, and medical care included on campus?',
    answer:
      'Yes. Residential athletes live on the Olympus Campus with round-the-clock pastoral supervision, dietitian-curated performance meals, evening faculty study halls, and a 24-hour on-site sports medicine clinic.'
  },
  {
    id: 'faq-telemetry',
    category: 'Sports Science',
    question: 'How do coaches and medical staff track performance telemetry and recovery?',
    answer:
      'Medical staff log injury clearances and workload restrictions directly in the platform, synced in real time with coach attendance, session telemetry, and athlete readiness dashboards to prevent overtraining.'
  }
];

export default function FaqSection() {
  const containerRef = useRef(null);
  const [allExpanded, setAllExpanded] = useState(false);

  const syncExpandedState = () => {
    const container = containerRef.current;
    if (!container) return;
    const items = container.querySelectorAll('details');
    if (items.length === 0) return;
    setAllExpanded(Array.from(items).every((el) => el.open));
  };

  const handleToggleAll = () => {
    const container = containerRef.current;
    if (!container) return;
    const nextState = !allExpanded;
    container.querySelectorAll('details').forEach((el) => {
      el.open = nextState;
    });
    setAllExpanded(nextState);
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div className="space-y-2 text-left">
          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Common Questions</span>
          </span>
          <h2
            id="faq-heading"
            className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white"
          >
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-600 dark:text-zinc-400 font-normal max-w-xl">
            Everything parents, student-athletes, and coaches ask about admissions, boarding life, and portal access.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleAll}
          aria-expanded={allExpanded}
          className="self-start sm:self-auto shrink-0 min-h-[40px] px-4 py-2 rounded-full border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0D1912] text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:border-emerald-500/50 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 focus-visible:outline-offset-2"
        >
          {allExpanded ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      <div ref={containerRef} className="faq-accordion space-y-3">
        {FAQ_ITEMS.map((item) => (
          <details
            key={item.id}
            id={item.id}
            onToggle={syncExpandedState}
            className="group rounded-2xl bg-white dark:bg-[#0D1912] border border-slate-200 dark:border-white/10 shadow-sm hover:border-emerald-500/40 dark:hover:border-emerald-500/35 open:border-emerald-500/50 dark:open:border-emerald-500/45 transition-colors"
          >
            <summary className="faq-summary min-h-[52px] px-5 py-4 text-sm sm:text-base font-bold text-slate-900 dark:text-white cursor-pointer select-none rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 focus-visible:outline-offset-2">
              <span className="flex-1 text-left leading-snug">{item.question}</span>
              <span className="hidden sm:inline-flex shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-500/25">
                {item.category}
              </span>
            </summary>

            <div className="faq-answer px-5 pb-5 pt-0 pl-11 text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
              <p className="border-t border-slate-100 dark:border-white/[0.06] pt-3">
                {item.answer}
              </p>
            </div>
          </details>
        ))}
      </div>

      <div className="mt-8 p-5 rounded-2xl bg-slate-100/90 dark:bg-[#0D1912]/70 border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300">
          <span className="font-bold text-slate-900 dark:text-white">Still have questions for our admissions team?</span>{' '}
          Reach out at{' '}
          <a
            href="mailto:admissions@athleteed.com"
            className="font-semibold text-emerald-700 dark:text-emerald-400 underline underline-offset-4 hover:text-emerald-600"
          >
            admissions@athleteed.com
          </a>
          .
        </div>
        <Link
          href="/admissions"
          className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-300"
        >
          <span>Apply for Trial</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
