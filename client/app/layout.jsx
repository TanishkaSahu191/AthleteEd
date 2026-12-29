import './globals.css';
import dynamic from 'next/dynamic';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ScrollAnimationManager from '../components/ScrollAnimationManager';
import { AuthProvider } from '../context/AuthContext';

const Sports3DCanvas = dynamic(() => import('../components/Sports3DCanvas'), {
  ssr: false
});

export const metadata = {
  title: 'AthleteEd | Complete Sports Management',
  description: 'Complete Sports Management uniting elite athletic development with accredited academic curricula. Unified operations for student-athletes, coaches, parents, and faculty.',
  icons: {
    icon: '/logo-icon.png',
    apple: '/logo-icon.png',
  },
};

const themeInitScript = `(function(){try{var s=localStorage.getItem('color-scheme');var m=document.querySelector('meta[name="color-scheme"]');if(m){m.content=(s==='light'||s==='dark')?s:'light dark';}var isDark=(s==='dark')||(!s&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',isDark);}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#080E0A] dark:text-white antialiased transition-colors duration-200 relative">
        <AuthProvider>
          <Sports3DCanvas />
          <ScrollAnimationManager />
          <Navbar />
          <main className="flex-1 relative z-10">
            {children}
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
