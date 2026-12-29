import Link from 'next/link';
import { FileText, ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Terms & Conditions | AthleteEd',
  description: 'Terms governing use of the AthleteEd academy platform, admissions, residential boarding, and fee payments.'
};

export default function TermsPage() {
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
          <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Terms of Service</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Terms &amp; Conditions</h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400">Last updated: December 29, 2026</p>
        </header>

        <div className="space-y-6 text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Acceptance & Account Approval</h2>
            <p>
              By accessing AthleteEd, you agree to these Terms. New student and parent accounts begin in a pending review state and
              must be verified and approved by an academy administrator before full portal features are enabled.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Accurate Information & Safety</h2>
            <p>
              Applicants and guardians must provide accurate personal, emergency contact, and medical disclosure details.
              Participation in training sessions and competitive travel is subject to medical clearance issued by academy sports medicine staff.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Boarding & Code of Conduct</h2>
            <p>
              Residential student-athletes agree to follow campus curfew rules, biometric roll-call verification, digital gate-pass
              approvals for off-campus travel, and respectful conduct toward coaches, faculty, and peers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. Tuition, Fees & Receipts</h2>
            <p>
              Fee invoices are billed in INR (unless explicitly stated otherwise on an invoice) and must be settled through authorized
              online checkout (Razorpay) or recorded directly by academy administration. See our{' '}
              <Link href="/refund-policy" className="font-semibold text-emerald-700 dark:text-emerald-400 underline">
                Refund &amp; Cancellation Policy
              </Link>{' '}
              for withdrawal and refund rules.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">5. Acceptable Platform Use</h2>
            <p>
              Users may not attempt to bypass access controls, impersonate another role, tamper with payment signatures,
              or share account credentials. Accounts violating these Terms may be suspended.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">6. Contact</h2>
            <p>
              For questions regarding these Terms, contact{' '}
              <a href="mailto:admissions@athleteed.com" className="font-semibold text-emerald-700 dark:text-emerald-400 underline">
                admissions@athleteed.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
