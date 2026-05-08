import { useState, useEffect, useCallback } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { FaGithub, FaLinkedin, FaTwitter, FaArrowRight, FaCode, FaLaptopCode, FaDatabase } from 'react-icons/fa';
import profilePhoto from '../assets/profile.jpg';

const ROLES = ["Full Stack Developer", "Software Engineer", "UI/UX Enthusiast", "Problem Solver"];

const Hero = () => {
  const [text, setText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(150);
  const navigate = useNavigate();
  const location = useLocation();

  const handleNav = useCallback((e, href, label) => {
    e.preventDefault();
    if (location.pathname === href) {
      // Same page — scroll to section if it exists
      const el = document.getElementById(href.replace('/', ''));
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    window.dispatchEvent(new CustomEvent('carNavigate', { detail: { href, sectionLabel: label } }));
    setTimeout(() => navigate(href), 700);
  }, [navigate, location.pathname]);

  // Parallax Hooks
  const { scrollY } = useScroll();
  const yBg = useTransform(scrollY, [0, 1000], [0, 300]);
  const yContent = useTransform(scrollY, [0, 800], [0, 150]);
  const opacityContent = useTransform(scrollY, [0, 600], [1, 0]);

  useEffect(() => {
    let timer;
    const handleType = () => {
      const i = loopNum % ROLES.length;
      const fullText = ROLES[i];

      setText(isDeleting ? fullText.substring(0, text.length - 1) : fullText.substring(0, text.length + 1));

      // Speed up when deleting
      setTypingSpeed(isDeleting ? 50 : 120);

      if (!isDeleting && text === fullText) {
        timer = setTimeout(() => setIsDeleting(true), 1500); // Pause at end of word
      } else if (isDeleting && text === '') {
        setIsDeleting(false);
        setLoopNum(loopNum + 1);
        setTypingSpeed(400); // Pause before typing next word
      } else {
        timer = setTimeout(handleType, typingSpeed);
      }
    };

    timer = setTimeout(handleType, typingSpeed);
    return () => clearTimeout(timer);
  }, [text, isDeleting, loopNum, typingSpeed]);

  // Framer Motion Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: "tween", duration: 0.6 } }
  };

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center pt-24 pb-12 overflow-hidden w-full">
      {/* Animated Parallax Background Gradients (Blob) */}
      <motion.div style={{ y: yBg }} className="absolute inset-0 pointer-events-none -z-10">
        <div className="absolute top-1/2 left-[20%] w-[30rem] h-[30rem] bg-neon-purple/20 rounded-full blur-[100px] mix-blend-screen animate-blob" />
        <div className="absolute top-[30%] right-[20%] w-[25rem] h-[25rem] bg-neon-blue/20 rounded-full blur-[100px] mix-blend-screen animate-blob animation-delay-2000" />
        <div className="absolute -bottom-32 left-1/3 w-[35rem] h-[35rem] bg-neon-pink/20 rounded-full blur-[120px] mix-blend-screen animate-blob animation-delay-4000" />
        
        {/* Floating Icons Background */}
        <motion.div 
          animate={{ y: [0, -20, 0], rotate: [0, 10, -10, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[20%] left-[10%] text-neon-cyan/20 text-6xl hidden lg:block"
        >
          <FaCode />
        </motion.div>
        <motion.div 
          animate={{ y: [0, 30, 0], rotate: [0, -15, 15, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-[25%] right-[15%] text-neon-purple/20 text-7xl hidden lg:block"
        >
          <FaLaptopCode />
        </motion.div>
        <motion.div 
          animate={{ y: [0, -15, 0], rotate: [0, 20, -20, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute top-[35%] right-[10%] text-neon-pink/20 text-5xl hidden lg:block"
        >
          <FaDatabase />
        </motion.div>
      </motion.div>

      {/* Main Content Container with Parallax Exit */}
      <motion.div 
        style={{ y: yContent, opacity: opacityContent }} 
        className="max-w-7xl mx-auto px-6 relative z-10 w-full flex flex-col lg:flex-row items-center justify-between gap-16"
      >
        
        {/* Left: Typography & CTA */}
        <motion.div 
          className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="inline-block px-4 py-1.5 mb-6 rounded-full glass-card text-sm font-medium text-neon-cyan border-neon-cyan/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
            👋 Welcome to my universe
          </motion.div>
          
          <motion.h1 variants={itemVariants} className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-4 text-white">
            Hi, I'm <br className="hidden lg:block"/>
            <span className="text-neon-gradient">Jayanth Kolli</span>
          </motion.h1>
          
          <motion.div variants={itemVariants} className="text-2xl md:text-3xl lg:text-4xl font-semibold text-slate-300 mb-6 h-12 flex items-center justify-center lg:justify-start overflow-hidden">
            <span className="mr-2">I am a</span>
            <span className="text-white border-r-2 border-neon-cyan pr-1 animate-[pulse_1s_infinite] whitespace-nowrap">
              {text}
            </span>
          </motion.div>

          <motion.p variants={itemVariants} className="text-lg md:text-xl text-slate-400 mb-10 max-w-xl leading-relaxed">
            I architect and build exceptional digital experiences. Specialized in modern web technologies, scalable systems, and intuitive user interfaces.
          </motion.p>
          
          <motion.div variants={itemVariants} className="flex flex-wrap items-center justify-center lg:justify-start gap-4 mb-10">
            <a href="/projects" onClick={(e) => handleNav(e, '/projects', 'Projects')} className="btn-neon group inline-flex">
              View Projects 
              <FaArrowRight className="ml-2 transition-transform group-hover:translate-x-1" />
            </a>
            <a href="/contact" onClick={(e) => handleNav(e, '/contact', 'Hire Me')} className="btn-glass inline-flex">
              Hire Me
            </a>
          </motion.div>

          <motion.div variants={itemVariants} className="flex items-center gap-6">
            <a href="https://github.com/Jayanth893" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white hover:scale-110 transition-all text-2xl">
              <FaGithub />
            </a>
            <a href="https://www.linkedin.com/in/jayanth-kolli-45a064350?utm_source=share_via&utm_content=profile&utm_medium=member_android" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-neon-blue hover:scale-110 transition-all text-2xl">
              <FaLinkedin />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-neon-cyan hover:scale-110 transition-all text-2xl">
              <FaTwitter />
            </a>
          </motion.div>
        </motion.div>

        {/* Right: Profile Photo with Circle Animation — Desktop */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, type: "spring", bounce: 0.4, delay: 0.4 }}
          className="flex-1 flex items-center justify-center w-full max-w-md lg:max-w-lg relative hidden md:flex"
        >
          {/* Outer glow */}
          <div className="absolute w-[22rem] h-[22rem] rounded-full bg-gradient-to-tr from-neon-purple via-neon-cyan to-neon-pink opacity-30 blur-3xl animate-pulse" />

          {/* Rotating dashed ring outer */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="absolute w-[20rem] h-[20rem] rounded-full border-2 border-dashed border-neon-cyan/40"
          />
          {/* Rotating ring inner (opposite) */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
            className="absolute w-[16rem] h-[16rem] rounded-full border border-neon-purple/50"
          />

          {/* Orbiting dot 1 */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            className="absolute w-[20rem] h-[20rem] rounded-full"
            style={{ transformOrigin: 'center' }}
          >
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-neon-cyan shadow-[0_0_12px_#06b6d4]" />
          </motion.div>

          {/* Orbiting dot 2 */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
            className="absolute w-[16rem] h-[16rem] rounded-full"
          >
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-neon-pink shadow-[0_0_10px_#ec4899]" />
          </motion.div>

          {/* Orbiting dot 3 */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 16, repeat: Infinity, ease: 'linear', delay: 2 }}
            className="absolute w-[18rem] h-[18rem] rounded-full"
          >
            <div className="absolute top-1/2 -right-2 -translate-y-1/2 w-3 h-3 rounded-full bg-neon-purple shadow-[0_0_10px_#a855f7]" />
          </motion.div>

          {/* Profile photo circle */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="relative w-56 h-56 rounded-full z-10 p-1"
            style={{
              background: 'linear-gradient(135deg, #06b6d4, #a855f7, #ec4899)',
            }}
          >
            <div className="w-full h-full rounded-full overflow-hidden border-4 border-[#0f172a]">
              <img
                src={profilePhoto}
                alt="Jayanth Kolli"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </motion.div>
        </motion.div>

        {/* Mobile Visual — Profile photo with circle animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="md:hidden relative w-60 h-60 mx-auto -mt-4 mb-8"
        >
          {/* Glow */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-neon-purple via-neon-cyan to-neon-pink opacity-50 blur-3xl animate-pulse" />
          {/* Outer rotating ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-2 rounded-full border-2 border-dashed border-neon-cyan/40"
          />
          {/* Inner rotating ring */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-8 rounded-full border border-neon-purple/50"
          />
          {/* Orbiting dot */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-2 rounded-full"
          >
            <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-neon-cyan shadow-[0_0_10px_#06b6d4]" />
          </motion.div>
          {/* Photo */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-40 h-40 rounded-full p-[3px] z-10"
              style={{ background: 'linear-gradient(135deg, #06b6d4, #a855f7, #ec4899)' }}
            >
              <div className="w-full h-full rounded-full overflow-hidden border-4 border-[#0f172a]">
                <img
                  src={profilePhoto}
                  alt="Jayanth Kolli"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </motion.div>
          </div>
        </motion.div>
        
      </motion.div>
    </section>
  );
};

export default Hero;
