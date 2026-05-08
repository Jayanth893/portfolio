import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import { FaCertificate, FaExternalLinkAlt, FaAward, FaUpload, FaTrash } from 'react-icons/fa';
import toast, { Toaster } from 'react-hot-toast';

const CertCard = ({ cert, index, onDelete }) => {
  const isPdf = cert.image && cert.image.toLowerCase().endsWith('.pdf');
  const targetLink = cert.link || cert.image || '#';
  const hasLink = !!(cert.link || cert.image);

  return (
    <div className="relative group" data-aos="fade-up" data-aos-delay={index * 100}>
      <a 
        href={targetLink}
        target={hasLink ? "_blank" : "_self"}
        rel="noreferrer"
        className="glass-card p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-6 group relative overflow-hidden transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] cursor-pointer border border-white/5 w-full"
      >
         {/* Background Glow Reveal */}
         <div 
           className="absolute inset-0 opacity-0 group-hover:opacity-15 transition-opacity duration-500 pointer-events-none mix-blend-screen"
           style={{ background: `radial-gradient(circle at top right, #06b6d4 0%, transparent 60%)` }}
         />

         {/* Icon/Image Container */}
         <div 
           className="w-20 h-20 flex-shrink-0 flex items-center justify-center rounded-2xl bg-dark/50 border border-white/5 group-hover:scale-110 transition-all duration-500 shadow-inner overflow-hidden"
           style={{ boxShadow: `0 0 15px rgba(6,182,212,0.2)` }}
         >
            {cert.image && !isPdf ? (
              <img src={cert.image} alt={cert.title} className="w-full h-full object-cover" />
            ) : isPdf ? (
              <div className="flex flex-col items-center justify-center gap-1 text-neon-cyan">
                 <FaAward className="text-3xl drop-shadow-md" />
                 <span className="text-[10px] font-bold">PDF</span>
              </div>
            ) : (
              <FaAward className="text-4xl drop-shadow-md text-neon-cyan" />
            )}
         </div>
         
         {/* Content */}
         <div className="flex-1 w-full text-left relative z-10">
            <h3 className="text-xl md:text-2xl font-bold text-white mb-2 tracking-wide group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-slate-400 transition-all duration-300">
              {cert.title}
            </h3>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
              <p className="text-slate-400 font-medium text-[15px]">{cert.issuer}</p>
              <span 
                className="inline-block text-xs font-mono font-bold tracking-widest px-3 py-1.5 rounded-md bg-white/5 border border-white/10 text-slate-300 self-start sm:self-auto"
                style={{ borderLeft: `3px solid #06b6d4` }}
              >
                Issued: {cert.date ? new Date(cert.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long' }) : 'N/A'}
              </span>
            </div>
         </div>
         
         {/* Hover Action Icon */}
         {hasLink && (
           <div className="absolute top-6 right-6 opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 hidden md:block">
              <FaExternalLinkAlt className="text-slate-400 group-hover:text-white" />
           </div>
         )}
      </a>

      {/* Delete Button (Overlay) */}
      <button 
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onDelete(cert.id, cert.image);
        }}
        className="absolute bottom-4 right-4 z-20 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-red-500 hover:text-white shadow-lg backdrop-blur-sm"
        title="Delete Certificate"
      >
        <FaTrash size={14} />
      </button>
    </div>
  );
};

const Certifications = () => {
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => setSession(session));

    const fetchCerts = async () => {
      const { data, error } = await supabase
        .from('certifications')
        .select('*')
        .order('date', { ascending: false });

      if (!error && data) {
        setCertifications(data);
      }
      setLoading(false);
    };

    fetchCerts();

    const channel = supabase
      .channel('public:certifications')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'certifications' }, fetchCerts)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      subscription.unsubscribe();
    };
  }, []);

  const handleDelete = async (id, imageUrl) => {
    if (!window.confirm('Are you sure you want to delete this certificate?')) return;

    try {
      toast.loading('Deleting...', { id: 'deleteCert' });

      // 1. Delete from Table
      const { error: dbError } = await supabase
        .from('certifications')
        .delete()
        .eq('id', id);

      if (dbError) throw dbError;

      // 2. Try to delete from Storage if it's one of our uploads
      if (imageUrl && imageUrl.includes('portfolio-assets')) {
        const path = imageUrl.split('portfolio-assets/')[1];
        if (path) {
          await supabase.storage.from('portfolio-assets').remove([path]);
        }
      }

      toast.success('Certificate deleted!', { id: 'deleteCert' });
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete certificate');
    }
  };

  const handleQuickUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const toastId = toast.loading(`Uploading ${files.length} certificate(s)...`);
    let successCount = 0;
    let failCount = 0;

    try {
      // Process files one by one or in parallel
      const uploadPromises = files.map(async (file) => {
        try {
          const fileExt = file.name.split('.').pop();
          const fileName = `${Math.random()}.${fileExt}`;
          const filePath = `uploads/${fileName}`;

          // 1. Upload to Storage
          const { error: uploadError } = await supabase.storage
            .from('portfolio-assets')
            .upload(filePath, file);

          if (uploadError) throw uploadError;

          // 2. Get Public URL
          const { data } = supabase.storage.from('portfolio-assets').getPublicUrl(filePath);
          const imageUrl = data.publicUrl;

          // 3. Clean Title from filename
          const rawTitle = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' ');

          // 4. Insert into DB
          const { error: insertError } = await supabase
            .from('certifications')
            .insert([{
              title: rawTitle || 'New Certificate',
              issuer: 'Quick Batch Upload',
              date: new Date().toISOString().split('T')[0],
              link: null,
              image: imageUrl
            }]);

          if (insertError) throw insertError;
          successCount++;
        } catch (err) {
          console.error(`Failed to upload ${file.name}:`, err);
          failCount++;
        }
      });

      await Promise.all(uploadPromises);

      if (successCount > 0) {
        toast.success(`Successfully uploaded ${successCount} certificate(s)!`, { id: toastId });
      } else {
        toast.error(`Failed to upload all certificates.`, { id: toastId });
      }

      if (failCount > 0 && successCount > 0) {
        toast.error(`${failCount} file(s) failed to upload.`, { duration: 4000 });
      }

    } catch (error) {
      console.error(error);
      toast.error('Something went wrong during batch upload.', { id: toastId });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <section id="certifications" className="section-container relative py-32 border-t border-white/5 min-h-[60vh] flex flex-col justify-center">
      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' } }} />
      {/* Abstract Background Element */}
      <div className="absolute top-0 right-1/4 w-[30rem] h-[30rem] bg-neon-cyan/5 rounded-full blur-[100px] pointer-events-none -z-10 mix-blend-screen" />
      
      <div className="text-center mb-16" data-aos="fade-up">
        <h2 className="heading-secondary">Certifications</h2>
        <div className="w-24 h-1.5 bg-gradient-neon mx-auto rounded-full shadow-[0_0_10px_rgba(6,182,212,0.4)] mb-6" />
        <p className="paragraph-base mx-auto">Continuous learning and professional accreditations.</p>

        {/* Quick Upload Button */}
        <div className="mt-8">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleQuickUpload} 
            accept="image/*,application/pdf" 
            className="hidden" 
            multiple
          />
          <button 
            onClick={() => fileInputRef.current?.click()} 
            className="btn-neon text-sm px-6 py-3 inline-flex items-center gap-2 mx-auto"
            style={{ '--tw-neon-color': '#06b6d4' }}
          >
            <FaUpload /> Batch Upload Certificates
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-10 h-10 border-4 border-neon-cyan border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : certifications.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-slate-400">No certifications uploaded yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8 w-full max-w-6xl mx-auto">
          {certifications.map((cert, index) => (
            <CertCard key={cert.id} cert={cert} index={index} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </section>
  );
};

export default Certifications;
