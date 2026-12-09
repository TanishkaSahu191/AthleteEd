'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '../../context/AuthContext';
import { isDemoModeEnabled } from '../../lib/api';
import GoogleSignInButton from '../../components/GoogleSignInButton';
import { AlertCircle, KeyRound, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await login(email, password);

      if (res && res.user) {
        if (res.user.role === 'admin') {
          router.push('/portal?tab=admissions');
        } else if (res.user.role === 'coach') {
          router.push('/portal');
        } else if (res.user.role === 'parent') {
          router.push('/portal?tab=timetable');
        } else {
          router.push('/portal?tab=timetable');
        }
      } else {
        router.push('/portal');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(
        err.message ||
        err.response?.data?.message ||
        'Unable to sign in. Please verify your credentials or select a demo account below.'
      );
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
    <div
      className="theme-surface-dark relative min-h-[92vh] sm:min-h-screen flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-zinc-950 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/images/battle-ropes.jpg')" }}
    >
      {/* Cinematic Moody Dark Overlay / Vignette matching reference */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/85 backdrop-blur-[0.5px]" />

      {/* Floating Centered Dark Card Inspired by Reference Image */}
      <div className="relative z-10 w-full max-w-[390px] bg-black/95 sm:bg-black/92 backdrop-blur-md rounded-[28px] border border-white/10 p-7 sm:p-8 shadow-2xl shadow-black/95 text-white animate-in fade-in zoom-in-95 duration-200">
        
        {/* Brand Header inspired by "FIT LIFE" athletic bold styling */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[#FF5A1F] flex items-center justify-center p-1.5 shadow-md">
              <Image
                src="/logo-icon.png"
                alt="AthleteEd Logo"
                width={28}
                height={28}
                className="w-full h-full object-contain filter invert brightness-200"
                priority
              />
            </div>
            <span className="text-2xl font-black italic tracking-tighter text-[#FF5A1F]">
              ATHLETE
            </span>
            <span className="text-2xl font-black italic tracking-tighter text-white">
              ED
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Log In
          </h1>
          <p className="mt-1 text-xs text-zinc-400 font-normal">
            Enter your username and password below
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mt-4 flex items-center gap-2 p-3 rounded-xl bg-rose-950/70 border border-rose-500/50 text-rose-300 text-xs animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span className="leading-snug">{error}</span>
          </div>
        )}

        {/* Form fields matching exact reference layout */}
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          
          {/* Username / Email Field */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              USERNAME
            </label>
            <input
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Username"
              className="w-full px-4 py-3 rounded-xl bg-white text-slate-900 placeholder-zinc-400 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF5A1F] transition-all shadow-inner"
            />
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              PASSWORD
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-4 pr-11 py-3 rounded-xl bg-white text-slate-900 placeholder-zinc-400 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF5A1F] transition-all shadow-inner"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-400 hover:text-zinc-700 transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Forgot password link below password input */}
            <div className="mt-1.5 text-left">
              <Link
                href="/forgot-password"
                className="text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          {/* Action Button: Red-orange vibrant button matching reference */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-[#FF5A1F] hover:bg-[#E04B14] active:scale-[0.98] text-white font-extrabold text-sm shadow-lg shadow-[#FF5A1F]/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FF5A1F] transition-all flex items-center justify-center gap-2 mt-5 disabled:opacity-75 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                <span>Authenticating...</span>
              </span>
            ) : (
              <span>Log In</span>
            )}
          </button>
        </form>

        {/* Google Sign-In Divider & Button */}
        <div className="mt-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">or</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>
          <GoogleSignInButton theme="outline" text="signin_with" onError={setError} />
        </div>

        {/* Footer: Don't have an account? Sign up */}
        <p className="mt-6 text-xs text-zinc-400 text-center font-normal">
          Don't have an account?{' '}
          <Link
            href="/signup"
            className="font-bold text-[#FF5A1F] hover:underline transition-colors"
          >
            Sign up
          </Link>
        </p>

        {/* Evaluation Demo Assistant (Gated by NEXT_PUBLIC_DEMO_MODE) */}
        {isDemoModeEnabled && (
          <div className="mt-6 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <KeyRound className="w-3 h-3 text-[#FF5A1F]" />
                <span>Demo Accounts</span>
              </span>
              <span className="text-[9px] text-zinc-500 font-normal">1-click fill</span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 text-center">
              <button
                type="button"
                onClick={() => fillQuickCredentials('admin@athleteed.com', 'Admin@123456')}
                className="py-1.5 px-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 hover:border-[#FF5A1F]/50 text-[10px] font-bold text-zinc-300 hover:text-white transition-all truncate"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => fillQuickCredentials('coach@athleteed.com', 'Admin@123456')}
                className="py-1.5 px-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 hover:border-[#FF5A1F]/50 text-[10px] font-bold text-zinc-300 hover:text-white transition-all truncate"
              >
                Coach
              </button>
              <button
                type="button"
                onClick={() => fillQuickCredentials('parent@athleteed.com', 'Parent@123456')}
                className="py-1.5 px-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 hover:border-[#FF5A1F]/50 text-[10px] font-bold text-zinc-300 hover:text-white transition-all truncate"
              >
                Parent
              </button>
              <button
                type="button"
                onClick={() => fillQuickCredentials('student@athleteed.com', 'Student@123456')}
                className="py-1.5 px-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 hover:border-[#FF5A1F]/50 text-[10px] font-bold text-zinc-300 hover:text-white transition-all truncate"
              >
                Student
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
