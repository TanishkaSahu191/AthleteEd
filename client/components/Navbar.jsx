'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import {
  UserCheck,
  ArrowRight,
  Menu,
  X,
  LogOut,
  User,
  Shield,
  LogIn
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Programs', href: '/programs' },
    { name: 'Admissions', href: '/admissions' },
    { name: 'Campus Life', href: '/#boarding' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-900 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-11 h-11 relative flex items-center justify-center group-hover:scale-105 transition-transform">
              <Image
                src="/logo-icon.png"
                alt="AthleteEd Logo"
                width={48}
                height={48}
                className="w-11 h-11 object-contain drop-shadow-sm"
                priority
              />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-blue-950 flex items-center gap-0.5">
                ATHLETE<span className="text-emerald-600">ED</span>
              </span>
              <span className="block text-[10px] tracking-wider uppercase text-slate-500 font-bold">
                Complete Sports Management
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-900 font-bold border border-blue-200/60'
                      : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Action CTAs & Auth State */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                {/* Active Role & Portal Link */}
                <Link
                  href="/portal"
                  className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold bg-blue-900 hover:bg-blue-950 text-white transition-all shadow-md shadow-blue-900/20"
                >
                  <UserCheck className="w-3.5 h-3.5 text-blue-200" />
                  <span className="hidden sm:inline">Portal</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-blue-800 text-amber-300 border border-blue-700">
                    {user.role}
                  </span>
                </Link>

                {/* Logout Button */}
                <button
                  onClick={logout}
                  title={`Sign out (${user.email})`}
                  className="p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold border border-slate-200 hover:bg-rose-50 hover:border-rose-200 text-slate-600 hover:text-rose-700 transition-colors flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-slate-700 hover:text-blue-950 hover:bg-slate-100 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 text-blue-700" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-bold bg-blue-900 hover:bg-blue-950 text-white transition-all shadow-sm"
                >
                  <span>Register</span>
                </Link>
              </div>
            )}

            <Link
              href="/admissions"
              className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold border border-slate-300 hover:border-slate-500 text-slate-800 hover:bg-slate-50 transition-colors"
            >
              <span>Apply 2026</span>
              <ArrowRight className="w-3.5 h-3.5 text-blue-700" />
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:text-blue-950 hover:bg-slate-100 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-slate-100 space-y-1 animate-in slide-in-from-top-2 duration-200">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-900 border border-blue-200/60'
                      : 'text-slate-700 hover:text-blue-950 hover:bg-slate-50'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            <div className="pt-2 px-4 space-y-2">
              {isAuthenticated && user ? (
                <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
                  <div className="text-xs text-slate-500 font-medium">
                    Signed in as <strong className="text-blue-950 uppercase">{user.name} ({user.role})</strong>
                  </div>
                  <Link
                    href="/portal"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold bg-blue-900 text-white"
                  >
                    <span>Go to {user.role.toUpperCase()} Dashboard</span>
                  </Link>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold text-rose-600 border border-rose-200 bg-rose-50"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold border border-slate-300 text-slate-800 bg-slate-50"
                  >
                    <span>Sign In</span>
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold bg-blue-900 text-white"
                  >
                    <span>Register</span>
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
