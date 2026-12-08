'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  Lock,
  ArrowRight,
  LogOut,
  Loader2,
  Clock,
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import Link from 'next/link';

export default function ProtectedRoute({ children, allowedRoles = null }) {
  const { user, loading, isAuthenticated, logout, refreshUser } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [loading, isAuthenticated, router]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await refreshUser();
    setTimeout(() => setRefreshing(false), 800);
  };

  // Loading state while auth is being checked (Requirement 8)
  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-900/10 dark:bg-emerald-500/10 border border-blue-900/20 dark:border-emerald-500/30 flex items-center justify-center animate-pulse">
            <Loader2 className="w-8 h-8 text-blue-900 dark:text-emerald-400 animate-spin" />
          </div>
        </div>
        <h3 className="text-lg font-bold text-blue-950 dark:text-white">Verifying Security Session</h3>
        <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1 max-w-sm">
          Securing encrypted connection and checking role-based access credentials...
        </p>
      </div>
    );
  }

  // Not authenticated
  if (!isAuthenticated || !user) {
    return null; // Will redirect via useEffect
  }

  // Requirement: "the student and parent can only see the dashboard of their own only if their account is approved by the admin. admin has the complete access"
  if (user.role !== 'admin' && (user.role === 'student' || user.role === 'parent')) {
    const isApproved = user.approvalStatus === 'approved' || (user.status === 'active' && user.approvalStatus !== 'pending');
    if (!isApproved) {
      return (
        <div className="max-w-2xl mx-auto px-4 py-16 sm:py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-6 shadow-sm">
            <Clock className="w-8 h-8 animate-pulse text-amber-600" />
          </div>

          <span className="text-xs uppercase font-black tracking-wider px-3.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 inline-block mb-3">
            Institutional Approval Pending
          </span>

          <h1 className="text-2xl sm:text-3xl font-black text-blue-950 dark:text-white tracking-tight">
            Account Pending Administrator Approval
          </h1>

          <p className="text-slate-600 dark:text-zinc-300 mt-3 text-sm sm:text-base leading-relaxed max-w-lg mx-auto">
            Welcome, <strong className="text-blue-950 dark:text-white font-bold">{user.name}</strong>. Your account has been registered as a <strong className="text-blue-900 dark:text-emerald-400 uppercase">{user.role}</strong> (UID: <span className="font-mono text-xs">{user.uid}</span>).
          </p>

          <p className="text-slate-500 dark:text-zinc-400 mt-2 text-xs sm:text-sm leading-relaxed max-w-lg mx-auto">
            For academic compliance, child safeguarding, and boarding regulations, student and parent accounts can only access dashboards once verified and approved by the Academy Administrator (<strong className="text-slate-700 dark:text-zinc-200">Director Marcus Vance</strong>).
          </p>

          <div className="my-6 p-4 rounded-2xl bg-white border border-slate-200 text-left max-w-md mx-auto shadow-xs text-xs space-y-2">
            <div className="flex justify-between items-center py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Registered Email:</span>
              <span className="font-mono font-bold text-slate-800">{user.email}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Account Role:</span>
              <span className="font-bold text-blue-950 uppercase">{user.role}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Approval Status:</span>
              <span className="font-bold text-amber-700 uppercase bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                {user.approvalStatus || 'Pending Review'}
              </span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-slate-500 font-medium">Access Gate:</span>
              <span className="font-semibold text-slate-700">Admin Console Authorization Required</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleManualRefresh}
              disabled={refreshing}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold text-sm shadow-md transition-all disabled:opacity-70"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Checking Approval Status...' : 'Check Approval Status'}</span>
            </button>

            <button
              onClick={logout}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-sm transition-all"
            >
              <LogOut className="w-4 h-4 text-slate-500" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      );
    }
  }

  // Role authorization check (Requirement 6)
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 sm:py-24 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-6 shadow-sm">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <span className="text-xs uppercase font-black tracking-wider px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-200 inline-block mb-3">
          403 · Access Denied
        </span>

        <h1 className="text-2xl sm:text-3xl font-black text-blue-950 tracking-tight">
          Role Permission Required
        </h1>

        <p className="text-slate-600 mt-3 text-sm sm:text-base leading-relaxed">
          You are currently signed in as <strong className="text-blue-950 font-bold uppercase">{user.role}</strong> ({user.email}). 
          This section requires authorization from:
        </p>

        <div className="flex flex-wrap justify-center gap-2 mt-4">
          {allowedRoles.map((role) => (
            <span
              key={role}
              className="px-3 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 uppercase"
            >
              {role}
            </span>
          ))}
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/portal"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-950 text-white font-bold text-sm shadow-md transition-all"
          >
            <span>Go to My Authorized Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <button
            onClick={logout}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-sm transition-all"
          >
            <LogOut className="w-4 h-4 text-slate-500" />
            <span>Switch Account</span>
          </button>
        </div>
      </div>
    );
  }

  return children;
}
