import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import toast, { Toaster } from 'react-hot-toast';
import { format } from 'date-fns';
import { FaLock, FaEnvelope, FaTrash, FaPlus, FaFolderOpen, FaUpload, FaAward } from 'react-icons/fa';

const Admin = () => {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('inbox'); // 'inbox', 'projects', 'certifications'
  
  // Data States
  const [messages, setMessages] = useState([]);
  const [projects, setProjects] = useState([]);
  const [certifications, setCertifications] = useState([]);
  
  // Login Details
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // New Project Form Data
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: '', description: '', category: '', techStack: '', github: '', demo: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const fileInputRef = useRef(null);

  // New Cert Form Data
  const [isCertSubmitting, setIsCertSubmitting] = useState(false);
  const [certForm, setCertForm] = useState({
    title: '', issuer: '', date: '', link: ''
  });
  const [certImageFile, setCertImageFile] = useState(null);
  const certFileInputRef = useRef(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        fetchMessages();
        fetchProjects();
        fetchCertifications();
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchMessages();
        fetchProjects();
        fetchCertifications();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // --- Auth Methods ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) toast.error(error.message);
    else toast.success('Successfully logged in!');
    setAuthLoading(false);
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) toast.error('Error logging out');
  };

  // --- Fetch Methods ---
  const fetchMessages = async () => {
    const { data, error } = await supabase.from('contacts').select('*').order('created_at', { ascending: false });
    if (!error && data) setMessages(data);
  };

  const fetchProjects = async () => {
    const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    if (!error && data) setProjects(data);
  };

  const fetchCertifications = async () => {
    const { data, error } = await supabase.from('certifications').select('*').order('date', { ascending: false });
    if (!error && data) setCertifications(data);
  };

  // --- Delete Methods ---
  const handleDeleteMessage = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    const { error } = await supabase.from('contacts').delete().eq('id', id);
    if (!error) {
      toast.success('Message deleted');
      setMessages(messages.filter(msg => msg.id !== id));
    } else toast.error('Failed to delete message');
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Delete this project forever?')) return;
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (!error) {
      toast.success('Project deleted');
      setProjects(projects.filter(p => p.id !== id));
    } else toast.error('Failed to delete project');
  };

  const handleDeleteCert = async (id) => {
    if (!window.confirm('Delete this certification forever?')) return;
    const { error } = await supabase.from('certifications').delete().eq('id', id);
    if (!error) {
      toast.success('Certification deleted');
      setCertifications(certifications.filter(c => c.id !== id));
    } else toast.error('Failed to delete certification');
  };

  // --- Create Project Logic ---
  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      let imageUrl = '';
      
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `uploads/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('portfolio-assets')
          .upload(filePath, imageFile);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from('portfolio-assets').getPublicUrl(filePath);
        imageUrl = data.publicUrl;
      }

      const techArray = projectForm.techStack.split(',').map(tech => tech.trim()).filter(t => t !== '');
      
      const { data: insertData, error: insertError } = await supabase
        .from('projects')
        .insert([{
          title: projectForm.title,
          description: projectForm.description,
          category: projectForm.category,
          techStack: JSON.stringify(techArray),
          github: projectForm.github || null,
          demo: projectForm.demo || null,
          image: imageUrl || 'https://via.placeholder.com/800x600?text=No+Image'
        }])
        .select();

      if (insertError) throw insertError;

      toast.success('Project successfully created!');
      setProjects([insertData[0], ...projects]);
      setProjectForm({ title: '', description: '', category: '', techStack: '', github: '', demo: '' });
      setImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';

    } catch (error) {
      console.error(error);
      toast.error('Failed to add project: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Create Cert Logic ---
  const handleCertSubmit = async (e) => {
    e.preventDefault();
    setIsCertSubmitting(true);
    
    try {
      let imageUrl = '';
      
      if (certImageFile) {
        const fileExt = certImageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `uploads/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('portfolio-assets')
          .upload(filePath, certImageFile);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage.from('portfolio-assets').getPublicUrl(filePath);
        imageUrl = data.publicUrl;
      }
      
      const { data: insertData, error: insertError } = await supabase
        .from('certifications')
        .insert([{
          title: certForm.title,
          issuer: certForm.issuer,
          date: certForm.date || null,
          link: certForm.link || null,
          image: imageUrl || null
        }])
        .select();

      if (insertError) throw insertError;

      toast.success('Certification successfully created!');
      setCertifications([insertData[0], ...certifications].sort((a,b) => new Date(b.date) - new Date(a.date)));
      setCertForm({ title: '', issuer: '', date: '', link: '' });
      setCertImageFile(null);
      if (certFileInputRef.current) certFileInputRef.current.value = '';

    } catch (error) {
      console.error(error);
      toast.error('Failed to add certification: ' + error.message);
    } finally {
      setIsCertSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-dark w-full flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-neon-cyan border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-dark text-slate-300 px-6 py-12 selection:bg-neon-cyan selection:text-white relative">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' } }} />
      <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-neon-purple/5 rounded-full blur-[120px] pointer-events-none -z-10 mix-blend-screen" />
      
      <div className="max-w-6xl mx-auto">
        {!session ? (
           /* Login Interface */
           <div className="max-w-md mx-auto mt-20 glass-card p-10 rounded-[2rem] border border-white/10 shadow-[0_20px_40px_rgba(0,0,0,0.3)]">
              <div className="text-center mb-10">
                 <div className="w-16 h-16 mx-auto bg-dark/50 border border-white/5 shadow-inner rounded-full flex items-center justify-center text-neon-cyan text-2xl mb-4">
                   <FaLock />
                 </div>
                 <h2 className="text-3xl font-bold text-white tracking-wide">Secure Admin</h2>
              </div>
              
              <form onSubmit={handleLogin} className="flex flex-col gap-6">
                 <div>
                   <label className="text-xs font-bold text-slate-400 ml-1 tracking-widest uppercase block mb-2">Email</label>
                   <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-dark/50 border border-white/5 rounded-2xl px-5 py-3 text-white focus:outline-none focus:border-neon-blue" />
                 </div>
                 <div>
                   <label className="text-xs font-bold text-slate-400 ml-1 tracking-widest uppercase block mb-2">Password</label>
                   <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-dark/50 border border-white/5 rounded-2xl px-5 py-3 text-white focus:outline-none focus:border-neon-purple" />
                 </div>
                 <button type="submit" disabled={authLoading} className="btn-neon w-full py-4 mt-4 tracking-widest font-bold text-sm">
                   {authLoading ? 'Authenticating...' : 'Login'}
                 </button>
              </form>
           </div>
        ) : (
           /* Dashboard Interface */
           <div className="animate-fade-in">
              <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b border-white/10 pb-6 overflow-x-auto">
                 <div className="flex gap-6 border-b-2 border-transparent min-w-max">
                    <button 
                       onClick={() => setActiveTab('inbox')}
                       className={`text-xl font-bold tracking-tight flex items-center gap-3 px-2 py-4 transition-colors ${activeTab === 'inbox' ? 'text-white border-b-2 border-neon-cyan' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      <FaEnvelope className={activeTab === 'inbox' ? 'text-neon-cyan' : ''} /> Inbox
                    </button>
                    <button 
                       onClick={() => setActiveTab('projects')}
                       className={`text-xl font-bold tracking-tight flex items-center gap-3 px-2 py-4 transition-colors ${activeTab === 'projects' ? 'text-white border-b-2 border-neon-pink' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      <FaFolderOpen className={activeTab === 'projects' ? 'text-neon-pink' : ''} /> Projects
                    </button>
                    <button 
                       onClick={() => setActiveTab('certifications')}
                       className={`text-xl font-bold tracking-tight flex items-center gap-3 px-2 py-4 transition-colors ${activeTab === 'certifications' ? 'text-white border-b-2 border-neon-purple' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      <FaAward className={activeTab === 'certifications' ? 'text-neon-purple' : ''} /> Certifications
                    </button>
                 </div>
                 <button onClick={handleLogout} className="mt-4 md:mt-0 px-6 py-2 rounded-full border border-red-500/50 text-red-400 hover:bg-red-500/10 transition-all text-xs font-black uppercase tracking-widest">
                   Logout securely
                 </button>
              </div>

              {/* === INBOX TAB === */}
              {activeTab === 'inbox' && (
                <div className="grid gap-6">
                  {messages.length === 0 && <p className="text-slate-400 py-10 text-center font-medium">Your inbox is empty.</p>}
                  {messages.map((msg) => (
                    <div key={msg.id} className="glass-card p-6 md:p-8 rounded-[1.5rem] border border-white/5 relative group">
                       <div className="flex justify-between items-start mb-4 border-b border-white/5 pb-4">
                          <div>
                            <h3 className="text-xl font-bold text-white">{msg.name} <span className="text-xs font-mono ml-2 bg-neon-cyan/10 text-neon-cyan px-2 py-1 rounded-md">{msg.email}</span></h3>
                          </div>
                          <div className="flex gap-4 items-center">
                            <span className="text-sm font-mono text-slate-500">{format(new Date(msg.created_at), 'PPP')}</span>
                            <button onClick={() => handleDeleteMessage(msg.id)} className="text-slate-500 hover:text-red-400" title="Delete"><FaTrash /></button>
                          </div>
                       </div>
                       <p className="text-slate-300 whitespace-pre-wrap">{msg.message}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* === PROJECTS TAB === */}
              {activeTab === 'projects' && (
                <div className="flex flex-col lg:flex-row gap-8">
                   {/* Add Project Form */}
                   <div className="flex-1 glass-card p-8 rounded-[1.5rem] border border-white/10 bg-dark-card/50">
                      <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                         <FaPlus className="text-neon-pink" /> Add New Project
                      </h3>
                      <form onSubmit={handleProjectSubmit} className="flex flex-col gap-5">
                         <div>
                            <label className="text-xs font-bold text-slate-400 ml-1 uppercase block mb-1">Title</label>
                            <input required value={projectForm.title} onChange={e => setProjectForm({...projectForm, title: e.target.value})} className="w-full bg-dark/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-pink" placeholder="Project Name" />
                         </div>
                         <div>
                            <label className="text-xs font-bold text-slate-400 ml-1 uppercase block mb-1">Description</label>
                            <textarea required rows="3" value={projectForm.description} onChange={e => setProjectForm({...projectForm, description: e.target.value})} className="w-full bg-dark/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-pink resize-none" placeholder="Short description..." />
                         </div>
                         <div className="flex gap-4">
                            <div className="flex-1">
                               <label className="text-xs font-bold text-slate-400 ml-1 uppercase block mb-1">Category</label>
                               <input required value={projectForm.category} onChange={e => setProjectForm({...projectForm, category: e.target.value})} className="w-full bg-dark/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-pink" placeholder="e.g. Frontend" />
                            </div>
                            <div className="flex-1">
                               <label className="text-xs font-bold text-slate-400 ml-1 uppercase block mb-1">Tech Stack (comma separated)</label>
                               <input value={projectForm.techStack} onChange={e => setProjectForm({...projectForm, techStack: e.target.value})} className="w-full bg-dark/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-pink" placeholder="React, Node.js, Tailwind" />
                            </div>
                         </div>
                         <div className="flex gap-4">
                            <div className="flex-1">
                               <label className="text-xs font-bold text-slate-400 ml-1 uppercase block mb-1">Github URL</label>
                               <input type="url" value={projectForm.github} onChange={e => setProjectForm({...projectForm, github: e.target.value})} className="w-full bg-dark/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-pink" placeholder="https://..." />
                            </div>
                            <div className="flex-1">
                               <label className="text-xs font-bold text-slate-400 ml-1 uppercase block mb-1">Demo / Live URL</label>
                               <input type="url" value={projectForm.demo} onChange={e => setProjectForm({...projectForm, demo: e.target.value})} className="w-full bg-dark/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-pink" placeholder="https://..." />
                            </div>
                         </div>
                         <div>
                            <label className="text-xs font-bold text-slate-400 ml-1 uppercase block mb-1">Project Image Overlay</label>
                            <label className="flex items-center gap-3 w-full bg-dark/50 border border-white/5 border-dashed rounded-xl px-4 py-6 text-slate-400 hover:border-white/20 hover:text-white transition-all cursor-pointer justify-center">
                               <FaUpload />
                               <span className="text-sm font-medium">{imageFile ? imageFile.name : 'Click to Upload Image'}</span>
                               <input type="file" ref={fileInputRef} onChange={e => setImageFile(e.target.files[0])} accept="image/*" className="hidden" />
                            </label>
                         </div>
                         <button type="submit" disabled={isSubmitting} className="btn-neon self-end px-8 py-3 mt-2 text-sm">
                           {isSubmitting ? 'Uploading & Saving...' : 'Deploy Project'}
                         </button>
                      </form>
                   </div>
                   
                   {/* Projects List View */}
                   <div className="flex-1 flex flex-col gap-4">
                      <h3 className="text-xl font-bold text-white mb-2">Live Projects Database</h3>
                      {projects.length === 0 && <p className="text-slate-400 font-medium">No projects found. Create one first.</p>}
                      {projects.map(p => {
                        const stackArray = Array.isArray(p.techStack) ? p.techStack : JSON.parse(p.techStack || '[]');
                        return (
                        <div key={p.id} className="glass-card p-4 rounded-xl flex items-center gap-4 bg-dark-card border border-white/5 hover:border-neon-pink/30">
                           <img src={p.image} className="w-20 h-20 object-cover rounded-lg border border-white/10" alt={p.title} />
                           <div className="flex-1">
                             <h4 className="text-white font-bold">{p.title} <span className="text-[10px] ml-2 px-2 py-0.5 rounded bg-white/10">{p.category}</span></h4>
                             <p className="text-xs text-slate-400 mt-1 line-clamp-1">{p.description}</p>
                             <div className="flex gap-2 mt-2">
                               {stackArray.slice(0,3).map(t => <span key={t} className="text-[10px] text-neon-pink border border-neon-pink/20 px-1 py-0.5 rounded-sm">{t}</span>)}
                             </div>
                           </div>
                           <button onClick={() => handleDeleteProject(p.id)} className="w-10 h-10 flex items-center justify-center rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-colors">
                              <FaTrash size={12} />
                           </button>
                        </div>
                      )})}
                   </div>
                </div>
              )}

              {/* === CERTIFICATIONS TAB === */}
              {activeTab === 'certifications' && (
                <div className="flex flex-col lg:flex-row gap-8">
                   {/* Add Cert Form */}
                   <div className="flex-1 glass-card p-8 rounded-[1.5rem] border border-white/10 bg-dark-card/50">
                      <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                         <FaPlus className="text-neon-purple" /> Add New Certification
                      </h3>
                      <form onSubmit={handleCertSubmit} className="flex flex-col gap-5">
                         <div>
                            <label className="text-xs font-bold text-slate-400 ml-1 uppercase block mb-1">Title</label>
                            <input required value={certForm.title} onChange={e => setCertForm({...certForm, title: e.target.value})} className="w-full bg-dark/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-purple" placeholder="e.g. AWS Solutions Architect" />
                         </div>
                         <div>
                            <label className="text-xs font-bold text-slate-400 ml-1 uppercase block mb-1">Issuer</label>
                            <input required value={certForm.issuer} onChange={e => setCertForm({...certForm, issuer: e.target.value})} className="w-full bg-dark/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-purple" placeholder="e.g. Amazon Web Services" />
                         </div>
                         <div className="flex gap-4">
                            <div className="flex-1">
                               <label className="text-xs font-bold text-slate-400 ml-1 uppercase block mb-1">Date</label>
                               <input type="date" value={certForm.date} onChange={e => setCertForm({...certForm, date: e.target.value})} className="w-full bg-dark/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-purple" />
                            </div>
                            <div className="flex-1">
                               <label className="text-xs font-bold text-slate-400 ml-1 uppercase block mb-1">Credential Link</label>
                               <input type="url" value={certForm.link} onChange={e => setCertForm({...certForm, link: e.target.value})} className="w-full bg-dark/50 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neon-purple" placeholder="https://..." />
                            </div>
                         </div>
                         <div>
                            <label className="text-xs font-bold text-slate-400 ml-1 uppercase block mb-1">Certificate File (Image / PDF)</label>
                            <label className="flex items-center gap-3 w-full bg-dark/50 border border-white/5 border-dashed rounded-xl px-4 py-6 text-slate-400 hover:border-white/20 hover:text-white transition-all cursor-pointer justify-center">
                               <FaUpload />
                               <span className="text-sm font-medium">{certImageFile ? certImageFile.name : 'Click to Upload File'}</span>
                               <input type="file" ref={certFileInputRef} onChange={e => setCertImageFile(e.target.files[0])} accept="image/*,application/pdf" className="hidden" />
                            </label>
                         </div>
                         <button type="submit" disabled={isCertSubmitting} className="btn-neon self-end px-8 py-3 mt-2 text-sm" style={{ '--tw-neon-color': '#a855f7' }}>
                           {isCertSubmitting ? 'Uploading & Saving...' : 'Add Certification'}
                         </button>
                      </form>
                   </div>
                   
                   {/* Certifications List View */}
                   <div className="flex-1 flex flex-col gap-4">
                      <h3 className="text-xl font-bold text-white mb-2">Live Certifications Database</h3>
                      {certifications.length === 0 && <p className="text-slate-400 font-medium">No certifications found. Create one first.</p>}
                      {certifications.map(c => (
                        <div key={c.id} className="glass-card p-4 rounded-xl flex items-center gap-4 bg-dark-card border border-white/5 hover:border-neon-purple/30">
                           {c.image && !c.image.toLowerCase().endsWith('.pdf') ? (
                             <img src={c.image} className="w-20 h-20 object-contain rounded-lg bg-white/5" alt={c.title} />
                           ) : c.image && c.image.toLowerCase().endsWith('.pdf') ? (
                             <div className="w-20 h-20 flex items-center justify-center bg-white/5 rounded-lg text-neon-purple font-bold text-xs flex-col gap-1 border border-white/10">
                               <FaAward size={20} />
                               PDF
                             </div>
                           ) : (
                             <div className="w-20 h-20 flex items-center justify-center bg-white/5 rounded-lg text-slate-500">
                               <FaAward size={24} />
                             </div>
                           )}
                           <div className="flex-1">
                             <h4 className="text-white font-bold">{c.title}</h4>
                             <p className="text-xs text-neon-purple mt-1">{c.issuer}</p>
                             {c.date && <p className="text-xs text-slate-500 mt-1">{new Date(c.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}</p>}
                           </div>
                           <button onClick={() => handleDeleteCert(c.id)} className="w-10 h-10 flex items-center justify-center rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-colors">
                              <FaTrash size={12} />
                           </button>
                        </div>
                      ))}
                   </div>
                </div>
              )}

           </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
