import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { FaBars, FaTimes, FaSun, FaMoon } from 'react-icons/fa';

const navLinks = [
  { title: 'Home',           href: '/' },
  { title: 'About',          href: '/about' },
  { title: 'Skills',         href: '/skills' },
  { title: 'Projects',       href: '/projects' },
  { title: 'Certifications', href: '/certifications' },
  { title: 'Education',      href: '/education' },
  { title: 'Contact',        href: '/contact' },
];

const Navbar = () => {
  const [isScrolled, setIsScrolled]     = useState(false);
  const [isMobileMenuOpen, setMobile]   = useState(false);
  const [isDark, setIsDark]             = useState(true);
  const navigate  = useNavigate();
  const location  = useLocation();

  // Theme toggle
  useEffect(() => {
    if (!isDark) document.documentElement.classList.add('theme-light');
    else         document.documentElement.classList.remove('theme-light');
  }, [isDark]);

  // Navbar shrink on scroll
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Navigate with car animation
  const handleNav = (e, href) => {
    e.preventDefault();
    setMobile(false);

    // already on this page — scroll to top
    if (location.pathname === href) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const label = navLinks.find(l => l.href === href)?.title || '';

    // Fire car animation first, then navigate after car arrives (~1.2s)
    window.dispatchEvent(new CustomEvent('carNavigate', { detail: { href, sectionLabel: label } }));

    // Navigate after car animation starts driving (700ms delay so car is visible)
    setTimeout(() => navigate(href), 700);
  };

  const isActive = (href) =>
    href === '/' ? location.pathname === '/' : location.pathname.startsWith(href);

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        isScrolled
          ? 'bg-dark/70 backdrop-blur-lg border-b border-white/10 shadow-glass py-4'
          : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">

        {/* Brand Logo */}
        <a
          href="/"
          onClick={(e) => handleNav(e, '/')}
          className="text-2xl font-bold tracking-tighter text-white z-50 relative group flex items-center gap-1"
        >
          <motion.div className="w-2 h-2 rounded-full bg-neon-cyan/80 group-hover:bg-neon-pink group-hover:scale-150 transition-all" />
          Port<span className="text-neon-cyan transition-colors duration-500 group-hover:text-neon-purple">folio</span>.
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8">
          {navLinks.map((link) => (
            <a
              key={link.title}
              href={link.href}
              onClick={(e) => handleNav(e, link.href)}
              className={`text-sm font-semibold transition-all duration-300 hover:text-neon-cyan relative ${
                isActive(link.href)
                  ? 'text-neon-cyan drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]'
                  : 'text-slate-300'
              }`}
            >
              {link.title}
              {isActive(link.href) && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute -bottom-1 left-0 w-full h-[2px] bg-neon-cyan rounded-full"
                />
              )}
            </a>
          ))}

          {/* Theme Toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            className="w-10 h-10 ml-2 rounded-full glass-card flex items-center justify-center text-slate-300 hover:text-white hover:border-white/20 transition-all border border-white/5 active:scale-90 shadow-inner group"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark
              ? <FaSun className="group-hover:rotate-90 transition-transform duration-500" />
              : <FaMoon className="group-hover:-rotate-12 transition-transform duration-500 text-neon-purple" />}
          </button>

          <a
            href="/contact"
            onClick={(e) => handleNav(e, '/contact')}
            className="btn-neon text-sm px-6 py-2"
          >
            Hire Me
          </a>
        </nav>

        {/* Mobile Controls */}
        <div className="md:hidden flex items-center gap-4 z-50">
          <button
            onClick={() => setIsDark(!isDark)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:text-white"
          >
            {isDark ? <FaSun /> : <FaMoon className="text-neon-purple" />}
          </button>
          <button
            className="text-slate-300 hover:text-white transition-colors"
            onClick={() => setMobile(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, x: '100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: '100%', transition: { duration: 0.3 } }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute top-0 left-0 w-full h-screen bg-dark/95 backdrop-blur-2xl flex flex-col items-center justify-center -z-10 md:hidden border-b border-white/10"
            >
              <nav className="flex flex-col items-center gap-8">
                {navLinks.map((link, i) => (
                  <motion.a
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={link.title}
                    href={link.href}
                    onClick={(e) => handleNav(e, link.href)}
                    className={`text-2xl font-bold tracking-wide transition-colors hover:text-neon-cyan ${
                      isActive(link.href)
                        ? 'text-neon-cyan drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]'
                        : 'text-slate-300'
                    }`}
                  >
                    {link.title}
                  </motion.a>
                ))}
                <motion.a
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  href="/contact"
                  onClick={(e) => handleNav(e, '/contact')}
                  className="btn-neon mt-6 px-10 py-3"
                >
                  Hire Me
                </motion.a>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

export default Navbar;
