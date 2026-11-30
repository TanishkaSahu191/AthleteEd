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
    <header className="sticky top-0 z-50 bg-[#111827]/95 backdrop-blur-md border-b border-[#374151] text-white shadow-md">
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
              <span className="text-xl font-black tracking-tight text-white flex items-center gap-0.5">
                ATHLETE<span className="text-[#FF5A1F]">ED</span>
              </span>
              <span className="block text-[10px] tracking-wider uppercase text-slate-400 font-bold">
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
                      ? 'bg-[#FF5A1F]/15 text-[#FF5A1F] font-bold border border-[#FF5A1F]/30'
                      : 'text-slate-300 hover:text-white hover:bg-[#374151]/50'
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
                  className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold bg-[#FF5A1F] hover:bg-[#E04B14] text-white transition-all shadow-md shadow-[#FF5A1F]/20"
                >
                  <UserCheck className="w-3.5 h-3.5 text-white" />
                  <span className="hidden sm:inline">Portal</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-black/40 text-white border border-white/20">
                    {user.role}
                  </span>
                </Link>

                {/* Logout Button */}
                <button
                  onClick={logout}
                  title={`Sign out (${user.email})`}
                  className="p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold border border-[#374151] hover:bg-rose-950/40 hover:border-rose-500/50 text-slate-300 hover:text-rose-400 transition-colors flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-slate-300 hover:text-white hover:bg-[#374151]/50 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-bold bg-[#FF5A1F] hover:bg-[#E04B14] text-white transition-all shadow-md shadow-[#FF5A1F]/20"
                >
                  <span>Register</span>
                </Link>
              </div>
            )}

            <Link
              href="/admissions"
              className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold border border-[#374151] hover:border-[#FF5A1F] text-slate-200 hover:text-white hover:bg-[#374151]/40 transition-colors"
            >
              <span>Apply 2026</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#FF5A1F]" />
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-[#374151]/50 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-[#374151] space-y-1 animate-in slide-in-from-top-2 duration-200">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                    isActive
                      ? 'bg-[#FF5A1F]/15 text-[#FF5A1F] border border-[#FF5A1F]/30'
                      : 'text-slate-300 hover:text-white hover:bg-[#374151]/40'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            <div className="pt-2 px-4 space-y-2">
              {isAuthenticated && user ? (
                <div className="flex flex-col gap-2 pt-2 border-t border-[#374151]">
                  <div className="text-xs text-slate-400 font-medium">
                    Signed in as <strong className="text-white uppercase">{user.name} ({user.role})</strong>
                  </div>
                  <Link
                    href="/portal"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold bg-[#FF5A1F] text-white"
                  >
                    <span>Go to {user.role.toUpperCase()} Dashboard</span>
                  </Link>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold text-rose-400 border border-rose-500/30 bg-rose-950/20"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#374151]">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold border border-[#374151] text-slate-200 bg-[#111827]"
                  >
                    <span>Sign In</span>
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold bg-[#FF5A1F] text-white"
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
