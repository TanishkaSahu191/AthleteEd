'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import {
  UserCheck,
  Menu,
  X,
  LogOut,
  LogIn
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  const navLinks = [
    { name: 'Features', href: '/#features' },
    { name: 'Programs', href: '/programs' },
    { name: 'Admissions', href: '/admissions' },
    { name: 'Campus Life', href: '/#boarding' },
    { name: 'FAQ', href: '/#faq' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/85 dark:bg-[#080E0A]/85 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/[0.08] text-slate-900 dark:text-white transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo inspired by NORVA aesthetic */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 relative flex items-center justify-center group-hover:scale-105 transition-transform">
              <Image
                src="/logo-icon.png"
                alt="AthleteEd Logo"
                width={44}
                height={44}
                className="w-10 h-10 object-contain drop-shadow-[0_0_12px_rgba(16,185,129,0.25)] dark:drop-shadow-[0_0_12px_rgba(16,185,129,0.35)]"
                priority
              />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-0.5">
                ATHLETE<span className="text-emerald-600 dark:text-[#10B981]">ED</span>
              </span>
              <span className="block text-[9px] tracking-widest uppercase text-emerald-700 dark:text-emerald-400/90 font-bold">
                Complete Sports Management
              </span>
            </div>
          </Link>

          {/* Desktop Floating Pill Nav */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2 px-5 py-2 rounded-full border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] backdrop-blur-xl shadow-sm dark:shadow-lg dark:shadow-black/40">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`px-4 py-1.5 rounded-full text-xs lg:text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white text-slate-900 font-semibold shadow-xs dark:bg-white/15 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-white/[0.06]'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Action CTAs, Theme Toggle & Auth State */}
          <div className="flex items-center space-x-2.5 sm:space-x-3">
            <ThemeToggle />

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                {/* Active Role & Portal Link */}
                <Link
                  href="/portal"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 transition-all shadow-md hover:scale-[1.02]"
                >
                  <UserCheck className="w-3.5 h-3.5 text-white dark:text-zinc-950" />
                  <span className="hidden sm:inline">Portal</span>
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-500/30">
                    {user.role}
                  </span>
                </Link>

                {/* Logout Button */}
                <button
                  onClick={logout}
                  title={`Sign out (${user.email})`}
                  className="p-2 sm:px-3 sm:py-2 rounded-full text-xs font-semibold border border-slate-200 dark:border-white/10 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:border-rose-300 dark:hover:border-rose-500/50 text-slate-600 dark:text-zinc-300 hover:text-rose-700 dark:hover:text-rose-400 transition-colors flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-slate-700 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1 px-5 py-2 rounded-full text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 transition-all shadow-md hover:scale-[1.02]"
                >
                  <span>Apply Now</span>
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-full border border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-slate-200 dark:border-white/10 space-y-2 animate-in slide-in-from-top-2 duration-200">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-2.5 rounded-2xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-slate-100 text-slate-900 font-bold dark:bg-white/15 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-white/[0.05]'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            <div className="pt-3 px-2 space-y-2">
              {isAuthenticated && user ? (
                <div className="flex flex-col gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                  <div className="text-xs text-slate-500 dark:text-zinc-400 font-medium px-2">
                    Signed in as <strong className="text-slate-900 dark:text-white uppercase">{user.name} ({user.role})</strong>
                  </div>
                  <Link
                    href="/portal"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-3 rounded-full text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    <span>Go to {user.role.toUpperCase()} Dashboard</span>
                  </Link>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full text-xs font-semibold text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-950/20"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full text-xs font-semibold border border-slate-200 dark:border-white/15 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/10"
                  >
                    <span>Sign In</span>
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    <span>Apply Now</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
