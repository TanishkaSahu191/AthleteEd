'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  X,
  CreditCard,
  Smartphone,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  Download,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { buyCourseApi, getPaymentGatewayConfig } from '../lib/api';
import { formatINRPrice } from '../data/courses';
import { useAuth } from '../context/AuthContext';

const PAYMENT_METHODS = [
  { id: 'UPI / GPay / PhonePe', label: 'UPI / GPay / PhonePe', icon: Smartphone },
  { id: 'Credit / Debit Card', label: 'Credit / Debit Card', icon: CreditCard },
  { id: 'NetBanking', label: 'NetBanking', icon: Landmark }
];

export default function BuyCourseModal({ course, onClose }) {
  const { user } = useAuth();
  const [buyerName, setBuyerName] = useState(user?.name || '');
  const [buyerEmail, setBuyerEmail] = useState(user?.email || '');
  const [buyerPhone, setBuyerPhone] = useState(user?.phone || '');
  const [selectedMethod, setSelectedMethod] = useState(PAYMENT_METHODS[0].id);
  const [gatewayMode, setGatewayMode] = useState('loading');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (!course) return;
    setBuyerName(user?.name || '');
    setBuyerEmail(user?.email || '');
    setBuyerPhone(user?.phone || '');
    setError('');
    setReceipt(null);
    setSubmitting(false);

    getPaymentGatewayConfig()
      .then((cfg) => {
        setGatewayMode(cfg?.razorpayConfigured ? 'razorpay' : 'sandbox_verified');
      })
      .catch(() => {
        setGatewayMode('sandbox_verified');
      });
  }, [course, user]);

  useEffect(() => {
    if (!course) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [course, submitting, onClose]);

  if (!course) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!buyerName.trim() || !buyerEmail.trim()) {
      setError('Please enter your full name and email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await buyCourseApi({
        courseId: course.id,
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        buyerPhone: buyerPhone.trim(),
        paymentMethod: selectedMethod
      });
      setReceipt(res?.data || null);
    } catch (err) {
      setError(err?.message || 'Unable to complete payment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadReceipt = () => {
    if (!receipt) return;
    const lines = [
      'ATHLETEED ACADEMY — COURSE ENROLLMENT RECEIPT',
      '==============================================',
      `Mode            : ${receipt.mode === 'razorpay' ? 'Razorpay Verified' : 'Test / Demo Mode (No real money charged)'}`,
      `Course          : ${course.title}`,
      `Student / Buyer : ${buyerName}`,
      `Email           : ${buyerEmail}`,
      `Invoice ID      : ${receipt.invoiceId || receipt.invoiceNo}`,
      `Transaction Ref : ${receipt.transactionRef}`,
      `Payment Method  : ${receipt.paymentMethod || selectedMethod}`,
      `Amount          : ${formatINRPrice(receipt.amount || course.price)}`,
      `Status          : ${receipt.status || 'Paid'}`,
      `Date            : ${new Date().toLocaleString('en-IN')}`
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AthleteEd-${course.id}-${receipt.invoiceId || 'receipt'}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="buy-course-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#0D1912] border border-slate-200 dark:border-white/15 shadow-2xl text-slate-900 dark:text-white">
        {/* Header with Course Preview */}
        <div className="relative h-32 w-full overflow-hidden rounded-t-3xl bg-slate-900">
          <Image
            src={course.image}
            alt={course.title}
            fill
            className="object-cover opacity-70"
            sizes="(max-width: 640px) 100vw, 512px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080E0A] via-[#080E0A]/50 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close checkout modal"
            className="absolute top-3 right-3 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between gap-2">
            <div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                Course Enrollment
              </span>
              <h2 id="buy-course-title" className="text-xl font-black text-white leading-tight">
                {course.title}
              </h2>
            </div>
            <div className="text-right shrink-0">
              <div className="text-lg font-black text-emerald-400">{formatINRPrice(course.price)}</div>
              <div className="text-[10px] text-zinc-300">per {course.period}</div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {receipt ? (
            <div className="space-y-4 text-center py-2">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-500/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-black">Enrollment Confirmed!</h3>
                <p className="text-xs text-slate-600 dark:text-zinc-400">
                  {receipt.mode === 'razorpay'
                    ? 'Payment verified via Razorpay.'
                    : 'Test Mode Checkout — no real money was charged.'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#080E0A] border border-slate-200 dark:border-white/10 text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-zinc-400">Course</span>
                  <span className="font-bold">{course.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-zinc-400">Invoice ID</span>
                  <span className="font-mono font-bold">{receipt.invoiceId || receipt.invoiceNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-zinc-400">Transaction Ref</span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 break-all text-right max-w-[60%]">
                    {receipt.transactionRef}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 dark:border-white/10 pt-2">
                  <span className="text-slate-500 dark:text-zinc-400">Amount</span>
                  <span className="font-black text-sm">{formatINRPrice(receipt.amount || course.price)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  className="flex-1 py-3 px-4 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Receipt</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="py-3 px-6 rounded-full border border-slate-300 dark:border-white/15 font-semibold text-xs hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {gatewayMode === 'sandbox_verified' && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-[11px] font-semibold flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Test Mode Checkout active — no real money will be charged. Live Razorpay activates automatically once API keys are added.
                  </span>
                </div>
              )}

              {error && (
                <div role="alert" className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-3 text-xs">
                <div>
                  <label htmlFor="buyer-name" className="block font-bold text-slate-700 dark:text-zinc-200 mb-1">
                    Student / Full Name *
                  </label>
                  <input
                    id="buyer-name"
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    autoComplete="name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#080E0A] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="buyer-email" className="block font-bold text-slate-700 dark:text-zinc-200 mb-1">
                      Email Address *
                    </label>
                    <input
                      id="buyer-email"
                      type="email"
                      required
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="parent@example.com"
                      autoComplete="email"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#080E0A] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="buyer-phone" className="block font-bold text-slate-700 dark:text-zinc-200 mb-1">
                      Phone Number
                    </label>
                    <input
                      id="buyer-phone"
                      type="tel"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      autoComplete="tel"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#080E0A] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <fieldset className="space-y-2">
                <legend className="text-xs font-bold text-slate-700 dark:text-zinc-200">
                  Payment Method
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  {PAYMENT_METHODS.map((m) => {
                    const Icon = m.icon;
                    const active = selectedMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMethod(m.id)}
                        className={`p-2.5 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1.5 transition-colors ${
                          active
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#080E0A] text-slate-600 dark:text-zinc-400 hover:border-slate-300'
                        }`}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                        <span className="leading-tight text-center">{m.label.split(' / ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>
                      {gatewayMode === 'razorpay'
                        ? `Pay ${formatINRPrice(course.price)} via Razorpay`
                        : `Complete Test Payment (${formatINRPrice(course.price)})`}
                    </span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
