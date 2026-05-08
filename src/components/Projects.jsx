import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { FaGithub, FaExternalLinkAlt, FaStar, FaCodeBranch, FaCode } from 'react-icons/fa';
import { supabase } from '../lib/supabaseClient';

const GITHUB_USERNAME = 'Jayanth893';

// Language color map (GitHub-style)
const LANG_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  default: '#8b949e',
};

// ─── Supabase Project Card (full card with image) ─────────────────────────────
const ProjectCard = ({ project }) => {
  const cardRef = useRef(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    setRotation({
      x: ((y - centerY) / centerY) * -12,
      y: ((x - centerX) / centerX) * 12,
    });
  };

  const handleMouseLeave = () => setRotation({ x: 0, y: 0 });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.4 }}
      className="h-full"
      style={{ perspective: 1000 }}
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={{
          rotateX: rotation.x,
          rotateY: rotation.y,
          scale: rotation.x === 0 && rotation.y === 0 ? 1 : 1.02
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className="glass-card h-full flex flex-col overflow-hidden group border border-white/5 hover:border-neon-cyan/50 hover:shadow-[0_0_30px_rgba(6,182,212,0.2)] transition-colors duration-500"
      >
        {/* Thumbnail */}
        <div className="relative h-56 w-full overflow-hidden">
          <div className="absolute inset-0 bg-dark/40 mix-blend-overlay group-hover:bg-transparent transition-colors duration-500 z-10" />
          <img
            loading="lazy"
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 flex items-center justify-center gap-4 bg-dark/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 backdrop-blur-sm">
            <a href={project.github} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full glass-card flex items-center justify-center text-white hover:text-neon-cyan hover:scale-110 transition-all">
              <FaGithub className="text-xl" />
            </a>
            <a href={project.demo} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full glass-card flex items-center justify-center text-white hover:text-neon-pink hover:scale-110 transition-all">
              <FaExternalLinkAlt className="text-lg" />
            </a>
          </div>
        </div>
        {/* Content */}
        <div className="p-6 md:p-8 flex flex-col flex-1 relative z-20 bg-gradient-to-t from-dark-card to-dark-card/90">
          <p className="text-neon-cyan text-xs font-mono font-bold tracking-widest mb-3 uppercase">{project.category}</p>
          <h3 className="text-2xl font-bold text-white group-hover:text-neon-cyan transition-colors duration-300 mb-4 tracking-wide">{project.title}</h3>
          <p className="text-slate-400 text-sm mb-8 flex-1 leading-relaxed">{project.description}</p>
          <ul className="flex flex-wrap gap-2 mt-auto mb-6">
            {project.techStack.map(tech => (
              <li key={tech} className="text-xs font-mono font-medium text-neon-pink bg-neon-pink/10 border border-neon-pink/20 px-3 py-1 rounded-full">
                {tech}
              </li>
            ))}
          </ul>
          
          {/* Action Links */}
          <div className="flex items-center gap-5 pt-4 border-t border-white/5 mt-auto">
            {project.github && (
              <a href={project.github} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-slate-400 hover:text-white hover:scale-105 transition-all">
                <FaGithub /> Code
              </a>
            )}
            {project.demo && (
              <a href={project.demo} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm font-semibold text-neon-pink hover:text-neon-pink/80 hover:scale-105 transition-all">
                <FaExternalLinkAlt className="text-xs" /> Live Demo
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ─── GitHub Repo Card ─────────────────────────────────────────────────────────
const GitHubCard = ({ repo }) => {
  const langColor = LANG_COLORS[repo.language] || LANG_COLORS.default;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -6, scale: 1.02 }}
      className="glass-card flex flex-col p-6 border border-white/5 hover:border-neon-cyan/40 hover:shadow-[0_0_30px_rgba(6,182,212,0.15)] transition-all duration-400 group relative overflow-hidden"
    >
      {/* Top glow accent */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-neon-cyan/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-neon-cyan/30 transition-colors">
            <FaCode className="text-neon-cyan text-lg" />
          </div>
          <div>
            <h3 className="font-bold text-white group-hover:text-neon-cyan transition-colors text-base leading-tight">
              {repo.name.replace(/-/g, ' ').replace(/_/g, ' ')}
            </h3>
            <span className="text-xs text-slate-500 font-mono">{repo.full_name}</span>
          </div>
        </div>
        <a
          href={repo.html_url}
          target="_blank"
          rel="noreferrer"
          className="w-9 h-9 rounded-lg glass-card flex items-center justify-center text-slate-400 hover:text-white hover:scale-110 transition-all border border-white/5 hover:border-white/20 flex-shrink-0"
          title="View on GitHub"
        >
          <FaGithub className="text-base" />
        </a>
      </div>

      {/* Description */}
      <p className="text-slate-400 text-sm leading-relaxed flex-1 mb-5 line-clamp-3">
        {repo.description || <span className="italic text-slate-500">No description provided.</span>}
      </p>

      {/* Footer — stats */}
      <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/5">
        <div className="flex items-center gap-4">
          {/* Language */}
          {repo.language && (
            <span className="flex items-center gap-1.5 text-xs text-slate-400">
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: langColor, boxShadow: `0 0 6px ${langColor}80` }}
              />
              {repo.language}
            </span>
          )}
          {/* Stars */}
          {repo.stargazers_count > 0 && (
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <FaStar className="text-yellow-400" />
              {repo.stargazers_count}
            </span>
          )}
          {/* Forks */}
          {repo.forks_count > 0 && (
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <FaCodeBranch className="text-neon-cyan" />
              {repo.forks_count}
            </span>
          )}
        </div>

        {/* Live demo if homepage exists */}
        {repo.homepage && (
          <a
            href={repo.homepage}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-xs font-semibold text-neon-pink hover:text-neon-pink/80 transition-colors"
          >
            <FaExternalLinkAlt className="text-[10px]" />
            Live Demo
          </a>
        )}
      </div>
    </motion.div>
  );
};

// ─── Main Projects Section ────────────────────────────────────────────────────
const Projects = () => {
  const [supabaseProjects, setSupabaseProjects] = useState([]);
  const [githubRepos, setGithubRepos] = useState([]);
  const [filter, setFilter] = useState('All');
  const [activeTab, setActiveTab] = useState('github'); // 'portfolio' | 'github'
  const [loading, setLoading] = useState(true);
  const [ghLoading, setGhLoading] = useState(true);
  const [ghError, setGhError] = useState(false);
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start end', 'end start'] });
  const yBg1 = useTransform(scrollYProgress, [0, 1], [0, 300]);
  const yBg2 = useTransform(scrollYProgress, [0, 1], [0, -200]);

  // Fetch Supabase Projects
  useEffect(() => {
    const fetchProjects = async () => {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        const parsedData = data.map(item => ({
          ...item,
          techStack: Array.isArray(item.techStack) ? item.techStack : JSON.parse(item.techStack || '[]'),
        }));
        setSupabaseProjects(parsedData);
        // Auto-switch to portfolio tab if supabase has projects
        if (parsedData.length > 0) setActiveTab('portfolio');
      }
      setLoading(false);
    };

    fetchProjects();

    const channel = supabase
      .channel('public:projects')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, fetchProjects)
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, []);

  // Fetch GitHub Repos
  useEffect(() => {
    const fetchGithub = async () => {
      try {
        const res = await fetch(
          `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=50`
        );
        if (!res.ok) throw new Error('GitHub API error');
        const data = await res.json();
        // Filter out empty/fork repos
        const filtered = data.filter(r => !r.fork && r.name !== GITHUB_USERNAME);
        setGithubRepos(filtered);
      } catch {
        setGhError(true);
      } finally {
        setGhLoading(false);
      }
    };
    fetchGithub();
  }, []);

  // Supabase filter categories
  const categories = ['All', ...new Set(supabaseProjects.map(p => p.category))];
  const filteredProjects = supabaseProjects.filter(p => filter === 'All' || p.category === filter);

  return (
    <section ref={containerRef} id="projects" className="section-container min-h-screen py-32 relative">
      {/* BG decorators */}
      <motion.div style={{ y: yBg1 }} className="absolute top-1/4 left-10 w-96 h-96 bg-neon-purple/10 rounded-full blur-[120px] pointer-events-none -z-10 mix-blend-screen" />
      <motion.div style={{ y: yBg2 }} className="absolute bottom-1/4 right-0 w-80 h-80 bg-neon-cyan/10 rounded-full blur-[100px] pointer-events-none -z-10 mix-blend-screen" />

      {/* Header */}
      <div className="text-center mb-12" data-aos="fade-up">
        <h2 className="heading-secondary">Featured Projects</h2>
        <div className="w-24 h-1.5 bg-gradient-neon mx-auto rounded-full shadow-[0_0_10px_rgba(168,85,247,0.4)] mb-4" />
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Real projects from my{' '}
          <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noreferrer" className="text-neon-cyan hover:underline">
            GitHub (@{GITHUB_USERNAME})
          </a>{' '}
          and curated portfolio work.
        </p>
      </div>

      {/* Tab switcher */}
      <div className="flex justify-center gap-3 mb-12" data-aos="fade-up" data-aos-delay="100">
        <button
          onClick={() => setActiveTab('github')}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 border ${
            activeTab === 'github'
              ? 'bg-neon-cyan text-dark border-neon-cyan shadow-[0_0_15px_rgba(6,182,212,0.5)]'
              : 'bg-white/5 text-slate-300 border-white/10 hover:text-white hover:bg-white/10'
          }`}
        >
          <FaGithub />
          GitHub Repos
          {!ghLoading && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${activeTab === 'github' ? 'bg-dark/30' : 'bg-neon-cyan/20 text-neon-cyan'}`}>
              {githubRepos.length}
            </span>
          )}
        </button>

        {supabaseProjects.length > 0 && (
          <button
            onClick={() => setActiveTab('portfolio')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 border ${
              activeTab === 'portfolio'
                ? 'bg-neon-purple text-white border-neon-purple shadow-[0_0_15px_rgba(168,85,247,0.5)]'
                : 'bg-white/5 text-slate-300 border-white/10 hover:text-white hover:bg-white/10'
            }`}
          >
            ✦ Portfolio Projects
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${activeTab === 'portfolio' ? 'bg-white/20' : 'bg-neon-purple/20 text-neon-purple'}`}>
              {supabaseProjects.length}
            </span>
          </button>
        )}
      </div>

      {/* ── GitHub Tab ── */}
      {activeTab === 'github' && (
        <>
          {ghLoading ? (
            <div className="flex justify-center py-20">
              <div className="w-10 h-10 border-4 border-neon-cyan border-t-transparent rounded-full animate-spin" />
            </div>
          ) : ghError ? (
            <div className="text-center py-20">
              <p className="text-slate-400">⚠️ Could not load GitHub repos. Check your connection.</p>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 w-full max-w-7xl mx-auto"
            >
              <AnimatePresence mode="popLayout">
                {githubRepos.map(repo => (
                  <GitHubCard key={repo.id} repo={repo} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </>
      )}

      {/* ── Portfolio Tab ── */}
      {activeTab === 'portfolio' && (
        <>
          {/* Category Filter */}
          {categories.length > 1 && (
            <div className="flex flex-wrap justify-center gap-3 md:gap-4 mb-12" data-aos="fade-up">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`px-6 py-2.5 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 border ${
                    filter === cat
                      ? 'bg-neon-cyan text-dark border-neon-cyan shadow-[0_0_15px_rgba(6,182,212,0.5)] scale-105'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:text-white hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10 w-full max-w-7xl mx-auto">
            {loading ? (
              <div className="col-span-full py-20 flex justify-center">
                <div className="w-10 h-10 border-4 border-neon-cyan border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="col-span-full py-20 text-center">
                <p className="text-slate-400">No projects found. Add some from the admin panel!</p>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {filteredProjects.map(project => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </AnimatePresence>
            )}
          </motion.div>
        </>
      )}
    </section>
  );
};

export default Projects;
