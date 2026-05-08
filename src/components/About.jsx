import { useEffect, useRef, useState } from 'react';
import { useInView, useScroll, useTransform, motion } from 'framer-motion';

// Minimal Counter Component built using requestAnimationFrame for 60fps smoothness
const Counter = ({ from = 0, to, duration = 2, label }) => {
  const [count, setCount] = useState(from);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (isInView) {
      let startTimeout;
      
      const animateCount = () => {
        let startTime;
        const step = (timestamp) => {
          if (!startTime) startTime = timestamp;
          const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
          // Ease-out cubic formula
          const easeOutProgress = 1 - Math.pow(1 - progress, 3);
          
          setCount(Math.floor(easeOutProgress * (to - from) + from));
          
          if (progress < 1) {
            window.requestAnimationFrame(step);
          }
        };
        window.requestAnimationFrame(step);
      };

      startTimeout = setTimeout(animateCount, 300); // Small delay to let user see it start
      return () => clearTimeout(startTimeout);
    }
  }, [isInView, from, to, duration]);

  return (
    <div ref={ref} className="flex flex-col items-center group cursor-default">
      <h3 className="text-4xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-neon mb-2 drop-shadow-[0_0_10px_rgba(168,85,247,0.3)] transition-transform duration-300 group-hover:scale-110">
        {count}+
      </h3>
      <p className="text-slate-400 font-medium uppercase tracking-widest text-xs md:text-sm transition-colors group-hover:text-neon-cyan">
        {label}
      </p>
    </div>
  );
};

const About = () => {
  const containerRef = useRef(null);
  
  // Parallax configuration
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });
  
  // Transform values for parallax effect
  const yBg = useTransform(scrollYProgress, [0, 1], [150, -150]);
  const yImage = useTransform(scrollYProgress, [0, 1], [50, -50]);
  
  return (
    <section ref={containerRef} id="about" className="section-container relative min-h-screen py-32">
      {/* Background Decorator with Parallax */}
      <motion.div style={{ y: yBg }} className="absolute top-1/4 left-0 w-64 h-64 bg-neon-pink/15 rounded-full blur-[120px] pointer-events-none -z-10" />
      
      <div className="text-center mb-20" data-aos="fade-up">
        <h2 className="heading-secondary">About Me</h2>
        <div className="w-24 h-1.5 bg-gradient-neon mx-auto rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
      </div>

      <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24 w-full">
        {/* Left: Profile Image with Glow and Parallax */}
        <motion.div style={{ y: yImage }} className="relative w-full max-w-sm lg:max-w-md mx-auto" data-aos="fade-right" data-aos-duration="1000">
           {/* Glow Layer */}
           <div className="absolute inset-0 bg-gradient-neon rounded-[2.5rem] blur-2xl opacity-40 animate-pulse mix-blend-screen" />
           
           <div className="relative aspect-[4/5] rounded-[2.5rem] overflow-hidden glass-card p-2 border-2 border-white/10 group">
              <img 
                loading="lazy"
                src="https://images.unsplash.com/photo-1549692520-acc6669e2f0c?q=80&w=800&auto=format&fit=crop" 
                alt="Profile Portrait" 
                className="w-full h-full object-cover rounded-[2rem] filter grayscale-[50%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
              />
           </div>
           
           {/* Floating Status Badge */}
           <div className="absolute -bottom-6 -right-6 lg:-right-10 glass-card px-6 py-4 rounded-2xl shadow-neon-blue animate-[bounce_3s_infinite] border border-neon-cyan/30">
              <p className="text-xs text-slate-300 font-medium uppercase tracking-wider mb-1">Status</p>
              <div className="flex items-center gap-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-cyan opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-neon-cyan"></span>
                </span>
                <p className="text-white font-bold tracking-wide">Available for Work</p>
              </div>
           </div>
        </motion.div>

        {/* Right: Info & Stats */}
        <div className="flex-1 w-full" data-aos="fade-left" data-aos-duration="1000" data-aos-delay="200">
           <h3 className="text-3xl md:text-4xl font-bold text-white mb-6 tracking-wide leading-tight">
             Bridging the Gap Between <br className="hidden md:block"/>
             <span className="text-gradient">Design & Engineering</span>
           </h3>
           
           <p className="paragraph-base text-left mb-6 max-w-none text-slate-300">
             I am an ambitious developer dedicated to crafting seamless, intuitive, and high-performance web applications. My journey is defined by a relentless drive to translate complex concepts into clean code and pixel-perfect interfaces.
           </p>
           
           <p className="paragraph-base text-left mb-12 max-w-none text-slate-400">
             Whether I am architecting scalable backends or fine-tuning fluid CSS animations, I believe that great software is a perfect marriage of logic and aesthetics. Outside the editor, I constantly explore emerging architectural patterns and open-source ecosystems.
           </p>

           {/* Stats Counters Grid */}
           <div className="grid grid-cols-3 gap-6 md:gap-8 glass-card p-6 md:p-8 rounded-3xl border-white/5 bg-dark-card/20 hover:bg-dark-card/40 transition-colors duration-500">
              <Counter to={4} duration={2} label="Years Exp." />
              <Counter to={50} duration={2.5} label="Projects" />
              <Counter to={20} duration={3} label="Tech Skills" />
           </div>
        </div>
      </div>
    </section>
  );
};

export default About;
