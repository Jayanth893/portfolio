import { useEffect, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Routes, Route, useLocation } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';

import Admin from './pages/Admin';
import CustomCursor from './components/CustomCursor';
import ScrollProgress from './components/ScrollProgress';
import CarNavigator from './components/CarNavigator';
import Navbar from './components/Navbar';
import ParticlesBackground from './components/ParticlesBackground';

// Lazy-load pages
const HomePage             = lazy(() => import('./pages/Home'));
const AboutPage            = lazy(() => import('./pages/AboutPage'));
const SkillsPage           = lazy(() => import('./pages/SkillsPage'));
const ProjectsPage         = lazy(() => import('./pages/ProjectsPage'));
const CertificationsPage   = lazy(() => import('./pages/CertificationsPage'));
const ContactPage          = lazy(() => import('./pages/ContactPage'));
const EducationPage        = lazy(() => import('./pages/EducationPage'));

// Page loading spinner
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh] w-full">
    <div className="w-10 h-10 border-4 border-neon-cyan border-t-transparent rounded-full animate-spin shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
  </div>
);

// Page transition wrapper
const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
    exit={{ opacity: 0, y: -16, filter: 'blur(4px)' }}
    transition={{ duration: 0.45, ease: 'easeInOut' }}
  >
    {children}
  </motion.div>
);

// Shell — shared layout with Navbar, particles, car, footer
const Shell = () => {
  const location = useLocation();

  useEffect(() => {
    AOS.init({ duration: 800, once: true });
  }, []);

  // Scroll to hash or top on route change
  useEffect(() => {
    if (location.hash) {
      setTimeout(() => {
        const id = location.hash.replace('#', '');
        const element = document.getElementById(id);
        if (element) {
          // Adjust scroll position to account for fixed navbar height (approx 80px)
          const yOffset = -80; 
          const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location.pathname, location.hash]);

  return (
    <div className="relative min-h-screen bg-dark text-slate-200 selection:bg-neon-cyan selection:text-white">
      {/* Global overlays */}
      <CustomCursor />
      <ScrollProgress />
      <CarNavigator />
      <ParticlesBackground />

      <Navbar />

      <main className="pt-20">
        <AnimatePresence mode="wait">
          <Suspense fallback={<PageLoader />}>
            <Routes location={location} key={location.pathname}>
              <Route path="/"               element={<PageTransition><HomePage /></PageTransition>} />
              <Route path="/about"          element={<PageTransition><AboutPage /></PageTransition>} />
              <Route path="/skills"         element={<PageTransition><SkillsPage /></PageTransition>} />
              <Route path="/projects"       element={<PageTransition><ProjectsPage /></PageTransition>} />
              <Route path="/certifications" element={<PageTransition><CertificationsPage /></PageTransition>} />
              <Route path="/education"      element={<PageTransition><EducationPage /></PageTransition>} />
              <Route path="/contact"        element={<PageTransition><ContactPage /></PageTransition>} />
            </Routes>
          </Suspense>
        </AnimatePresence>
      </main>

      <footer className="relative z-50 border-t border-white/5 bg-dark-card/30 backdrop-blur-sm">
        {/* Gradient top border */}
        <div className="h-[2px] w-full bg-gradient-neon opacity-30" />

        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-slate-500 text-sm font-medium">
            © {new Date().getFullYear()} Jayanth Kolli. Built with React, Tailwind & Framer Motion.
          </p>

          {/* Back to Top */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-neon-cyan transition-colors uppercase tracking-widest"
          >
            Back to Top
            <span className="inline-flex w-7 h-7 rounded-full border border-white/10 items-center justify-center group-hover:border-neon-cyan/50 group-hover:-translate-y-1 transition-all">
              ↑
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
};

function App() {
  return (
    <Routes>
      {/* Admin is completely standalone */}
      <Route path="/admin" element={<Admin />} />

      {/* All public pages share the Shell layout */}
      <Route path="/*" element={<Shell />} />
    </Routes>
  );
}

export default App;
