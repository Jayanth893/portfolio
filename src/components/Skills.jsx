import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { FaJava, FaJs, FaHtml5, FaCss3Alt, FaReact, FaNodeJs, FaPython, FaGitAlt } from 'react-icons/fa';

const skillsData = [
  { name: 'JavaScript', icon: FaJs, level: 90, color: '#f7df1e' },
  { name: 'React', icon: FaReact, level: 85, color: '#61dafb' },
  { name: 'HTML5', icon: FaHtml5, level: 95, color: '#e34f26' },
  { name: 'CSS3', icon: FaCss3Alt, level: 90, color: '#1572b6' },
  { name: 'Java', icon: FaJava, level: 80, color: '#007396' },
  { name: 'Node.js', icon: FaNodeJs, level: 75, color: '#339933' },
  { name: 'Python', icon: FaPython, level: 70, color: '#3776ab' },
  { name: 'Git', icon: FaGitAlt, level: 85, color: '#f05032' },
];

const SkillCard = ({ skill, index }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  const Icon = skill.icon;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="glass-card p-6 flex flex-col items-center group relative overflow-hidden cursor-default transition-all duration-300 transform"
    >
      {/* Dynamic Hover Background Glow mapped to brand color */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none mix-blend-screen"
        style={{ background: `radial-gradient(circle at center, ${skill.color}15 0%, transparent 70%)` }}
      />
      
      {/* Icon Wrapper with Scaling & custom Shadow Glow */}
      <div 
        className="w-16 h-16 flex items-center justify-center rounded-2xl mb-5 transition-all duration-500 group-hover:scale-110 group-hover:-translate-y-2 border border-white/5"
        style={{ 
          backgroundColor: `${skill.color}15`,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = `0 0 20px ${skill.color}40`;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = `0 0 0px ${skill.color}00`;
        }}
      >
        <Icon 
          className="text-4xl transition-all duration-500 drop-shadow-md"
          style={{ color: skill.color }}
        />
      </div>
      
      <h4 className="text-white font-semibold text-lg tracking-wide mb-4 z-10">{skill.name}</h4>
      
      {/* Progress Bar Track */}
      <div className="w-full bg-dark-card/60 h-2.5 rounded-full overflow-hidden border border-white/5 z-10 relative">
        {/* Animated Progress Fill */}
        <motion.div
          initial={{ width: 0 }}
          animate={isInView ? { width: `${skill.level}%` } : { width: 0 }}
          transition={{ duration: 1.5, delay: 0.4 + index * 0.1, ease: "easeOut" }}
          className="h-full rounded-full relative"
          style={{ 
            backgroundColor: skill.color,
            boxShadow: `0 0 10px ${skill.color}`
          }}
        />
      </div>
      
      {/* Percentage Text on Hover */}
      <div 
        className="absolute top-4 right-4 text-sm font-bold font-mono opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" 
        style={{ color: skill.color, textShadow: `0 0 5px ${skill.color}80` }}
      >
        {skill.level}%
      </div>
    </motion.div>
  );
};

const Skills = () => {
  return (
    <section id="skills" className="section-container relative min-h-[80vh] py-32 border-t border-white/5">
      {/* Abstract Background Blur */}
      <div className="absolute top-1/3 right-0 w-[40rem] h-[40rem] bg-neon-blue/10 rounded-full blur-[120px] pointer-events-none -z-10 mix-blend-screen" />
      
      <div className="text-center mb-20" data-aos="fade-up">
        <h2 className="heading-secondary">My Tech Arsenal</h2>
        <div className="w-24 h-1.5 bg-gradient-neon mx-auto rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)] mb-6" />
        <p className="paragraph-base mx-auto">Languages, frameworks, and tools I use to build scalable, modern applications.</p>
      </div>

      {/* Grid Layout for Skills */}
      <div className="grid grid-cols-2 lg:grid-cols-4 md:grid-cols-3 gap-6 sm:gap-8 w-full max-w-6xl mx-auto">
        {skillsData.map((skill, index) => (
          <SkillCard key={skill.name} skill={skill} index={index} />
        ))}
      </div>
    </section>
  );
};

export default Skills;
