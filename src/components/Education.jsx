import { motion } from 'framer-motion';
import { FaGraduationCap, FaCalendarAlt, FaMapMarkerAlt } from 'react-icons/fa';

const educationData = [
  {
    id: 1,
    degree: "Bachelor of Technology (B.Tech) – Computer Science Engineering",
    institution: "Godavari Global University",
    location: "Andhra Pradesh, India",
    duration: "2024 – Present",
    description: "Currently pursuing a Bachelor of Technology in Computer Science Engineering, developing skills in software development, AI applications, web technologies, and modern programming concepts.",
    color: "#06b6d4" // Neon Cyan
  },
  {
    id: 2,
    degree: "Intermediate Education (MPC)",
    institution: "Sri Chaitanya Junior College",
    location: "Andhra Pradesh, India",
    duration: "2022 – 2024",
    description: "Completed Intermediate education with a specialization in Mathematics, Physics, and Chemistry (MPC), focusing on analytical thinking and problem-solving skills.",
    color: "#a855f7" // Neon Purple
  },
  {
    id: 3,
    degree: "Secondary Education (Class 7 – Class 10)",
    institution: "M.J.P.A.P.B.C.W.R.E.I.S School",
    location: "Andhra Pradesh, India",
    duration: "2019 – 2022",
    description: "Completed secondary education with a strong academic foundation and active participation in school activities.",
    color: "#ec4899" // Neon Pink
  }
];

const EducationCard = ({ item, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="relative pl-8 pb-12 border-l border-white/10 last:pb-0 ml-4 md:ml-0"
    >
      {/* Timeline Dot */}
      <div 
        className="absolute left-[-9px] top-0 w-4 h-4 rounded-full border-2 border-dark z-10 shadow-[0_0_10px_rgba(0,0,0,0.5)]"
        style={{ backgroundColor: item.color, boxShadow: `0 0 15px ${item.color}66` }}
      />

      <div className="glass-card p-6 md:p-8 hover:-translate-y-2 transition-all duration-500 border border-white/5 group">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-2">
          <h3 className="text-xl md:text-2xl font-bold text-white group-hover:text-neon-cyan transition-colors duration-300">
            {item.degree}
          </h3>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 text-slate-300 text-sm font-mono border border-white/10">
            <FaCalendarAlt className="text-neon-cyan" /> {item.duration}
          </span>
        </div>

        <div className="flex flex-wrap gap-4 mb-4 text-slate-400">
          <div className="flex items-center gap-2">
            <FaGraduationCap className="text-neon-purple" />
            <span className="font-medium text-slate-200">{item.institution}</span>
          </div>
          <div className="flex items-center gap-2">
            <FaMapMarkerAlt className="text-neon-pink" />
            <span>{item.location}</span>
          </div>
        </div>

        <p className="text-slate-400 leading-relaxed">
          {item.description}
        </p>

        {/* Decorative corner accent */}
        <div 
          className="absolute top-0 right-0 w-16 h-16 opacity-10 pointer-events-none group-hover:opacity-20 transition-opacity"
          style={{ background: `radial-gradient(circle at top right, ${item.color}, transparent 70%)` }}
        />
      </div>
    </motion.div>
  );
};

const Education = () => {
  return (
    <section id="education" className="section-container relative py-32 border-t border-white/5 min-h-[70vh]">
      {/* Background Blurs */}
      <div className="absolute top-1/4 left-0 w-96 h-96 bg-neon-purple/5 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-neon-cyan/5 rounded-full blur-[120px] pointer-events-none -z-10" />

      <div className="text-center mb-20" data-aos="fade-up">
        <h2 className="heading-secondary">Education</h2>
        <div className="w-24 h-1.5 bg-gradient-neon mx-auto rounded-full shadow-[0_0_10px_rgba(236,72,153,0.4)] mb-6" />
        <p className="paragraph-base mx-auto">My academic journey and foundation in technology.</p>
      </div>

      <div className="max-w-4xl mx-auto px-4">
        <div className="relative">
          {/* Vertical Line for Tablet/Desktop */}
          <div className="absolute left-[7px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-neon-cyan via-neon-purple to-neon-pink opacity-20" />
          
          {educationData.map((item, index) => (
            <EducationCard key={item.id} item={item} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Education;
