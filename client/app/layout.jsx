import './globals.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ScrollAnimationManager from '../components/ScrollAnimationManager';
import Sports3DCanvas from '../components/Sports3DCanvas';
import { AuthProvider } from '../context/AuthContext';

export const metadata = {
  title: 'AthleteEd | Complete Sports Management',
  description: 'Complete Sports Management uniting elite athletic development with accredited academic curricula. Unified operations for student-athletes, coaches, parents, and faculty.',
  icons: {
    icon: '/logo-icon.png',
    apple: '/logo-icon.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col bg-[#080E0A] text-white antialiased selection:bg-[#10B981] selection:text-[#080E0A] relative">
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
