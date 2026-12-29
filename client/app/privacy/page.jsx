import Link from 'next/link';
import { ShieldCheck, ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy | AthleteEd',
  description: 'How AthleteEd collects, uses, protects, and deletes student, parent, academic, medical, and payment data.'
};

export default function PrivacyPolicyPage() {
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
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Legal & Data Protection</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Privacy Policy</h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400">Last updated: December 29, 2026</p>
        </header>

        <div className="space-y-6 text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Information We Collect</h2>
            <p>
              When you register, apply for admission, or use the AthleteEd portal, we collect contact information (name, email, phone number),
              Google Sign-In profile identifiers (if you choose Google authentication), athletic and academic records, attendance,
              boarding leave requests, and injury/clearance notes logged by authorized sports medicine staff.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. How We Use Information</h2>
            <p>
              We use this information solely to operate academy admissions, coordinate conflict-free training and academic schedules,
              enable parent visibility and digital gate-pass approvals, monitor athlete safety, issue invoices and official receipts,
              and communicate important academy notices.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Payments & Third-Party Services</h2>
            <p>
              Online fee payments are processed through <strong>Razorpay</strong>. AthleteEd does not store your full card number,
              CVV, or UPI PIN. We store only payment references, order IDs, invoice statuses, and receipt metadata verified via
              server-side cryptographic signatures. Authentication uses Google OAuth 2.0 when selected, and data is stored securely in MongoDB Atlas over TLS.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. Student Privacy & Access Control</h2>
            <p>
              All portal endpoints enforce server-side role-based access control (RBAC) and account approval verification.
              Parents and students can access only their own linked records. Medical clearance notes are restricted to authorized medical staff,
              assigned coaches, administrators, and the student&apos;s guardian.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">5. Data Retention & Deletion Requests</h2>
            <p>
              You may request access, correction, or deletion of your personal data by emailing{' '}
              <a href="mailto:admissions@athleteed.com" className="font-semibold text-emerald-700 dark:text-emerald-400 underline">
                admissions@athleteed.com
              </a>
              . Certain financial or compliance records may be retained as required by applicable law.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
