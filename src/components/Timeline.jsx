import { FaGraduationCap, FaBriefcase, FaLaptopCode, FaAward } from 'react-icons/fa';

const timelineData = [
  {
    id: 1,
    type: 'experience',
    title: 'Senior Frontend Developer',
    subtitle: 'Tech Innovators Inc.',
    date: '2022 - Present',
    description: 'Leading the frontend engineering team to construct robust, highly scalable enterprise applications utilizing React, Next.js, and TypeScript. Optimized critical rendering paths improving load speeds by 40%.',
    icon: FaBriefcase,
    colorClasses: {
      text: 'text-neon-cyan',
      bgGlow: 'bg-neon-cyan',
      borderHover: 'hover:border-neon-cyan/50',
      shadowHover: 'hover:shadow-[0_0_25px_rgba(6,182,212,0.2)]'
    }
  },
  {
    id: 2,
    type: 'experience',
    title: 'Full Stack Engineer',
    subtitle: 'Creative Web Agency',
    date: '2020 - 2022',
    description: 'Designed and implemented high-throughput RESTful backend ecosystems with Node.js and PostgreSQL. Developed real-time dynamic client dashboards using Vue.js and Socket.io.',
    icon: FaLaptopCode,
    colorClasses: {
      text: 'text-neon-purple',
      bgGlow: 'bg-neon-purple',
      borderHover: 'hover:border-neon-purple/50',
      shadowHover: 'hover:shadow-[0_0_25px_rgba(168,85,247,0.2)]'
    }
  },
  {
    id: 3,
    type: 'education',
    title: 'M.S. in Computer Science',
    subtitle: 'Stanford University',
    date: '2018 - 2020',
    description: 'Specialized deeply in Artificial Intelligence, Machine Learning pipelines, and Human-Computer Interaction. Graduated with Honors and published 2 peer-reviewed papers.',
    icon: FaGraduationCap,
    colorClasses: {
      text: 'text-neon-pink',
      bgGlow: 'bg-neon-pink',
      borderHover: 'hover:border-neon-pink/50',
      shadowHover: 'hover:shadow-[0_0_25px_rgba(236,72,153,0.2)]'
    }
  },
  {
    id: 4,
    type: 'education',
    title: 'B.S. in Software Engineering',
    subtitle: 'MIT',
    date: '2014 - 2018',
    description: 'Core focus on scalable architecture design, complex data structures, and advanced algorithms. Served as the President of the Web Development Student Chapter.',
    icon: FaAward,
    colorClasses: {
      text: 'text-neon-blue',
      bgGlow: 'bg-neon-blue',
      borderHover: 'hover:border-neon-blue/50',
      shadowHover: 'hover:shadow-[0_0_25px_rgba(59,130,246,0.2)]'
    }
  }
];

const Timeline = () => {
  return (
    <section id="timeline" className="section-container relative min-h-screen py-32 border-t border-white/5">
      {/* Abstract Background Blur */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-neon-purple/5 rounded-full blur-[120px] pointer-events-none -z-10 mix-blend-screen" />

      {/* Header Content */}
      <div className="text-center mb-24" data-aos="fade-up">
        <h2 className="heading-secondary">Experience & Education</h2>
        <div className="w-24 h-1.5 bg-gradient-neon mx-auto rounded-full shadow-[0_0_10px_rgba(168,85,247,0.4)] mb-6" />
        <p className="paragraph-base mx-auto">My professional journey and academic background.</p>
      </div>

      {/* Vertical Timeline Wrapper */}
      <div className="relative w-full max-w-5xl mx-auto px-4 md:px-0">
        
        {/* Core Timeline Central Line */}
        <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-neon-cyan via-neon-purple to-neon-pink rounded-full opacity-20 md:-translate-x-1/2" />

        {/* Timeline Items */}
        {timelineData.map((item, index) => {
          const Icon = item.icon;
          // Alternate sides perfectly on desktop
          const isEven = index % 2 === 0;

          return (
            <div 
              key={item.id} 
              className={`relative flex items-center justify-between md:justify-normal w-full mb-16 last:mb-0 ${isEven ? 'md:flex-row-reverse' : ''}`}
            >
              
              {/* Central Floating Icon Node */}
              <div 
                className="absolute left-8 md:left-1/2 -translate-x-1/2 flex items-center justify-center w-14 h-14 rounded-full glass-card border border-white/10 z-10 bg-dark shadow-glass group"
                data-aos="zoom-in" 
                data-aos-delay="100"
              >
                {/* Internal pulsing glow mapped to identity color */}
                <div className={`w-full h-full rounded-full opacity-20 ${item.colorClasses.bgGlow} absolute inset-0 animate-pulse group-hover:opacity-50 transition-opacity duration-500`} />
                <Icon className={`text-2xl ${item.colorClasses.text} relative z-10 transition-transform group-hover:scale-110 duration-300`} />
              </div>

              {/* Dynamic Content Card */}
              <div 
                className={`w-full ml-20 md:ml-0 md:w-[calc(50%-4rem)] glass-card p-8 rounded-3xl border border-white/5 ${item.colorClasses.borderHover} ${item.colorClasses.shadowHover} transition-all duration-500 group relative overflow-hidden bg-dark-card/40 hover:bg-dark-card/60 hover:-translate-y-2`}
                data-aos={isEven ? "fade-left" : "fade-right"}
              >
                {/* Gentle background radiant glow overlay */}
                <div className={`absolute top-0 ${isEven ? 'right-0' : 'left-0'} w-32 h-32 ${item.colorClasses.bgGlow} opacity-0 group-hover:opacity-10 blur-3xl transition-opacity duration-500 rounded-full`} />

                <div className="flex flex-col xl:flex-row xl:items-start justify-between mb-4 gap-4 relative z-10">
                  <div>
                    <h3 className="text-2xl font-bold text-white group-hover:text-white transition-colors tracking-wide mb-1">{item.title}</h3>
                    <h4 className={`text-md font-semibold ${item.colorClasses.text} mb-2`}>{item.subtitle}</h4>
                  </div>
                  <span className={`inline-block text-xs font-mono font-bold tracking-widest px-4 py-1.5 rounded-full bg-white/5 border border-white/10 ${item.colorClasses.text} self-start whitespace-nowrap shadow-inner`}>
                    {item.date}
                  </span>
                </div>
                
                <p className="text-slate-400 text-[15px] leading-relaxed relative z-10 group-hover:text-slate-300 transition-colors">
                  {item.description}
                </p>
              </div>
              
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Timeline;
