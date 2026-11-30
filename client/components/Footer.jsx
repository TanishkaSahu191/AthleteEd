import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0B0F17] border-t border-[#374151] text-slate-300 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-[#111827] border border-[#374151] p-1.5 flex items-center justify-center shadow-md">
                <Image
                  src="/logo-icon.png"
                  alt="AthleteEd Logo"
                  width={36}
                  height={36}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="text-xl font-black text-white tracking-tight">ATHLETE<span className="text-[#FF5A1F]">ED</span></span>
                <span className="block text-[10px] text-[#FF5A1F] font-bold tracking-wider uppercase">Complete Sports Management</span>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-medium">
              The premier hybrid residential academy uniting world-class Olympic coaching with accredited academic curricula.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-300 font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#FF5A1F]" />
              <span>Accredited Academic Boarding Institution</span>
            </div>
          </div>

          {/* Programs */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Athletic Pathways</h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li><Link href="/programs" className="hover:text-[#FF5A1F] transition-colors">Tennis Performance Academy</Link></li>
              <li><Link href="/programs" className="hover:text-[#FF5A1F] transition-colors">Elite Football Development</Link></li>
              <li><Link href="/programs" className="hover:text-[#FF5A1F] transition-colors">Basketball Varsity Prep</Link></li>
              <li><Link href="/programs" className="hover:text-[#FF5A1F] transition-colors">Olympic Swimming Program</Link></li>
              <li><Link href="/programs" className="hover:text-[#FF5A1F] transition-colors">Middle & Sprint Track Athletics</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Admissions & Portal</h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li><Link href="/admissions" className="hover:text-[#FF5A1F] transition-colors">Online Student Application</Link></li>
              <li><Link href="/portal" className="hover:text-[#FF5A1F] transition-colors">Parent 360° Dashboard</Link></li>
              <li><Link href="/portal" className="hover:text-[#FF5A1F] transition-colors">Student Timetable View</Link></li>
              <li><Link href="/portal" className="hover:text-[#FF5A1F] transition-colors">Admin Admissions Review Pipeline</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Campus & Contact</h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#FF5A1F]" />
                <span>Olympus Campus Way, Florida, USA</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#FF5A1F]" />
                <span>+1 (800) 555-CHAMP</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#FF5A1F]" />
                <span>admissions@athleteed.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#374151] flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© 2026 AthleteEd Academy Inc. All rights reserved.</p>
          <div className="flex space-x-6 text-slate-300 font-medium">
            <span className="hover:text-[#FF5A1F] cursor-pointer">Privacy Policy (Minors DPDP Compliant)</span>
            <span className="hover:text-[#FF5A1F] cursor-pointer">Terms of Boarding</span>
            <span className="hover:text-[#FF5A1F] cursor-pointer">Security Audits</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
