'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { forgotPasswordApi } from '../../lib/api';
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ShieldCheck
} from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Please provide your registered email address.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await forgotPasswordApi(email);
      setMessage(res?.message || 'Password reset link sent successfully.');
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Unable to process request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#0a0e17] to-[#111827]">
      <div className="max-w-md w-full bg-[#111827] text-white p-8 sm:p-10 rounded-3xl border border-[#374151] shadow-2xl shadow-black/60">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#FF5A1F]/15 mb-4 border border-[#FF5A1F]/30 shadow-md">
            <Image
              src="/logo-icon.png"
              alt="AthleteEd Logo"
              width={48}
              height={48}
              className="w-12 h-12 object-contain drop-shadow-sm"
              priority
            />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Reset Password · ATHLETE<span className="text-[#FF5A1F]">ED</span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-400 font-medium">
            Complete Sports Management · Enter your registered email to receive recovery instructions.
          </p>
        </div>

        {submitted ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#FF5A1F]/15 border border-[#FF5A1F]/30 text-[#FF5A1F] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white">Instructions Dispatched</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {message}
            </p>
            <div className="p-3.5 bg-[#1F2937] border border-[#374151] rounded-xl text-xs text-slate-400">
              For security compliance, reset tokens expire in 30 minutes. Check your junk folder if not received.
            </div>
            <div className="pt-4">
              <Link
                href="/login"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-[#FF5A1F] hover:bg-[#E04B14] transition-all shadow-md shadow-[#FF5A1F]/20"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to Sign In</span>
              </Link>
            </div>
          </div>
        ) : (
          <form className="space-y-5" onSubmit={handleSubmit}>
            {error && (
              <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs sm:text-sm">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                Registered Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@athleteed.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#374151] bg-[#1F2937] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A1F] focus:border-transparent transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white bg-[#FF5A1F] hover:bg-[#E04B14] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FF5A1F] transition-all shadow-lg shadow-[#FF5A1F]/25 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Sending Instructions...</span>
                </span>
              ) : (
                <>
                  <span>Send Reset Link</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-center pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-[#FF5A1F] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
