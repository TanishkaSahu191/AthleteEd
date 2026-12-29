import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-100 dark:bg-[#050906] border-t border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 text-sm transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-2xl bg-white dark:bg-[#0D1912] border border-slate-200 dark:border-white/10 p-1.5 flex items-center justify-center shadow-sm dark:shadow-md">
                <Image
                  src="/logo-icon.png"
                  alt="AthleteEd Logo"
                  width={36}
                  height={36}
                  className="w-full h-full object-contain drop-shadow-[0_0_8px_rgba(16,185,129,0.25)] dark:drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]"
                />
              </div>
              <div>
                <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  ATHLETE<span className="text-emerald-600 dark:text-[#10B981]">ED</span>
                </span>
                <span className="block text-[9px] text-emerald-700 dark:text-emerald-400 font-bold tracking-widest uppercase">
                  Complete Sports Management
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed font-normal">
              Premier sports academy uniting elite athletic training with accredited college-prep academics.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-zinc-300 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-[#10B981]" />
              <span>Accredited Boarding & Athletic Institution</span>
            </div>
          </div>

          {/* Programs */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">Athletic Pathways</h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-zinc-400">
              <li><Link href="/programs" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Tennis Performance Academy</Link></li>
              <li><Link href="/programs" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Elite Football Development</Link></li>
              <li><Link href="/programs" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Basketball Varsity Prep</Link></li>
              <li><Link href="/programs" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Olympic Swimming Program</Link></li>
              <li><Link href="/programs" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Middle & Sprint Track Athletics</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">Admissions & Portal</h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-zinc-400">
              <li><Link href="/admissions" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Online Student Application</Link></li>
              <li><Link href="/portal" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Parent 360° Dashboard</Link></li>
              <li><Link href="/portal" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Student Timetable View</Link></li>
              <li><Link href="/portal" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Admin Admissions Review Pipeline</Link></li>
              <li><Link href="/#faq" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Frequently Asked Questions</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3">Campus & Contact</h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-zinc-400">
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-[#10B981]" />
                <span>Bengaluru Sports Campus, India</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-[#10B981]" />
                <span>+91 80000 00000</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-emerald-600 dark:text-[#10B981]" />
                <a href="mailto:admissions@athleteed.com" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                  admissions@athleteed.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200 dark:border-white/[0.08] flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-zinc-500 gap-4">
          <p>© 2026 AthleteEd Academy Inc. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-slate-600 dark:text-zinc-400 font-medium">
            <Link href="/privacy" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Terms &amp; Conditions</Link>
            <Link href="/refund-policy" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Refund Policy</Link>
            <Link href="/contact" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
