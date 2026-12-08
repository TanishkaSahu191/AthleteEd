'use client';

import { useEffect, useCallback } from 'react';
import { Sun, Moon } from 'lucide-react';

const STORAGE_KEY = 'color-scheme';

function readStoredScheme() {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function getSystemDark() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function syncDocumentTheme() {
  if (typeof document === 'undefined') return;
  const stored = readStoredScheme();
  const isDark = stored ? stored === 'dark' : getSystemDark();

  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', stored ?? 'light dark');
  }

  document.documentElement.classList.toggle('dark', isDark);
}

export default function ThemeToggle({ className = '' }) {
  useEffect(() => {
    syncDocumentTheme();

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    // Update rendered theme ONLY when following system preference; never delete stored override
    const handleMediaChange = () => {
      syncDocumentTheme();
    };

    const handleStorageChange = (e) => {
      if (e.key === STORAGE_KEY || e.key === null) {
        syncDocumentTheme();
      }
    };

    mediaQuery.addEventListener('change', handleMediaChange);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleToggle = useCallback(() => {
    const systemScheme = getSystemDark() ? 'dark' : 'light';
    const stored = readStoredScheme();
    const currentRendered = stored || systemScheme;
    const target = currentRendered === 'dark' ? 'light' : 'dark';

    try {
      if (target !== systemScheme) {
        localStorage.setItem(STORAGE_KEY, target);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Storage blocked; still apply theme in DOM for current session
      const meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) meta.setAttribute('content', target);
      document.documentElement.classList.toggle('dark', target === 'dark');
      return;
    }

    syncDocumentTheme();
  }, []);

  return (
    <button
      type="button"
      data-theme-toggle=""
      onClick={handleToggle}
      title="Toggle light / dark theme"
      className={`inline-flex items-center justify-center p-2 rounded-full border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/15 hover:text-slate-950 dark:hover:text-white transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${className}`}
    >
      <span className="theme-option-to-light items-center gap-1.5">
        <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
        <span className="sr-only">Switch to light theme</span>
      </span>
      <span className="theme-option-to-dark items-center gap-1.5">
        <Moon className="w-4 h-4 text-slate-700" aria-hidden="true" />
        <span className="sr-only">Switch to dark theme</span>
      </span>
    </button>
  );
}
