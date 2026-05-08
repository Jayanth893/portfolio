import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import emailjs from '@emailjs/browser';
import { supabase } from '../lib/supabaseClient';
import { FaGithub, FaLinkedin, FaTwitter, FaEnvelope, FaMapMarkerAlt, FaPaperPlane } from 'react-icons/fa';
import Tooltip from './Tooltip';

const Contact = () => {

  const formRef = useRef();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form Validation Engine
  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Invalid email address';
    }
    if (!form.message.trim()) newErrors.message = 'Message is required';
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    // Clear targeted error as user types
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    // Store in Supabase AND Automate sending an Email to your phone/gmail
    try {
      // 1. Save strictly to the admin database
      const { error: dbError } = await supabase
        .from('contacts')
        .insert([{ name: form.name, email: form.email, message: form.message }]);

      if (dbError) throw dbError;
      
      // 2. Transmit notification directly to your Gmail
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_placeholder',
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_placeholder',
        {
          from_name: form.name,
          to_name: 'Jayanth Kolli',
          from_email: form.email,
          to_email: 'jayanthkolli178@gmail.com',
          message: form.message,
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'pubkey_placeholder'
      );
      
      setSuccess(true);
      toast.success('Message sent to your Database AND Gmail!');
      setForm({ name: '', email: '', message: '' });
      setTimeout(() => setSuccess(false), 5000);
      
    } catch (error) {
      console.error('Email Delivery Error:', error);
      toast.error('Partially failed: Check EmailJS ENV Keys.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section-container relative py-32 border-t border-white/5 min-h-[80vh]">
       <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' } }} />
       {/* Background Mixing Blends */}
       <div className="absolute top-1/4 right-0 w-[40rem] h-[40rem] bg-neon-purple/5 rounded-full blur-[120px] pointer-events-none -z-10 mix-blend-screen" />
       <div className="absolute bottom-0 left-0 w-80 h-80 bg-neon-pink/10 rounded-full blur-[100px] pointer-events-none -z-10 mix-blend-screen" />

       {/* Title Header */}
       <div className="text-center mb-20" data-aos="fade-up">
         <h2 className="heading-secondary">Get In Touch</h2>
         <div className="w-24 h-1.5 bg-gradient-neon mx-auto rounded-full shadow-[0_0_10px_rgba(236,72,153,0.4)] mb-6" />
         <p className="paragraph-base mx-auto">Have a project in mind or want to explore an opportunity? Let's connect.</p>
       </div>

       <div className="max-w-6xl mx-auto w-full flex flex-col lg:flex-row gap-16 lg:gap-24">
          
          {/* Left Column: Direct Info & Social Connections */}
          <div className="flex-1 flex flex-col" data-aos="fade-right">
             <h3 className="text-3xl lg:text-4xl font-bold text-white mb-6 leading-tight">
               Let's build something <br className="hidden lg:block"/>
               <span className="text-gradient">amazing</span> together.
             </h3>
             <p className="text-slate-400 text-lg leading-relaxed mb-12">
               I'm currently open for new freelance opportunities, contracting roles, or casual chats about scalable web architectures, innovative product design, and open source ecosystems. 
             </p>

             <div className="flex flex-col gap-8 mb-16">
               <div className="flex items-center gap-6 text-slate-300">
                  <div className="w-14 h-14 rounded-full glass-card flex items-center justify-center text-neon-cyan border border-white/10 shadow-[0_0_20px_rgba(6,182,212,0.15)] group hover:scale-110 transition-transform cursor-pointer">
                     <FaEnvelope className="text-xl group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500 mb-1 uppercase tracking-widest">Email Me</p>
                    <span className="font-semibold text-lg text-white">jayanthkolli178@gmail.com</span>
                  </div>
               </div>
               <div className="flex items-center gap-6 text-slate-300">
                  <div className="w-14 h-14 rounded-full glass-card flex items-center justify-center text-neon-purple border border-white/10 shadow-[0_0_20px_rgba(168,85,247,0.15)] group hover:scale-110 transition-transform cursor-pointer">
                     <FaMapMarkerAlt className="text-xl group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500 mb-1 uppercase tracking-widest">Location</p>
                    <span className="font-semibold text-lg text-white">Remote / Global</span>
                  </div>
               </div>
             </div>

             <div className="mt-auto">
               <h4 className="text-white text-sm font-bold mb-6 tracking-widest uppercase">My Digital Footprint</h4>
               <div className="flex items-center gap-5">
                 {[
                   { icon: FaGithub, color: 'hover:text-white', glow: 'hover:shadow-[0_0_25px_rgba(255,255,255,0.4)] hover:border-white/50', link: 'https://github.com/Jayanth893' },
                   { icon: FaLinkedin, color: 'hover:text-neon-blue', glow: 'hover:shadow-[0_0_25px_rgba(59,130,246,0.5)] hover:border-neon-blue/50', link: 'https://www.linkedin.com/in/jayanth-kolli-45a064350?utm_source=share_via&utm_content=profile&utm_medium=member_android' },
                   { icon: FaTwitter, color: 'hover:text-neon-cyan', glow: 'hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] hover:border-neon-cyan/50', link: 'https://twitter.com' }
                 ].map((social, idx) => {
                   const Icon = social.icon;
                   return (
                     <Tooltip key={idx} text={social.link.replace('https://', '')}>
                       <a 
                         href={social.link} 
                         target="_blank" 
                         rel="noreferrer"
                         className={`w-12 h-12 rounded-full glass-card flex items-center justify-center text-slate-400 text-xl border border-white/10 transition-all duration-300 group hover:-translate-y-1.5 ${social.color} ${social.glow}`}
                       >
                         <Icon className={`transition-transform duration-300 group-hover:scale-110 drop-shadow-md`} />
                       </a>
                     </Tooltip>
                   )
                 })}
               </div>
             </div>
          </div>

          {/* Right Column: Interaction Form */}
          <div className="flex-1 w-full" data-aos="fade-left">
             <div className="glass-card p-8 md:p-10 lg:p-12 rounded-[2.5rem] border border-white/10 shadow-[0_20px_40px_rgba(0,0,0,0.3)] relative overflow-hidden bg-dark-card/50">
                {/* Embedded top border gradient */}
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-neon" />
                
                <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
                   <div className="flex flex-col gap-2">
                     <label className="text-xs font-bold text-slate-400 ml-1 tracking-widest uppercase">Name</label>
                     <input 
                       type="text" 
                       name="name" 
                       value={form.name}
                       onChange={handleChange}
                       placeholder="What's your full name?"
                       className={`w-full bg-dark/50 border rounded-2xl px-6 py-4 text-white placeholder-slate-600 focus:outline-none transition-all duration-300 ${errors.name ? 'border-red-500 focus:border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'border-white/5 focus:border-neon-purple focus:shadow-[0_0_15px_rgba(168,85,247,0.2)] hover:border-white/20'}`}
                     />
                     {errors.name && <span className="text-red-500 text-xs ml-2 font-medium">{errors.name}</span>}
                   </div>

                   <div className="flex flex-col gap-2">
                     <label className="text-xs font-bold text-slate-400 ml-1 tracking-widest uppercase">Email</label>
                     <input 
                       type="email" 
                       name="email" 
                       value={form.email}
                       onChange={handleChange}
                       placeholder="Where can I reach you?"
                       className={`w-full bg-dark/50 border rounded-2xl px-6 py-4 text-white placeholder-slate-600 focus:outline-none transition-all duration-300 ${errors.email ? 'border-red-500 focus:border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'border-white/5 focus:border-neon-blue focus:shadow-[0_0_15px_rgba(59,130,246,0.2)] hover:border-white/20'}`}
                     />
                     {errors.email && <span className="text-red-500 text-xs ml-2 font-medium">{errors.email}</span>}
                   </div>

                   <div className="flex flex-col gap-2">
                     <label className="text-xs font-bold text-slate-400 ml-1 tracking-widest uppercase">Message</label>
                     <textarea 
                       name="message" 
                       value={form.message}
                       onChange={handleChange}
                       rows="5"
                       placeholder="What do you want to talk about?"
                       className={`w-full bg-dark/50 border rounded-2xl px-6 py-4 text-white placeholder-slate-600 focus:outline-none transition-all duration-300 resize-none ${errors.message ? 'border-red-500 focus:border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'border-white/5 focus:border-neon-pink focus:shadow-[0_0_15px_rgba(236,72,153,0.2)] hover:border-white/20'}`}
                     />
                     {errors.message && <span className="text-red-500 text-xs ml-2 font-medium">{errors.message}</span>}
                   </div>

                   <button 
                     type="submit" 
                     disabled={isSubmitting}
                     className="btn-neon self-start w-full md:w-auto px-10 py-4 mt-4 disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                   >
                     <span className="relative z-10 flex items-center justify-center font-bold tracking-wide">
                       {isSubmitting ? 'Sending Request...' : 'Send Message'}
                       {!isSubmitting && <FaPaperPlane className="ml-3 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />}
                     </span>
                   </button>

                   {/* Conditional Animated Success Message Banner */}
                   {success && (
                     <motion.div 
                       initial={{ opacity: 0, y: -10 }} 
                       animate={{ opacity: 1, y: 0 }}
                       className="mt-2 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-medium text-center shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                     >
                        🚀 Message sent perfectly! I will get back to you shortly.
                     </motion.div>
                   )}
                </form>
             </div>
          </div>
       </div>
    </section>
  );
};

export default Contact;
