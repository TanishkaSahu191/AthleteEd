import Link from 'next/link';
import { RotateCcw, ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Refund & Cancellation Policy | AthleteEd',
  description: 'Refund, cancellation, and duplicate payment resolution policy for AthleteEd tuition and boarding fees.'
};

export default function RefundPolicyPage() {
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
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Billing & Refunds</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Refund &amp; Cancellation Policy</h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400">Last updated: December 29, 2026</p>
        </header>

        <div className="space-y-6 text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Admission Cancellations Before Term Start</h2>
            <p>
              Families who withdraw an enrollment in writing at least 15 days prior to the start of the academic/training term are
              eligible for a refund of prepaid tuition and boarding fees, minus any non-refundable registration or trial assessment fee.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Mid-Term Withdrawals & Medical Deferrals</h2>
            <p>
              Fees for terms already in progress are generally non-refundable. In the event of a documented long-term medical injury,
              families may request a prorated fee credit or term deferral reviewed by academy administration.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Duplicate or Failed Transactions</h2>
            <p>
              If your account is debited twice or debited for a payment whose invoice remains Pending, please share the invoice number
              and Razorpay Payment ID with our support team. Confirmed duplicate or failed captures are refunded automatically to
              the original payment source within <strong>5–7 business days</strong>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. How to Request a Refund</h2>
            <p>
              Email{' '}
              <a href="mailto:admissions@athleteed.com" className="font-semibold text-emerald-700 dark:text-emerald-400 underline">
                admissions@athleteed.com
              </a>{' '}
              with the student name, invoice number, payment date, and transaction reference. Our finance desk responds within
              2 business days.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
