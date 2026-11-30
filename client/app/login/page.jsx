'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '../../context/AuthContext';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  KeyRound,
  UserCheck
} from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide both your registered email and password.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await login(email, password);
      if (res?.user) {
        // Redirect to matching portal view
        router.push('/portal');
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillQuickCredentials = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#0a0e17] to-[#111827]">
      <div className="max-w-md w-full space-y-8 bg-[#111827] text-white p-8 sm:p-10 rounded-3xl border border-[#374151] shadow-2xl shadow-black/60">
        {/* Brand Header */}
        <div className="text-center">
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
            ATHLETE<span className="text-[#FF5A1F]">ED</span> Portal Login
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-400 font-medium">
            Complete Sports Management · Sign in with your verified credentials.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs sm:text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Email Address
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

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-[#FF5A1F] hover:text-[#FF7A47] transition-colors"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#374151] bg-[#1F2937] text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A1F] focus:border-transparent transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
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
                <span>Authenticating...</span>
              </span>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Credentials Assistant */}
        <div className="pt-4 border-t border-[#374151]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[#FF5A1F]" />
              <span>Seed Accounts for Evaluation</span>
            </span>
            <span className="text-[10px] text-slate-400 font-medium">Click to fill</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillQuickCredentials('admin@athleteed.com', 'Admin@123456')}
              className="text-left p-2 rounded-lg border border-[#374151] bg-[#1F2937] hover:border-[#FF5A1F] transition-colors"
            >
              <div className="text-[11px] font-bold text-white">Admin</div>
              <div className="text-[9px] text-[#FF5A1F] truncate font-mono">admin@...</div>
            </button>

            <button
              type="button"
              onClick={() => fillQuickCredentials('parent@athleteed.com', 'Parent@123456')}
              className="text-left p-2 rounded-lg border border-[#374151] bg-[#1F2937] hover:border-[#FF5A1F] transition-colors"
            >
              <div className="text-[11px] font-bold text-white">Parent</div>
              <div className="text-[9px] text-[#FF5A1F] truncate font-mono">parent@...</div>
            </button>

            <button
              type="button"
              onClick={() => fillQuickCredentials('student@athleteed.com', 'Student@123456')}
              className="text-left p-2 rounded-lg border border-[#374151] bg-[#1F2937] hover:border-[#FF5A1F] transition-colors"
            >
              <div className="text-[11px] font-bold text-white">Student</div>
              <div className="text-[9px] text-[#FF5A1F] truncate font-mono">student@...</div>
            </button>
          </div>
        </div>

        {/* Sign up prompt */}
        <div className="text-center pt-2">
          <p className="text-xs text-slate-400">
            Need a new student-athlete account?{' '}
            <Link
              href="/signup"
              className="font-bold text-[#FF5A1F] hover:text-[#FF7A47] underline underline-offset-2"
            >
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
