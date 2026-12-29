import Link from 'next/link';
import { Mail, Phone, MapPin, Clock, ArrowLeft, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Contact & Support | AthleteEd',
  description: 'Contact AthleteEd admissions, parent support, and academy administration.'
};

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 text-slate-900 dark:text-white">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Back to Home</span>
      </Link>

      <div className="rounded-3xl bg-white dark:bg-[#0D1912] border border-slate-200 dark:border-white/10 shadow-sm p-6 sm:p-10 space-y-8">
        <header className="space-y-2 border-b border-slate-200 dark:border-white/10 pb-6">
          <span className="text-xs font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Support &amp; Admissions
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Contact AthleteEd</h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400">
            Reach our admissions, billing, and boarding teams for trials, account approvals, or payment inquiries.
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#080E0A] border border-slate-200 dark:border-white/10 space-y-2">
            <Mail className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="font-bold text-slate-900 dark:text-white">Email</h2>
            <a
              href="mailto:admissions@athleteed.com"
              className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
            >
              admissions@athleteed.com
            </a>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#080E0A] border border-slate-200 dark:border-white/10 space-y-2">
            <Phone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="font-bold text-slate-900 dark:text-white">Admissions Desk</h2>
            <p className="text-slate-600 dark:text-zinc-300 font-medium">+91 80000 00000</p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#080E0A] border border-slate-200 dark:border-white/10 space-y-2">
            <MapPin className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="font-bold text-slate-900 dark:text-white">Campus Address</h2>
            <p className="text-slate-600 dark:text-zinc-300">
              AthleteEd Sports Campus, Bengaluru, Karnataka, India
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-[#080E0A] border border-slate-200 dark:border-white/10 space-y-2">
            <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="font-bold text-slate-900 dark:text-white">Support Hours</h2>
            <p className="text-slate-600 dark:text-zinc-300">Mon – Sat · 9:00 AM – 6:00 PM IST</p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap gap-4 text-slate-600 dark:text-zinc-400 font-medium">
            <Link href="/privacy" className="hover:text-emerald-600 dark:hover:text-emerald-400 underline">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-emerald-600 dark:hover:text-emerald-400 underline">Terms &amp; Conditions</Link>
            <Link href="/refund-policy" className="hover:text-emerald-600 dark:hover:text-emerald-400 underline">Refund Policy</Link>
          </div>
          <Link
            href="/admissions"
            className="inline-flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
          >
            <span>Start Application</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
